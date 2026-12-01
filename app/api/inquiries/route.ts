import { env, waitUntil } from "cloudflare:workers";
import { z } from "zod";
import { getDb } from "../../../db";
import { inquiries } from "../../../db/schema";
import { ensureInquiryEmailQueue, sendInquiryEmail } from "../../../lib/inquiry-email";
import { todayInWyoming } from "../../../lib/event-date";

const inquirySchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  date: z.string().date().refine((date) => date >= todayInWyoming(), "Choose today or a future date."),
  venue: z.string().trim().min(1).max(160),
  interest: z.enum(["Photo booth", "General event inquiry"]).default("Photo booth"),
  notes: z.string().trim().max(1200),
});

declare const __BUILD_HAS_INQUIRY_RECIPIENT__: boolean;

// Temporary production readiness probe. Never return binding values or inquiry data.
export async function GET(request: Request) {
  if (new URL(request.url).searchParams.get("check") !== "mail-readiness") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }
  const recipient = env.INQUIRY_EMAIL_TO;
  return Response.json({
    recipient: typeof recipient === "string" && recipient.trim()
      ? (z.string().email().safeParse(recipient.trim()).success ? "configured" : "invalid")
      : "missing",
    buildRecipientPresent: __BUILD_HAS_INQUIRY_RECIPIENT__,
    emailBinding: typeof env.INQUIRY_MAIL?.send === "function" ? "available" : "missing",
  }, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({error: "Use the availability form to send your request."}, {status: 415});
  }
  let input: unknown;
  try {
    const text = await request.text();
    if (text.length > 5000) return Response.json({error: "Please shorten your event details."}, {status: 413});
    input = JSON.parse(text);
  } catch {
    return Response.json({error: "Please check the form and try again."}, {status: 400});
  }
  const result = inquirySchema.safeParse(input);
  if (!result.success) {
    return Response.json({error: "Check your email, event date, and venue or city, then try again."}, {status: 422});
  }
  try {
    await ensureInquiryEmailQueue(env.DB);
    await getDb().insert(inquiries).values(result.data).onConflictDoNothing({target: inquiries.id});
    waitUntil(sendInquiryEmail(env, result.data.id));
    return Response.json({received: true}, {status: 201});
  } catch {
    return Response.json({error: "Your request couldn’t be saved. Your details are still here. Please try again."}, {status: 503});
  }
}
