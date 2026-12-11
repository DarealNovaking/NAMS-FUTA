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
    const { record_type, record_id, collection_id, bucket, path, expires_in = 900 } = await req.json();
    if (!record_type || !record_id || !bucket || !path) {
      return json({ error: "record_type, record_id, bucket and path are required" }, 400);
    }

    const ttl = Math.min(Math.max(Number(expires_in) || 900, 60), 3600);
    let valid = false;
    let expectedBucket = "";

    if (record_type === "media") {
      const { data } = await admin
        .from("media")
        .select("id,file_path,visibility,event_id,media_type,archived_at")
        .eq("id", record_id)
        .maybeSingle();

      if (data?.visibility === "public" && !data.archived_at && data.file_path === path) {
        expectedBucket = data.media_type === "video" ? "event-media" : "gallery";
        if (bucket !== expectedBucket) return json({ error: "Invalid media bucket" }, 400);

        if (!data.event_id) {
          valid = true;
        } else {
          const { data: event } = await admin
            .from("events")
            .select("id,status,archived_at")
            .eq("id", data.event_id)
            .maybeSingle();
          valid = Boolean(event && !['draft', 'unpublished'].includes(event.status) && !event.archived_at);
        }
      }
    } else if (record_type === "collection_item") {
      // This endpoint has verify_jwt=false and uses the service-role key.
      // Only anonymous-public collections are eligible here. Student-visible
      // collections require a separate authenticated delivery path.
      if (!collection_id || typeof collection_id !== "string") {
        return json({ error: "collection_id is required for collection assets" }, 400);
      }

      const { data: item } = await admin
        .from("media_collection_items")
        .select("id,collection_id,storage_bucket,file_path,media_type")
        .eq("id", record_id)
        .maybeSingle();

      if (
        !item ||
        item.collection_id !== collection_id ||
        item.file_path !== path ||
        item.storage_bucket !== bucket ||
        !["gallery", "event-media"].includes(item.storage_bucket) ||
        (item.media_type === "image" && item.storage_bucket !== "gallery") ||
        (item.media_type === "video" && item.storage_bucket !== "event-media")
      ) {
        return json({ error: "Collection asset is not publicly available" }, 403);
      }

      const { data: collection } = await admin
        .from("media_collections")
        .select("id,published,visibility,archived_at,event_id,announcement_id")
        .eq("id", collection_id)
        .maybeSingle();

      valid = Boolean(
        collection &&
        collection.published === true &&
        collection.visibility === "public" &&
        !collection.archived_at
      );

      // A linked collection inherits the publication state of its parent.
      if (valid && collection?.event_id) {
        const { data: event } = await admin
          .from("events")
          .select("id,status,archived_at")
          .eq("id", collection.event_id)
          .maybeSingle();
        valid = Boolean(event && !['draft', 'unpublished'].includes(event.status) && !event.archived_at);
      }

      if (valid && collection?.announcement_id) {
        const { data: announcement } = await admin
          .from("announcements")
          .select("id,published,publish_at,expires_at,archived_at")
          .eq("id", collection.announcement_id)
          .maybeSingle();
        const now = Date.now();
        valid = Boolean(
          announcement &&
          announcement.published &&
          !announcement.archived_at &&
          (!announcement.publish_at || new Date(announcement.publish_at).getTime() <= now) &&
          (!announcement.expires_at || new Date(announcement.expires_at).getTime() > now)
        );
      }

      if (!valid) return json({ error: "Collection asset is not publicly available" }, 403);
      expectedBucket = item.storage_bucket;
    } else if (record_type === "executive") {
      expectedBucket = "executive-photos";
      if (bucket !== expectedBucket) return json({ error: "Invalid executive photo bucket" }, 400);
      const { data } = await admin
        .from("executives")
        .select("id,photo_path,archived_at")
        .eq("id", record_id)
        .maybeSingle();
      valid = Boolean(data && !data.archived_at && data.photo_path === path);
    } else if (record_type === "announcement") {
      expectedBucket = "gallery";
      if (bucket !== expectedBucket) return json({ error: "Invalid announcement image bucket" }, 400);
      const { data } = await admin
        .from("announcements")
        .select("id,cover_image_path,published,publish_at,expires_at,archived_at")
        .eq("id", record_id)
        .maybeSingle();
      const now = Date.now();
      valid = Boolean(
        data && data.published && !data.archived_at && data.cover_image_path === path &&
        (!data.publish_at || new Date(data.publish_at).getTime() <= now) &&
        (!data.expires_at || new Date(data.expires_at).getTime() > now)
      );
    } else if (record_type === "alumni") {
      expectedBucket = "gallery";
      if (bucket !== expectedBucket) return json({ error: "Invalid alumni photo bucket" }, 400);
      const { data } = await admin
        .from("alumni")
        .select("id,photo_path,visibility,archived_at")
        .eq("id", record_id)
        .maybeSingle();
      valid = Boolean(data && data.visibility === "public" && !data.archived_at && data.photo_path === path);
    } else if (record_type === "event") {
      expectedBucket = "event-media";
      if (bucket !== expectedBucket) return json({ error: "Invalid event media bucket" }, 400);
      const { data } = await admin
        .from("events")
        .select("id,status,cover_image_path,archived_at")
        .eq("id", record_id)
        .maybeSingle();
      valid = Boolean(
        data &&
        data.status === "published" &&
        !data.archived_at &&
        data.cover_image_path === path
      );
    } else {
      return json({ error: "Unsupported record type" }, 400);
    }

    if (!valid) return json({ error: "File is not publicly available" }, 403);

    const { data, error } = await admin.storage.from(expectedBucket).createSignedUrl(path, ttl);
    if (error || !data?.signedUrl) throw error ?? new Error("Unable to create signed URL");
    return json({ url: data.signedUrl, expires_in: ttl });
  } catch (error) {
    console.error(error);
    return json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      500
    );
  }
});
