import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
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
    // The deployed function must have verify_jwt=true. We additionally validate
    // the bearer token here before using the service-role client.
    const authorization = req.headers.get("Authorization") ?? "";
    const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
    if (!tokenMatch) return json({ error: "Authentication required" }, 401);

    const { data: authData, error: authError } = await admin.auth.getUser(tokenMatch[1]);
    if (authError || !authData.user) return json({ error: "Invalid or expired session" }, 401);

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

    const body = await req.json();
    const { record_type, record_id, collection_id, bucket, path, expires_in = 900 } = body ?? {};
    if (
      record_type !== undefined && record_type !== "collection_item"
    ) {
      return json({ error: "Unsupported record type" }, 400);
    }
    if (
      typeof record_id !== "string" ||
      typeof collection_id !== "string" ||
      typeof bucket !== "string" ||
      typeof path !== "string" ||
      !record_id || !collection_id || !bucket || !path
    ) {
      return json({ error: "record_id, collection_id, bucket and path are required" }, 400);
    }

    const { data: item, error: itemError } = await admin
      .from("media_collection_items")
      .select("id,collection_id,storage_bucket,file_path,media_type")
      .eq("id", record_id)
      .maybeSingle();

    if (
      itemError ||
      !item ||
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
      collectionError ||
      !collection ||
      collection.published !== true ||
      !["student", "admin"].includes(collection.visibility) ||
      (collection.visibility === "admin" && !["admin", "super_admin"].includes(profile.role)) ||
      collection.archived_at
    ) {
      return json({ error: "Student collection is not currently available" }, 403);
    }

    // Even an active member cannot use this endpoint to preview drafts or
    // bypass the publication state of a linked event or announcement.
    if (collection.event_id) {
      const { data: event, error } = await admin
        .from("events")
        .select("id,status,archived_at")
        .eq("id", collection.event_id)
        .maybeSingle();
      if (error || !event || ['draft', 'unpublished'].includes(event.status) || event.archived_at) {
        return json({ error: "Linked event is not currently public" }, 403);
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
        return json({ error: "Linked announcement is not currently available" }, 403);
      }
    }

    const ttl = Math.min(Math.max(Number(expires_in) || 900, 60), 3600);
    const { data: signed, error: signError } = await admin.storage
      .from(item.storage_bucket)
      .createSignedUrl(item.file_path, ttl);

    if (signError || !signed?.signedUrl) {
      console.error("Member media signing failed:", signError?.message ?? "No signed URL returned");
      return json({ error: "Unable to deliver this archive asset" }, 500);
    }

    return json({ url: signed.signedUrl, expires_in: ttl });
  } catch (error) {
    console.error("get-member-media-url error:", error);
    return json({ error: "Internal server error" }, 500);
  }
});
