import { supabase } from './supabase';

const CHUNK_SIZE = 6 * 1024 * 1024;
const RETRY_DELAYS = [1000, 3000, 5000];
const RESUME_PREFIX = 'nams-storage-tus:';

function encodeMetadata(value) {
  return btoa(unescape(encodeURIComponent(value)));
}

function getEndpoint() {
  const configuredUrl = import.meta.env.VITE_SUPABASE_URL;
  if (!configuredUrl) throw new Error('Supabase URL is not configured.');
  const url = new URL(configuredUrl);
  url.hostname = url.hostname.replace('.supabase.co', '.storage.supabase.co');
  return `${url.origin}/storage/v1/upload/resumable`;
}

function request(method, url, headers = {}, body = null, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    Object.entries(headers).forEach(([key, value]) => xhr.setRequestHeader(key, value));
    if (onProgress && xhr.upload) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(event.loaded);
      };
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(xhr);
      else reject(new Error(xhr.responseText || `Storage upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error('Network connection interrupted during upload.'));
    xhr.ontimeout = () => reject(new Error('Storage request timed out.'));
    xhr.timeout = 120000;
    xhr.send(body);
  });
}

async function authHeaders() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const token = data.session?.access_token;
  if (!token) throw new Error('Your admin session has expired. Sign in again before uploading.');
  return {
    authorization: `Bearer ${token}`,
    apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    'Tus-Resumable': '1.0.0',
  };
}

function resumeKey(bucket, path, file) {
  return `${RESUME_PREFIX}${bucket}:${path}:${file.size}:${file.lastModified}`;
}

async function createUpload(endpoint, headers, bucket, path, file) {
  const metadata = [
    ['bucketName', bucket],
    ['objectName', path],
    ['contentType', file.type || 'application/octet-stream'],
    ['cacheControl', '3600'],
  ].map(([key, value]) => `${key} ${encodeMetadata(value)}`).join(',');
  const response = await request('POST', endpoint, {
    ...headers,
    'Upload-Length': String(file.size),
    'Upload-Metadata': metadata,
  });
  const location = response.getResponseHeader('Location');
  if (!location) throw new Error('Storage did not return a resumable upload URL.');
  return new URL(location, endpoint).toString();
}

async function getOffset(uploadUrl, headers) {
  const response = await request('HEAD', uploadUrl, headers);
  return Number(response.getResponseHeader('Upload-Offset') || 0);
}

export async function uploadStorageFileResumable({ bucket, path, file, onProgress = () => {} }) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const endpoint = getEndpoint();
  const headers = await authHeaders();
  const key = resumeKey(bucket, path, file);
  let uploadUrl = sessionStorage.getItem(key);

  if (uploadUrl) {
    try {
      await getOffset(uploadUrl, headers);
    } catch {
      sessionStorage.removeItem(key);
      uploadUrl = null;
    }
  }
  if (!uploadUrl) {
    uploadUrl = await createUpload(endpoint, headers, bucket, path, file);
    sessionStorage.setItem(key, uploadUrl);
  }

  let offset = await getOffset(uploadUrl, headers);
  onProgress(Math.min(100, Math.round((offset / file.size) * 100)));

  while (offset < file.size) {
    const chunk = file.slice(offset, Math.min(offset + CHUNK_SIZE, file.size));
    let completed = false;
    let lastError;
    for (let attempt = 0; attempt <= RETRY_DELAYS.length && !completed; attempt += 1) {
      if (attempt) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS[attempt - 1]));
        try {
          offset = await getOffset(uploadUrl, headers);
          if (offset >= file.size) {
            completed = true;
            break;
          }
        } catch (error) {
          lastError = error;
          continue;
        }
      }
      try {
        const response = await request('PATCH', uploadUrl, {
          ...headers,
          'Upload-Offset': String(offset),
          'Content-Type': 'application/offset+octet-stream',
        }, chunk, (loaded) => {
          onProgress(Math.min(99, Math.round(((offset + loaded) / file.size) * 100)));
        });
        offset = Number(response.getResponseHeader('Upload-Offset') || offset + chunk.size);
        completed = true;
      } catch (error) {
        lastError = error;
      }
    }
    if (!completed) throw lastError || new Error('Upload could not be completed. Retry the upload.');
  }

  sessionStorage.removeItem(key);
  onProgress(100);
  return { path, fullPath: path };
}
