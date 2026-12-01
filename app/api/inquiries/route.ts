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
  phone: z.string().trim().max(50).refine(
    value => value === "" || (/[0-9]/.test(value) && !/[\r\n]/.test(value)),
  ).optional().transform(value => value || null),
  date: z.string().date().refine((date) => date >= todayInWyoming(), "Choose today or a future date."),
  venue: z.string().trim().min(1).max(160),
  interest: z.enum(["Photo booth", "General event inquiry"]).default("Photo booth"),
  notes: z.string().trim().max(1200),
});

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
    if (result.error.issues.some(issue => issue.path[0] === "phone")) {
      return Response.json({error: "Check your phone number or leave it blank."}, {status: 422});
    }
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
