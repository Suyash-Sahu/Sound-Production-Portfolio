export const artist = {
  name: "Nishant Sahu",
  role: "DJ & Producer",
  email: "",
  whatsapp: "",
  socials: [] as { name: string; url: string }[],
  demo: true,
  highlights: [] as string[],
  bio: "I build sets around the space between beats. A voice surfaces, a bassline takes over, and a room full of strangers finds the same rhythm.",
};

// Keep stable anchors for links shared from earlier editions.
export const chapters = [
  { id: "home", label: "Home" },
  { id: "artist", label: "About" },
  { id: "sound", label: "Music" },
  { id: "live", label: "Live" },
  { id: "shows", label: "Tour" },
  { id: "archive", label: "Gallery" },
  { id: "press", label: "Press kit" },
  { id: "booking", label: "Booking" },
];
export const tracks = [
  { title: "After Hours", genre: "Melodic Techno", bpm: 126 },
  { title: "Undertow", genre: "Deep House", bpm: 118 },
  { title: "Red Shift", genre: "Peak Time", bpm: 134 },
].map((t, i) => ({
  ...t,
  url: "/" + i + ".mp3",
  duration: (128 * 60) / t.bpm,
}));

export type MediaItem = {
  title: string;
  image: string;
  video?: string;
  captions?: string;
};
export type Film = MediaItem & { video: string; duration: string };
export const reel: Film = {
  title: artist.demo ? "Concert concept film" : "Live showreel",
  video: "/reel.mp4",
  image: "/photo1.webp",
  duration: "00:30",
};
export const liveSets: Film[] = [];
export const gallery: MediaItem[] = [
  { title: "In the booth", image: "/photo0.webp" },
  { title: "Signal red", image: "/photo6.webp" },
  { title: "In the crowd", image: "/photo4.webp" },
  reel,
  { title: "Studio portrait", image: "/hero.webp" },
  { title: "On the record", image: "/photo5.webp" },
  { title: "Concrete & light", image: "/photo7.webp" },
  { title: "From the stage", image: "/photo3.webp" },
];
