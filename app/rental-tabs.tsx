"use client";

import { Check, Flag, Projector } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

const boothIncludes = [
  "Unlimited photo sessions",
  "Unlimited event prints",
  "Customized photo frame",
  "Digital photo gallery",
  "Props and backdrop",
  "Delivery, setup and pickup",
  "On-site attendant",
];

const upcoming = [
  {
    id: "mini-golf",
    name: "Portable Mini Golf",
    icon: Flag,
    description: "We’re planning a portable putting course for backyard parties and community gatherings. We’ll share the course layout here when bookings open.",
  },
  {
    id: "outdoor-cinema",
    name: "Outdoor Cinema",
    icon: Projector,
    description: "We’re planning big-screen movie nights under the Wyoming sky. We’ll share screen and setup details here when bookings open.",
  },
];

export default function RentalTabs() {
  return (
    <Tabs defaultValue="photo-booth" className="rental-tabs">
      <TabsList className="rental-tab-list" aria-label="Rental attractions">
        <TabsTrigger className="rental-tab" value="photo-booth">Photo Booth</TabsTrigger>
        {upcoming.map(({id, name}) => (
          <TabsTrigger className="rental-tab" value={id} key={id}>
            <span>{name}</span>
            <span className="tab-status">Coming soon</span>
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="photo-booth" className="rental-panel">
        <article className="featured-rental">
          <figure className="sample">
            <img src="/photos/booth-print-5x3.webp" width="1500" height="900" loading="lazy" alt="Four different poses of three friends, arranged in two rows on one landscape photo booth print."/>
            <figcaption>Sample print <span aria-hidden="true">·</span> 5 × 3 inches</figcaption>
          </figure>
          <div className="rental-copy">
            <h3>Photo booth</h3>
            <p>Grab a friend and press the button. A countdown gives you time to switch poses between shots. All four photos come out together on one rectangular print for the fridge.</p>
            <p className="booth-price"><strong>$299</strong> <span>/ 3 hours</span></p>
            <ul className="booth-includes" aria-label="Included in your photo booth rental">
              {boothIncludes.map(item => <li key={item}><Check size={18} aria-hidden="true" /><span>{item}</span></li>)}
            </ul>
            <a className="text-link" href="#availability">Check booth availability</a>
          </div>
        </article>
      </TabsContent>
      {upcoming.map(({id, name, icon: Icon, description}) => (
        <TabsContent key={id} value={id} className="rental-panel">
          <article className="upcoming-rental rental-copy">
            <Icon size={40} strokeWidth={1.5} aria-hidden="true"/>
            <div>
              <h3>{name}</h3>
              <p>{description}</p>
            </div>
          </article>
        </TabsContent>
      ))}
    </Tabs>
  );
}
