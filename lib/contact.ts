import { artist } from "./content";

export type Show = {
  city: string;
  venue: string;
  date: string; // Local calendar date, YYYY-MM-DD.
  end: string; // ISO timestamp with the venue's UTC offset, including overnight shows.
  poster?: string;
  tickets?: string;
  status?: "Sold out" | "Postponed" | "Cancelled";
};

// Publish only confirmed events. The archive is derived from each show's end.
export const shows: Show[] = [];

type Asset = { href: string; format: string };
type Resource = { name: string; file?: Asset; preview: Asset };
const textFile = (content: string): Asset => ({
  href: "data:text/plain;charset=utf-8," + encodeURIComponent(content),
  format: "TXT",
});

// Add a same-origin file and its format to each approved resource. Preview
// downloads are automatically removed when the artist leaves demo mode.
export const press: Resource[] = [
  {
    name: "Artist bio",
    preview: textFile(
      `${artist.name} — ${artist.role}\n\nCONCEPT PROFILE · PREVIEW ONLY\n\nFrom Silence to Sound explores the tension between the quiet of a studio and the collective energy of the dance floor. Melodic textures and a steady pulse guide the listening experience.\n\nThis is a creative direction for the portfolio. Official biography and credits are pending. Please do not publish this text.`,
    ),
  },
  {
    name: "Press photos",
    preview: { href: "/frequency.webp", format: "WEBP" },
  },
  {
    name: "Technical rider",
    preview: textFile(
      `${artist.name} — VENUE CHECKLIST · PREVIEW ONLY\n\nThe artist's technical rider is pending. Do not order equipment based on this sheet.\n\nFor advance planning, please share the following with management.\n\n[ ] Venue and production contact details\n[ ] DJ booth dimensions and stage plot\n[ ] Available players, mixer and firmware versions\n[ ] Booth monitors and available outputs\n[ ] Load-in, soundcheck and changeover windows\n\nConfirm all specifications with the artist before the show.`,
    ),
  },
];

export const pressSheet: Resource = {
  name: "Press sheet",
  preview: { href: "/press.pdf", format: "PDF" },
};
