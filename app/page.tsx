import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { Artist, Sound } from "@/components/Story";
import { Live, Archive } from "@/components/Media";
import { Shows, Press, Booking } from "@/components/Contact";
import { bookingEnabled } from "@/lib/delivery";

export default function Page() {
  return (
    <Experience>
      <main id="main">
        <Hero />
        <Artist />
        <Sound />
        <Live />
        <Shows />
        <Archive />
        <Press />
        <Booking enabled={bookingEnabled()} />
      </main>
    </Experience>
  );
}
