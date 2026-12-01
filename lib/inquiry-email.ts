import { eq } from "drizzle-orm";
import { getDb } from "../db";
import queueSchema from "../db/inquiry-email-queue.sql?raw";
import { inquiries } from "../db/schema";

const sender = "inquiries@snowyrangeparty.com";
const ready = new WeakSet<D1Database>();

export async function ensureInquiryEmailQueue(db: D1Database) {
  if (ready.has(db)) return;
  // Install the trigger before accepting the first inquiry on existing databases, too.
  const statements = queueSchema.split("--> statement-breakpoint").map(sql => db.prepare(sql.trim()));
  await db.batch(statements);
  ready.add(db);
}

export async function sendInquiryEmail(env: Cloudflare.Env, id: string) {
  const recipient = env.INQUIRY_EMAIL_TO?.trim();
  if (!recipient || !env.INQUIRY_MAIL) {
    console.error("Inquiry saved; email is waiting for Worker configuration", {
      id,
      missingRecipient: !recipient,
      missingEmailBinding: !env.INQUIRY_MAIL,
    });
    return;
  }

  // An immediate send and a scheduled retry may both see the same inquiry.
  const job = await env.DB.prepare(
    `UPDATE inquiry_email_queue SET due_at = unixepoch() + 600, attempts = attempts + 1
     WHERE inquiry_id = ? AND due_at <= unixepoch() RETURNING attempts`
  ).bind(id).first<{ attempts: number }>();
  if (!job) return;

  const inquiry = await getDb(env.DB).select().from(inquiries).where(eq(inquiries.id, id)).get();
  if (!inquiry) return;

  try {
    await env.INQUIRY_MAIL.send({
      from: { name: "Snowy Range Party Co.", email: sender },
      to: recipient,
      replyTo: inquiry.email,
      subject: `Rental inquiry · ${inquiry.interest} · ${inquiry.date}`,
      text: [
        "Someone submitted an availability request on snowyrangeparty.com.",
        "",
        `Rental: ${inquiry.interest}`,
        `Event date: ${inquiry.date}`,
        `Venue or city: ${inquiry.venue}`,
        `Name: ${inquiry.name}`,
        `Email: ${inquiry.email}`,
        ...(inquiry.phone ? [`Phone: ${inquiry.phone}`] : []),
        "",
        inquiry.notes || "No additional event details.",
        "",
        `Inquiry reference: ${inquiry.id}`,
      ].join("\n"),
    });
  } catch (error) {
    const delay = Math.min(3600, 60 * 2 ** Math.min(job.attempts, 6));
    await env.DB.prepare(
      "UPDATE inquiry_email_queue SET due_at = unixepoch() + ? WHERE inquiry_id = ? AND attempts = ?"
    ).bind(delay, id, job.attempts).run();
    const code = error instanceof Error && "code" in error ? error.code : "send_failed";
    console.error("Inquiry email pending retry", { id, code });
    return;
  }

  await env.DB.prepare("DELETE FROM inquiry_email_queue WHERE inquiry_id = ? AND attempts = ?")
    .bind(id, job.attempts).run();
}

export async function retryInquiryEmails(env: Cloudflare.Env) {
  if (!env.INQUIRY_EMAIL_TO || !env.INQUIRY_MAIL) return;
  await ensureInquiryEmailQueue(env.DB);
  const due = await env.DB.prepare(
    "SELECT inquiry_id FROM inquiry_email_queue WHERE due_at <= unixepoch() ORDER BY due_at, inquiry_id LIMIT 8"
  ).all<{ inquiry_id: string }>();
  for (const { inquiry_id } of due.results) {
    await sendInquiryEmail(env, inquiry_id);
  }
}
