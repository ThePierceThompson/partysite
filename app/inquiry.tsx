"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { todayInWyoming } from "../lib/event-date";

export default function Inquiry() {
  const [sending, setSending] = useState(false);
  const [received, setReceived] = useState(false);
  const [error, setError] = useState("");
  const [today, setToday] = useState("");
  const confirmation = useRef<HTMLHeadingElement>(null);
  const lastRequest = useRef({id: "", details: ""});
  const running = useRef(false);
  useEffect(() => { setToday(todayInWyoming()); }, []);
  useEffect(() => { if (received) confirmation.current?.focus(); }, [received]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (running.current) return;
    running.current = true;
    setSending(true);
    setError("");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const details = JSON.stringify(fields);
    try {
      if (lastRequest.current.details !== details) lastRequest.current = {id: crypto.randomUUID(), details};
      const response = await fetch("/api/inquiries", {
        method: "POST", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({...fields, id: lastRequest.current.id}),
      });
      const result: unknown = await response.json();
      if (!response.ok || typeof result !== "object" || result === null || !("received" in result) || result.received !== true) {
        const message = result && typeof result === "object" && "error" in result && typeof result.error === "string" ? result.error : "Please try sending your request again.";
        throw new Error(message);
      }
      setReceived(true);
    } catch (cause) {
      setError(cause instanceof TypeError || cause instanceof SyntaxError
        ? "We couldn’t confirm delivery. Check your connection and try again."
        : cause instanceof Error ? cause.message : "Please try again.");
    } finally {
      running.current = false;
      setSending(false);
    }
  }

  if (received) return <div className="received"><span aria-hidden="true" className="confirm-mark">✓</span><h3 ref={confirmation} tabIndex={-1}>Request received.</h3><p>Thanks for telling us about your event. Your date is still open until we confirm the booking with you by email.</p><button className="text-link" onClick={() => { lastRequest.current = {id:"",details:""}; setReceived(false); }}>Ask about another date</button></div>;
  return <form onSubmit={submit} className="inquiry-form">
    <fieldset className="rental-choice wide">
      <legend>What are you interested in?</legend>
      <div>
        <label><input type="radio" name="interest" value="Photo booth" defaultChecked/> Photo booth</label>
        <label><input type="radio" name="interest" value="General event inquiry"/> General event inquiry</label>
      </div>
    </fieldset>
    <div className="field wide"><label htmlFor="name">Your name</label><input id="name" name="name" autoComplete="name" maxLength={100} required /></div>
    <div className="field"><label htmlFor="email">Email address</label><input type="email" id="email" name="email" autoComplete="email" maxLength={254} required /></div>
    <div className="field">
      <label htmlFor="phone">Phone number <span>(optional)</span></label>
      <input type="tel" id="phone" name="phone" autoComplete="tel" maxLength={50}
        pattern=".*[0-9].*" title="Enter a phone number, including any country code or extension."
        placeholder="(307) 555-0123" />
    </div>
    <div className="field"><label htmlFor="date">Event date</label><input type="date" id="date" name="date" min={today} required /></div>
    <div className="field"><label htmlFor="venue">Venue or city</label><input id="venue" name="venue" placeholder="e.g. Laramie, WY" maxLength={160} required /></div>
    <div className="field wide"><label htmlFor="notes">Event details <span>(optional)</span></label><textarea id="notes" name="notes" placeholder="What are you celebrating? What hours do you have in mind?" rows={3} maxLength={1200} /></div>
    {error && <p role="alert" className="form-error wide">{error}</p>}
    <div className="wide"><button className="button" type="submit" disabled={sending}>{sending ? "Sending…" : "Send inquiry"}</button></div>
  </form>;
}
