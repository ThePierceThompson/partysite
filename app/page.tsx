import Inquiry from "./inquiry";
import PhotoBooth from "./photo-booth";

function Brand() {
  return (
    <a href="#top" className="brand" aria-label="Snowy Range Party Co. home">
      <img className="brand-mark" src="/favicon.svg" alt="" width="54" height="48" />
      <span className="brand-type"><b>Snowy Range</b><span>Party Co.</span></span>
    </a>
  );
}

function Spark() {
  return <span className="spark" aria-hidden="true">✦</span>;
}

const faqs = [
  ["Where do you offer rentals?", "We’re based in Laramie, Wyoming. Planning an event outside town? Include the venue or city in your inquiry so we can check travel and setup."],
  ["How much does a rental cost?", "Packages range from $400 to $650 based on how long you’d like the booth. Every package includes the same prints, gallery, and on-site service."],
  ["What do guests take home from the photo booth?", "Each session captures four poses. They print together in a two-by-two layout on one 4 × 6-inch landscape photo."],
  ["Does sending an inquiry reserve my date?", "An inquiry starts the conversation. We’ll check availability and go over pricing and booking details with you before you commit."],
  ["How do payments work?", "After we confirm availability and you approve the quote, we’ll send a private PayPal invoice. You can pay by card or PayPal. For weddings, a 25% nonrefundable deposit reserves your date. The remaining 75% is due 14 days before the wedding."],
];

export default function Home() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header id="top">
      <div className="wrap header-inner">
        <Brand/>
        <nav aria-label="Main navigation">
          <a className="nav-link" href="#packages">Packages</a>
          <a className="nav-link" href="#questions">FAQs</a>
          <a className="nav-cta" href="#booking-calendar">Check your date</a>
        </nav>
      </div>
    </header>
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <div className="location"><span className="pin" aria-hidden="true"><svg width="15" height="17" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M14 7c0 4.1-6 9.6-6 9.6S2 11.1 2 7a6 6 0 0 1 12 0Z"/><circle cx="8" cy="7" r="1.7"/></svg></span>Laramie, Wyoming</div>
            <h1 id="hero-title">Gather your<br/><em>people.</em></h1>
            <p>A staffed photo booth for weddings, parties, and campus events in Laramie, Wyoming. Strike four poses and take home a print.</p>
            <div className="hero-actions">
              <a href="#packages" className="button">See packages</a>
              <a className="text-link" href="#booking-calendar">Check your date</a>
            </div>
          </div>
          <div className="gathering-art">
            <div className="postcard">
              <span className="tape" aria-hidden="true"/>
              <img src="/photos/wyoming-gathering.webp" srcSet="/photos/wyoming-gathering-small.webp 750w, /photos/wyoming-gathering.webp 1420w" sizes="(max-width:680px) 90vw, 48vw" width="1420" height="947" alt="Illustration of guests dancing outdoors beneath strings of lights at sunset." fetchPriority="high"/>
            </div>
          </div>
        </div>
      </section>
      <div className="occasion-band" aria-label="Event types"><div className="wrap band-inner"><span>Weddings</span><Spark/><span>Parties</span><Spark/><span>Campus events</span><Spark/><span>Community gatherings</span></div></div>
      <section id="rentals" className="wrap section-space rentals" aria-labelledby="rentals-title">
        <h2 id="rentals-title">The <em>photo booth.</em></h2>
        <PhotoBooth/>
      </section>
      <section className="wrap section-space availability-preview" id="booking-calendar" aria-labelledby="calendar-title">
        <div className="calendar-heading">
          <div>
            <h2 id="calendar-title">Photo booth <em>availability.</em></h2>
            <p>Busy blocks show when the booth is unavailable. A clear date isn’t a reservation, so send an inquiry to confirm your event time.</p>
          </div>
          <a className="text-link" href="#availability">Ask about your date</a>
        </div>
        <iframe
          className="availability-frame"
          title="Snowy Range Party photo booth availability. Busy times only."
          src="https://calendar.google.com/calendar/embed?src=ca1eb27a360e991de0c486cea1c12abb6dd7292b89d0f26671fa189aaa5910c0%40group.calendar.google.com&ctz=America%2FDenver&showPrint=0&showTitle=0&showCalendars=0"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <p className="calendar-fallback">Having trouble viewing the calendar? <a className="text-link" href="https://calendar.google.com/calendar/embed?src=ca1eb27a360e991de0c486cea1c12abb6dd7292b89d0f26671fa189aaa5910c0%40group.calendar.google.com&ctz=America%2FDenver&showPrint=0&showTitle=0&showCalendars=0" target="_blank" rel="noopener noreferrer">Open it in Google Calendar</a>.</p>
      </section>
      <section className="booking" id="availability" aria-labelledby="booking-title">
        <div className="wrap booking-inner"><div>
          <h2 id="booking-title">Check your <em>date.</em></h2>
          <p>Tell us where and when you’re gathering. If you have a package in mind, mention it in the event details. We’ll follow up by email.</p>
          <p className="booking-note">Free to inquire. There’s no payment until we confirm availability and you approve your quote.</p>
        </div><Inquiry/></div>
      </section>
      <section className="wrap faq section-space" aria-labelledby="faq-title" id="questions">
        <h2 id="faq-title">A few <em>FAQs.</em></h2>
        <div>{faqs.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true"/></summary><p>{a}</p></details>)}</div>
      </section>
    </main>
    <footer><div className="wrap footer-inner"><Brand/><span>Laramie, Wyoming</span><a className="text-link" href="#top">Back to top</a></div></footer>
  </>;
}
