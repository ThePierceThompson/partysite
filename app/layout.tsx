import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snowy Range Party Co. | Event rentals in Laramie, Wyoming",
  description: "Snowy Range Party Co. offers event rentals in Laramie, Wyoming. Check photo booth availability for your wedding, backyard party, or campus event.",
  openGraph: {siteName: "Snowy Range Party Co."},
  icons: {icon: "/favicon.svg"},
};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
