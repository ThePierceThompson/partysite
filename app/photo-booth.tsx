import { Check } from "lucide-react";

const packages = [
  { name: "Essential", price: 400, hours: 2, description: "For birthdays, small gatherings and a couple of hours of fun." },
  { name: "Celebration", price: 525, hours: 3, description: "Time for guests to drop in throughout a reception or party.", featured: true },
  { name: "Extended", price: 650, hours: 4, description: "More time for big celebrations and guests who want another round." },
];

const includes = [
  "Unlimited photo sessions and 4 × 6 prints during your rental",
  "Custom print design for your event",
  "Digital photo gallery",
  "Props and backdrop",
  "Delivery, setup and pickup",
  "On-site attendant",
];

export default function PhotoBooth() {
  return (
    <>
      <article className="featured-rental">
        <figure className="booth-product">
          <img
            src="/photos/snowy-range-photo-booth.webp"
            srcSet="/photos/snowy-range-photo-booth-small.webp 600w, /photos/snowy-range-photo-booth.webp 1086w"
            sizes="(max-width: 400px) calc(100vw - 4.625rem), (max-width: 680px) min(26rem, calc(100vw - 5.375rem)), (max-width: 840px) calc(47vw - 4.375rem), (max-width: 1104px) calc(41.5vw - 2.625rem), 416px"
            width="1086"
            height="1448"
            loading="lazy"
            decoding="async"
            alt="Snowy Range Party photo booth with a wooden cabinet, portrait screen, webcam, and photo-print tray."
          />
        </figure>
        <div className="rental-copy">
          <h3>Included with every package</h3>
          <ul className="booth-includes">
            {includes.map(item => <li key={item}><Check size={18} aria-hidden="true"/><span>{item}</span></li>)}
          </ul>
          <figure className="sample">
            <img src="/photos/booth-print-5x3.webp" width="1500" height="900" loading="lazy" alt="Four poses of three friends arranged in a two-by-two photo booth collage."/>
            <figcaption>Example four-photo layout</figcaption>
          </figure>
        </div>
      </article>

      <section id="packages" className="booth-packages" aria-labelledby="packages-title">
        <h3 id="packages-title">Photo booth packages</h3>
        <div className="package-grid">
          {packages.map(({name, price, hours, description, featured}) => (
            <article key={name} className={featured ? "package-card package-featured" : "package-card"}>
              {featured && <span className="package-tag">Our pick</span>}
              <h4>{name}</h4>
              <p className="booth-price"><strong>${price}</strong><span>/ {hours} hours</span></p>
              <p className="package-description">{description}</p>
            </article>
          ))}
        </div>
        <p className="package-description" style={{ marginBottom: "1rem" }}>
          <strong>Scheduled downtime: $25/hour.</strong>{" "}
          Pause the booth for dinner or speeches, then pick up where you left off. Breaks don’t count toward your package’s active booth time.
        </p>
        <p className="package-description" style={{ marginBottom: "1rem" }}>
          <strong>Travel fees.</strong>{" "}
          Travel fees may apply depending on your venue. <a className="text-link" href="#availability">Send us your venue or city</a> and we’ll confirm any travel fee before you book.
        </p>
        <a className="button" href="#booking-calendar">See availability</a>
      </section>
    </>
  );
}
