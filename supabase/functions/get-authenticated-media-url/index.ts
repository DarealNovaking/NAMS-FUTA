import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const admin = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    // This function MUST be deployed with verify_jwt=true.
    const authorization = req.headers.get("Authorization") ?? req.headers.get("authorization");
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) return json({ error: "Authentication required" }, 401);

    // Verify the token with Supabase Auth rather than trusting decoded JWT claims.
    const userClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: authData, error: authError } = await userClient.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "Invalid or expired session" }, 401);

    // Authorization data comes from the protected profiles table, never user-editable metadata.
    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("role,is_active")
      .eq("id", authData.user.id)
      .maybeSingle();
    if (profileError || !profile || profile.is_active !== true) {
      return json({ error: "Active archive account required" }, 403);
    }
    if (!["student", "admin", "super_admin"].includes(profile.role)) {
      return json({ error: "Account role is not permitted" }, 403);
    }

    const { record_type, record_id, collection_id, bucket, path, expires_in = 900 } = await req.json();
    if (record_type !== "collection_item" || !record_id || !collection_id || !bucket || !path) {
      return json({ error: "A collection item ID, collection ID, bucket and path are required" }, 400);
    }

    const { data: item, error: itemError } = await admin
      .from("media_collection_items")
      .select("id,collection_id,storage_bucket,file_path,media_type")
      .eq("id", record_id)
      .maybeSingle();

    if (
      itemError || !item ||
      item.collection_id !== collection_id ||
      item.file_path !== path ||
      item.storage_bucket !== bucket ||
      !["gallery", "event-media"].includes(item.storage_bucket) ||
      (item.media_type === "image" && item.storage_bucket !== "gallery") ||
      (item.media_type === "video" && item.storage_bucket !== "event-media")
    ) {
      return json({ error: "Collection asset is not available to this account" }, 403);
    }

    const { data: collection, error: collectionError } = await admin
      .from("media_collections")
      .select("id,published,visibility,archived_at,event_id,announcement_id")
      .eq("id", collection_id)
      .maybeSingle();

    if (
      collectionError || !collection ||
      collection.published !== true ||
      collection.archived_at ||
      !["public", "student", "admin"].includes(collection.visibility) ||
      (collection.visibility === "student" && !["student", "admin", "super_admin"].includes(profile.role)) ||
      (collection.visibility === "admin" && !["admin", "super_admin"].includes(profile.role))
    ) {
      return json({ error: "Collection asset is not available to this account" }, 403);
    }

    // Linked content must itself be visible. Fail closed on missing/error rows.
    if (collection.event_id) {
      const { data: event, error } = await admin
        .from("events")
        .select("id,status,archived_at")
        .eq("id", collection.event_id)
        .maybeSingle();
      if (error || !event || event.status !== "published" || event.archived_at) {
        return json({ error: "Linked event is not publicly available" }, 403);
      }
    }

    if (collection.announcement_id) {
      const { data: announcement, error } = await admin
        .from("announcements")
        .select("id,published,publish_at,expires_at,archived_at")
        .eq("id", collection.announcement_id)
        .maybeSingle();
      const now = Date.now();
      if (
        error || !announcement || !announcement.published || announcement.archived_at ||
        (announcement.publish_at && new Date(announcement.publish_at).getTime() > now) ||
        (announcement.expires_at && new Date(announcement.expires_at).getTime() <= now)
      ) {
        return json({ error: "Linked announcement is not publicly available" }, 403);
      }
    }

    const ttl = Math.min(Math.max(Number(expires_in) || 900, 60), 3600);
    const { data: signed, error: signedError } = await admin.storage
      .from(item.storage_bucket)
      .createSignedUrl(item.file_path, ttl);
    if (signedError || !signed?.signedUrl) {
      console.error("Unable to sign collection asset", signedError);
      return json({ error: "Unable to retrieve collection asset" }, 503);
    }

    return json({ url: signed.signedUrl, expires_in: ttl });
  } catch (error) {
    console.error("Authenticated media URL error", error);
    return json({ error: "Unable to retrieve collection asset" }, 500);
  }
});
