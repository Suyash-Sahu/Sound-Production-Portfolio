import type { Metadata } from "next";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import "./story.css";
import "./frequency.css";
import "./music.css";
import "./media.css";
import "./contact.css";
import { artist } from "@/lib/content";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: artist.name + " — DJ & Producer",
  description:
    "From Silence to Sound. Explore music, concert visuals, press materials and booking enquiries for Nishant Sahu.",
  alternates: { canonical: "/" },
  robots: { index: !artist.demo, follow: !artist.demo },
  openGraph: { images: ["/frequency.webp"] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
