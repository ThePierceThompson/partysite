import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Photo Booth Rental in Laramie, Wyoming | Snowy Range Party Co.",
  description: "Staffed photo booth rentals in Laramie, Wyoming, from $400. Every package comes with 4 × 6 prints, a custom design, and a digital gallery.",
  openGraph: {siteName: "Snowy Range Party Co."},
  icons: {icon: "/favicon.svg"},
};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
