import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
if (!supabaseUrl || !serviceKey) throw new Error("Missing Supabase server configuration");

const admin = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const allowedKeys = new Set([
  "site_identity",
  "footer_credits",
  "contact",
  "about_nams",
  "national_body",
  "quick_access",
  "digital_library",
  "download_centre",
  "archive_labels",
  "search_config",
]);

const allowedOrigins = new Set([
  "https://darealnovaking.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function headers(origin: string | null) {
  const result: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) {
    result["Access-Control-Allow-Origin"] = origin;
    result["Access-Control-Allow-Headers"] = "authorization, x-client-info, apikey, content-type";
    result["Access-Control-Allow-Methods"] = "POST, OPTIONS";
  }
  return result;
}

function respond(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), { status, headers: headers(origin) });
}

async function requireAdmin(req: Request) {
  const authorization = req.headers.get("Authorization") ?? "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token || token === authorization) throw new Error("UNAUTHORIZED");

  const { data: { user }, error: authError } = await admin.auth.getUser(token);
  if (authError || !user) throw new Error("UNAUTHORIZED");

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("role,is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) throw new Error("AUTHORIZATION_CHECK_FAILED");
  if (!profile?.is_active || !["admin", "super_admin"].includes(profile.role)) {
    throw new Error("FORBIDDEN");
  }
  return { user, role: profile.role as "admin" | "super_admin" };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") {
    if (origin && !allowedOrigins.has(origin)) return new Response(null, { status: 403 });
    return new Response(null, { status: 204, headers: headers(origin) });
  }
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405, origin);
  if (origin && !allowedOrigins.has(origin)) return respond({ error: "Origin not allowed" }, 403, origin);

  const declaredLength = Number(req.headers.get("Content-Length") ?? "0");
  if (declaredLength > 512_000) return respond({ error: "Request is too large" }, 413, origin);

  try {
    const { user, role } = await requireAdmin(req);
    let body: Record<string, unknown>;
    try {
      const rawBody = await req.text();
      if (new TextEncoder().encode(rawBody).length > 512_000) {
        return respond({ error: "Request is too large" }, 413, origin);
      }
      body = JSON.parse(rawBody);
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return respond({ error: "A JSON object is required" }, 400, origin);
      }
    } catch {
      return respond({ error: "A valid JSON body is required" }, 400, origin);
    }

    if (body.action === "get") {
      const { data, error } = await admin
        .from("site_settings")
        .select("key,value,updated_at")
        .in("key", [...allowedKeys])
        .order("key");
      if (error) throw new Error("SETTINGS_READ_FAILED");
      const settings = Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
      return respond({ settings, role }, 200, origin);
    }

    if (body.action === "save") {
      if (!body.settings || typeof body.settings !== "object" || Array.isArray(body.settings)) {
        return respond({ error: "settings must be a JSON object" }, 400, origin);
      }

      const entries = Object.entries(body.settings as Record<string, unknown>);
      if (entries.length === 0 || entries.length > allowedKeys.size) {
        return respond({ error: "Provide between 1 and 10 settings" }, 400, origin);
      }

      for (const [key, value] of entries) {
        if (!allowedKeys.has(key)) return respond({ error: `Setting key not allowed: ${key}` }, 400, origin);
        if (key === "site_identity" && role !== "super_admin") {
          return respond({ error: "Only a super administrator can change site identity" }, 403, origin);
        }
        if (!value || typeof value !== "object" || Array.isArray(value)) {
          return respond({ error: `${key} must contain a JSON object` }, 400, origin);
        }
        if (JSON.stringify(value).length > 100_000) {
          return respond({ error: `${key} exceeds the 100 KB limit` }, 413, origin);
        }
      }

      const now = new Date().toISOString();
      const rows = entries.map(([key, value]) => ({
        key,
        value,
        updated_by: user.id,
        updated_at: now,
      }));

      const { error: saveError } = await admin
        .from("site_settings")
        .upsert(rows, { onConflict: "key" });
      if (saveError) throw new Error("SETTINGS_SAVE_FAILED");

      const { error: auditError } = await admin.from("activity_logs").insert({
        user_id: user.id,
        action: "update",
        resource_type: "site_settings",
        resource_id: null,
        metadata: { keys: entries.map(([key]) => key), source: "admin-site-settings" },
      });

      return respond({
        success: true,
        saved: entries.map(([key]) => key),
        auditLogged: !auditError,
        ...(auditError ? { warning: "Settings were saved, but the audit record could not be written. Notify a system administrator." } : {}),
      }, 200, origin);
    }

    return respond({ error: "Unknown action" }, 400, origin);
  } catch (error) {
    const code = error instanceof Error ? error.message : "INTERNAL_ERROR";
    const status = code === "UNAUTHORIZED" ? 401
      : code === "FORBIDDEN" ? 403
      : code === "AUTHORIZATION_CHECK_FAILED" ? 503
      : 500;
    const message = status === 401 ? "Authentication required"
      : status === 403 ? "Active administrator access required"
      : status === 503 ? "Unable to verify administrator access"
      : "Settings service failed";
    console.error("admin-site-settings:", code);
    return respond({ error: message }, status, origin);
  }
});
