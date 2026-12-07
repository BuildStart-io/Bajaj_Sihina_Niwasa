import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { encode as base64Encode } from "https://deno.land/std@0.168.0/encoding/base64.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const WAHA_BASE = (Deno.env.get("WAHA_BASE_URL") || "").replace(/\/+$/, "");
const WAHA_KEY = Deno.env.get("WAHA_API_KEY") || "";
const MINIO_INTERNAL = (Deno.env.get("MINIO_ENDPOINT") || "").replace(/\/+$/, "");
const MINIO_PUBLIC = (Deno.env.get("MINIO_PUBLIC_ENDPOINT") || "").replace(/\/+$/, "");

function toInternalMediaUrl(url: string): string {
  if (!url || !MINIO_INTERNAL) return url;
  if (MINIO_PUBLIC && url.startsWith(MINIO_PUBLIC)) {
    return `${MINIO_INTERNAL}${url.slice(MINIO_PUBLIC.length)}`;
  }
  try {
    const parsed = new URL(url);
    if ((parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") && (parsed.port === "9010" || parsed.port === "9000")) {
      return `${MINIO_INTERNAL}${parsed.pathname}${parsed.search}`;
    }
  } catch { /* ignore */ }
  return url;
}

function detectMediaType(url: string): "image" | "video" | "audio" | "document" | null {
  if (!url) return null;
  const lower = url.toLowerCase();
  if (/\.(jpg|jpeg|png|webp|gif)(\?|$)/.test(lower)) return "image";
  if (/\.(mp4|mov|avi|webm|3gp|3gpp)(\?|$)/.test(lower)) return "video";
  if (/\.(mp3|wav|ogg|m4a|aac|amr|opus)(\?|$)/.test(lower)) return "audio";
  if (/\.(pdf|docx?|xlsx?|pptx?|csv|txt)(\?|$)/.test(lower)) return "document";
  return "image";
}

function toChatId(to: string): string {
  // Accept "+9477...", "9477...", "9477...@c.us", group "...@g.us", or a privacy "@lid" id
  if (!to) return "";
  if (to.includes("@")) return to;
  const digits = String(to).replace(/\D/g, "");
  if (!digits) return "";
  // WhatsApp privacy identifiers are 15+ digits and are NOT phone numbers —
  // sending them as @c.us silently goes nowhere.
  if (digits.length >= 15) return `${digits}@lid`;
  return `${digits}@c.us`;
}


function filenameFromUrl(url: string): string {
  try {
    const u = new URL(url);
    const last = u.pathname.split("/").filter(Boolean).pop() || "file";
    return last.split("?")[0];
  } catch {
    return "file";
  }
}

function inferMimeType(url: string, mediaType: "image" | "video" | "audio" | "document" | null): string {
  const lower = (url || "").toLowerCase().split("?")[0];
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".mp4")) return "video/mp4";
  if (lower.endsWith(".mov")) return "video/quicktime";
  if (lower.endsWith(".webm")) return "video/webm";
  if (lower.endsWith(".3gp") || lower.endsWith(".3gpp")) return "video/3gpp";
  if (lower.endsWith(".mp3")) return "audio/mpeg";
  if (lower.endsWith(".ogg") || lower.endsWith(".opus")) return "audio/ogg";
  if (lower.endsWith(".wav")) return "audio/wav";
  if (lower.endsWith(".m4a")) return "audio/mp4";
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (mediaType === "video") return "video/mp4";
  if (mediaType === "audio") return "audio/ogg";
  if (mediaType === "document") return "application/octet-stream";
  return "image/jpeg";
}

const MAX_FALLBACK_BYTES = 15 * 1024 * 1024;

async function wahaFetch(path: string, body: any) {
  if (!WAHA_BASE) throw new Error("WAHA_BASE_URL not configured");
  return fetch(`${WAHA_BASE}${path}`, {
    method: "POST",
    headers: {
      "X-Api-Key": WAHA_KEY,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(body),
  });
}

async function sendMediaWithFallback(
  path: string,
  sessionName: string,
  chatId: string,
  url: string,
  fileName: string,
  mimetype: string,
  caption: string,
  includeCaption: boolean
): Promise<Response> {
  const buildPayload = (file: Record<string, unknown>) =>
    includeCaption ? { session: sessionName, chatId, file, caption } : { session: sessionName, chatId, file };

  const res = await wahaFetch(path, buildPayload({ url, filename: fileName, mimetype }));
  if (res.ok) return res;

  const firstErr = await res.clone().text().catch(() => "");
  console.warn(`WAHA URL media send failed [${res.status}] for ${url}: ${firstErr.substring(0, 200)}; retrying via base64`);

  // Fallback: fetch media in Edge Function and send base64 data in case WAHA cannot reach the URL directly
  try {
    const mediaRes = await fetch(url);
    if (!mediaRes.ok) {
      console.warn(`Media fallback download failed [${mediaRes.status}] for ${url}`);
      return res;
    }
    const contentLength = Number(mediaRes.headers.get("content-length") || "0");
    if (contentLength > MAX_FALLBACK_BYTES) {
      console.warn(`Media fallback skipped (${contentLength} bytes > ${MAX_FALLBACK_BYTES}) for ${url}`);
      return res;
    }
    const buf = new Uint8Array(await mediaRes.arrayBuffer());
    if (buf.byteLength > MAX_FALLBACK_BYTES) {
      console.warn(`Media fallback skipped (${buf.byteLength} bytes > ${MAX_FALLBACK_BYTES}) for ${url}`);
      return res;
    }
    const headerMime = mediaRes.headers.get("content-type")?.split(";")[0].trim();
    const resolvedMime = headerMime && headerMime !== "application/octet-stream" ? headerMime : mimetype;
    const data = base64Encode(buf);
    return await wahaFetch(path, buildPayload({ data, filename: fileName, mimetype: resolvedMime }));
  } catch (err) {
    console.warn(`Media fallback error for ${url}:`, err);
    return res;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { to, message, sessionApiKey, imageUrl, mediaUrl, mediaType: explicitType } = await req.json();

    if (!to || (!message && !imageUrl && !mediaUrl)) {
      return new Response(
        JSON.stringify({ error: "Missing 'to' or 'message'/'mediaUrl' field" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // `sessionApiKey` is now the WAHA session name (kept variable name for back-compat with callers).
    const sessionName = sessionApiKey || Deno.env.get("WAHA_DEFAULT_SESSION") || "default";
    const chatId = toChatId(to);
    const rawUrl = mediaUrl || imageUrl;
    const url = rawUrl ? toInternalMediaUrl(rawUrl) : rawUrl;
    const detectedType = explicitType || (url ? detectMediaType(url) : null);

    console.log(`Sending WhatsApp via WAHA session=${sessionName} to=${chatId}${url ? ` (${detectedType})` : ""}: ${(message || "").substring(0, 60)}`);

    let res: Response;

    if (url) {
      const fileName = filenameFromUrl(url);
      const mimetype = inferMimeType(url, detectedType);
      const caption = message || "";

      switch (detectedType) {
        case "video":
          res = await sendMediaWithFallback("/api/sendVideo", sessionName, chatId, url, fileName, mimetype, caption, true);
          break;
        case "audio":
          res = await sendMediaWithFallback("/api/sendVoice", sessionName, chatId, url, fileName, mimetype, caption, false);
          break;
        case "document":
          res = await sendMediaWithFallback("/api/sendFile", sessionName, chatId, url, fileName, mimetype, caption, true);
          break;
        case "image":
        default:
          res = await sendMediaWithFallback("/api/sendImage", sessionName, chatId, url, fileName, mimetype, caption, true);
          break;
      }
    } else {
      res = await wahaFetch("/api/sendText", { session: sessionName, chatId, text: message });
    }

    const responseText = await res.text();
    console.log(`WAHA send response [${res.status}]: ${responseText.substring(0, 300)}`);

    if (!res.ok) {
      let parsed: any = null;
      try { parsed = JSON.parse(responseText); } catch { /* ignore */ }
      throw new Error(parsed?.message || parsed?.error || `WAHA send failed (${res.status}): ${responseText.substring(0, 200)}`);
    }

    let data: any = null;
    try { data = JSON.parse(responseText); } catch { /* ignore */ }

    return new Response(JSON.stringify({ success: true, data }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Send WhatsApp error:", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
