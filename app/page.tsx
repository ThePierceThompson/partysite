import Inquiry from "./inquiry";
import RentalTabs from "./rental-tabs";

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
  ["How much does a rental cost?", "Our photo booth is $299 for 3 hours, including unlimited photo sessions and event prints, a customized photo frame, a digital photo gallery, props and backdrop, delivery, setup and pickup, and an on-site attendant."],
  ["What do guests take home from the photo booth?", "Each session captures four poses. They print together in a two-by-two layout on one 5 × 3 inch landscape photo."],
  ["Does sending an inquiry reserve my date?", "An inquiry starts the conversation. We’ll check availability and go over pricing and booking details with you before you commit."],
];

export default function Home() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header id="top">
      <div className="wrap header-inner">
        <Brand/>
        <nav aria-label="Main navigation">
          <a className="nav-link" href="#rentals">Our rentals</a>
          <a className="nav-link" href="#questions">FAQs</a>
          <a className="nav-cta" href="#availability">Check your date</a>
        </nav>
      </div>
    </header>
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <div className="location"><span className="pin" aria-hidden="true"><svg width="15" height="17" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M14 7c0 4.1-6 9.6-6 9.6S2 11.1 2 7a6 6 0 0 1 12 0Z"/><circle cx="8" cy="7" r="1.7"/></svg></span>Laramie, Wyoming</div>
            <h1 id="hero-title">Gather your<br/><em>people.</em></h1>
            <p>Event rentals for Wyoming get-togethers, from backyard birthdays to the last dance at your wedding.</p>
            <div className="hero-actions">
              <a href="#rentals" className="button">Explore rentals</a>
              <a className="text-link" href="#availability">Check your date</a>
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
        <h2 id="rentals-title">Our <em>rentals.</em></h2>
        <RentalTabs/>
      </section>
      <section className="booking" id="availability" aria-labelledby="booking-title">
        <div className="wrap booking-inner"><div>
          <h2 id="booking-title">Check your <em>date.</em></h2>
          <p>Tell us where and when you’re gathering. We’ll follow up by email with rental availability and a quote.</p>
          <p className="booking-note">Free to inquire. We’ll confirm the booking with you separately.</p>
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
