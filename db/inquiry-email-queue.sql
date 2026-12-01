CREATE TABLE IF NOT EXISTS inquiry_email_queue (
  inquiry_id TEXT PRIMARY KEY REFERENCES booking_inquiries(id) ON DELETE CASCADE,
  due_at INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS queue_new_inquiry_email
AFTER INSERT ON booking_inquiries
BEGIN
  INSERT INTO inquiry_email_queue (inquiry_id) VALUES (NEW.id);
END;
