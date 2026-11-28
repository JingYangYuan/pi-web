import { getLocalePlugin } from "@/lib/i18n/registry";
import { addUnifiedEndpoint, removeUnifiedEndpoint } from "@/lib/web-push";

export const dynamic = "force-dynamic";

interface UnifiedPushBody {
  endpoint?: unknown;
  locale?: unknown;
}

/**
 * A UnifiedPush endpoint is a URL owned by the device's distributor (ntfy or
 * another one). It is a capability: whoever knows it can post to the device, so
 * only an authenticated session may register or remove one.
 */
function isPushEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:")
      && !url.username
      && !url.password;
  } catch {
    return false;
  }
}

function localeOf(value: unknown): string {
  return typeof value === "string" ? getLocalePlugin(value)?.id ?? "en" : "en";
}

async function readBody(req: Request): Promise<UnifiedPushBody | null> {
  try {
    const parsed: unknown = await req.json();
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed as UnifiedPushBody
      : null;
  } catch {
    return null;
  }
}

// POST /api/push/unified - register this device's UnifiedPush endpoint.
export async function POST(req: Request): Promise<Response> {
  const body = await readBody(req);
  if (!body) return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  if (!isPushEndpoint(body.endpoint)) {
    return Response.json({ error: "Invalid UnifiedPush endpoint" }, { status: 400 });
  }
  await addUnifiedEndpoint({ endpoint: body.endpoint, locale: localeOf(body.locale) });
  return Response.json({ ok: true });
}

// DELETE /api/push/unified - forget an endpoint on logout or account switch.
export async function DELETE(req: Request): Promise<Response> {
  const body = await readBody(req);
  if (!body || !isPushEndpoint(body.endpoint)) {
    return Response.json({ error: "Invalid UnifiedPush endpoint" }, { status: 400 });
  }
  await removeUnifiedEndpoint(body.endpoint);
  return Response.json({ ok: true });
}
