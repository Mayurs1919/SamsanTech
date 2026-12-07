import { createHmac, timingSafeEqual } from "node:crypto";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { BROCHURE_FILES } from "@/data/brochures";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function validToken(token: string, expectedSlug: string, secret: string) {
  const [encodedPayload, signature, extra] = token.split(".");
  if (!encodedPayload || !signature || extra) return false;

  let serialized: string;
  let payload: { slug?: unknown; expiry?: unknown };
  try {
    serialized = Buffer.from(encodedPayload, "base64url").toString("utf8");
    payload = JSON.parse(serialized) as { slug?: unknown; expiry?: unknown };
  } catch {
    return false;
  }
  const expectedSignature = createHmac("sha256", secret).update(serialized).digest();
  let receivedSignature: Buffer;
  try {
    receivedSignature = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }
  if (receivedSignature.length !== expectedSignature.length || !timingSafeEqual(receivedSignature, expectedSignature)) return false;

  if (typeof payload.slug !== "string") return false;
  const receivedSlug = Buffer.from(payload.slug);
  const expectedSlugBytes = Buffer.from(expectedSlug);
  if (receivedSlug.length !== expectedSlugBytes.length || !timingSafeEqual(receivedSlug, expectedSlugBytes)) return false;
  return typeof payload.expiry === "number" && payload.expiry > Math.floor(Date.now() / 1000);
}

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const filename = BROCHURE_FILES[slug];
  if (!filename) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const secret = process.env.BROCHURE_TOKEN_SECRET;
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!secret || !validToken(token, slug, secret)) {
    return new Response("Forbidden", { status: 403, headers: { "Cache-Control": "no-store" } });
  }

  const filePath = path.join(process.cwd(), "brochure-files", filename);
  try {
    const details = await stat(filePath);
    if (!details.isFile()) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
    const download = new URL(request.url).searchParams.get("download") === "1";
    const disposition = download ? "attachment" : "inline";
    const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>;
    return new Response(stream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(details.size),
        "Content-Disposition": `${disposition}; filename="${slug}-brochure.pdf"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
}
