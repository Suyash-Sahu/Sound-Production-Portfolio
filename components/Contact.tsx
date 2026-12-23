"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Copy, Download, Expand } from "lucide-react";
import { artist } from "@/lib/content";
import { press, pressSheet, shows, type Show } from "@/lib/contact";
import { schema } from "@/lib/booking";
import { Overlay } from "./Experience";
import { Mark } from "./Hero";
import { Chapter } from "./Story";
import { TextReveal } from "./TextReveal";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function Shows() {
  const [now, setNow] = useState<number | null>(null);
  const [past, setPast] = useState(false);
  const [poster, setPoster] = useState<Show | null>(null);
  useEffect(() => {
    if (!shows.length) return;
    const check = () => setNow(Date.now());
    check();
    const timer = window.setInterval(check, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const dates = shows
    .filter((show) => {
      if (now === null) return false;
      const end = Date.parse(show.end);
      return past ? end <= now : end > now;
    })
    .sort((a, b) => (past ? -1 : 1) * a.date.localeCompare(b.date));

  return (
    <section id="shows" className="paper pad" aria-labelledby="tour-title">
      <Chapter n="05">Tour</Chapter>
      <div className="tour-head">
        <h2 id="tour-title">
          <TextReveal>Tour dates</TextReveal>
        </h2>
        <div className="tour-filter" role="group" aria-label="Filter shows">
          {["Upcoming", "Past shows"].map((label, i) => (
            <button
              key={label}
              aria-pressed={past === Boolean(i)}
              onClick={() => setPast(Boolean(i))}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="tour-list" aria-live="polite">
        {dates.map((show) => (
          <div className="tour-row" key={show.end + show.venue}>
            <time dateTime={show.date}>
              {dateFormatter.format(new Date(show.date))}
            </time>
            <strong>{show.city}</strong>
            <span>{show.venue}</span>
            <div className="tour-actions">
              {show.poster && (
                <button
                  aria-label={"View poster for " + show.venue}
                  onClick={() => setPoster(show)}
                >
                  <img src={show.poster} alt="" loading="lazy" />
                  <Expand size={16} aria-hidden />
                </button>
              )}
              {show.status ? (
                <small>{show.status}</small>
              ) : (
                !past &&
                show.tickets && (
                  <a href={show.tickets}>
                    Tickets <ArrowUpRight size={17} aria-hidden />
                  </a>
                )
              )}
            </div>
          </div>
        ))}
        {!dates.length && (
          <div className="tour-empty">
            <div>
              <p>
                {shows.length && now === null
                  ? "Checking dates…"
                  : past
                    ? "No past shows listed yet."
                    : "No upcoming dates announced."}
              </p>
              <a href="#booking">
                Book a show <ArrowUpRight size={19} aria-hidden />
              </a>
            </div>
            <div className="tour-stub" aria-hidden="true">
              <Mark />
              <i />
            </div>
          </div>
        )}
      </div>
      {poster && (
        <Overlay label={poster.venue + " poster"} close={() => setPoster(null)}>
          <img
            className="tour-poster"
            src={poster.poster}
            alt={poster.venue + " · " + poster.city}
          />
        </Overlay>
      )}
    </section>
  );
}

function DownloadLink({ item }: { item: typeof pressSheet }) {
  const file = item.file ?? (artist.demo ? item.preview : undefined);
  if (!file)
    return (
      <p className="press-file">
        {item.name} <small>Pending</small>
      </p>
    );

  const name = [artist.name, item.name, !item.file && "preview"]
    .filter(Boolean)
    .join("-")
    .replaceAll(" ", "-");
  return (
    <a
      className="press-file"
      href={file.href}
      download={name + "." + file.format.toLowerCase()}
    >
      {item.name}
      <small>
        {!item.file && "Preview · "}
        {file.format}
      </small>
      <Download size={20} aria-hidden />
    </a>
  );
}

export function Press() {
  return (
    <section id="press" className="paper pad" aria-labelledby="press-title">
      <Chapter n="07">Media resources</Chapter>
      <div className="press-layout">
        <div className="press-copy">
          <h2 id="press-title">
            <TextReveal>Press kit</TextReveal>
          </h2>
          {artist.demo && press.some((item) => !item.file) && (
            <p className="press-note">
              Preview files include a concept bio, an AI portrait and a venue
              checklist. Official materials are pending. Please don’t publish
              previews.
            </p>
          )}
          <div className="press-downloads">
            {[pressSheet, ...press].map((item) => (
              <DownloadLink item={item} key={item.name} />
            ))}
          </div>
        </div>
        <div className="press-art" aria-hidden="true">
          <div className="press-sleeve">
            <Mark />
            <b>{artist.name}</b>
            <small>{artist.demo ? "Concept" : "Artist"} / Press kit</small>
          </div>
        </div>
      </div>
    </section>
  );
}

const fields = [
  ["name", "Your name", "text", "Enter your name.", 100],
  ["email", "Email", "email", "Enter a valid email address.", 254],
  ["event", "Event type", "text", "Describe the event type.", 120],
  ["city", "City / country", "text", "Enter a city or country.", 120],
  [
    "date",
    "Event date (optional)",
    "date",
    "Choose today or a future date.",
    10,
  ],
  [
    "message",
    "Event details",
    "textarea",
    "Include at least 10 characters.",
    2000,
  ],
] as const;

function BookingForm({ enabled }: { enabled: boolean }) {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const copyField = useRef<HTMLTextAreaElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus("Enquiry copied.");
    } catch {
      copyField.current?.select();
      setStatus("Select Copy on your device to save the draft.");
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      const names = result.error.issues.map((issue) => String(issue.path[0]));
      setErrors(names);
      setStatus("Check the highlighted fields.");
      form.querySelector<HTMLElement>('[name="' + names[0] + '"]')?.focus();
      return;
    }
    setErrors([]);

    // When delivery isn't configured, keep the draft entirely on this device.
    if (!enabled) {
      const { city, date, email, event, name, message } = result.data;
      setDraft(
        [
          artist.name + " · " + event,
          city,
          date || "Flexible date",
          "",
          message,
          "",
          name,
          email,
        ].join("\n"),
      );
      setStatus("Draft ready. Nothing has been sent.");
      return;
    }

    setPending(true);
    setStatus("Sending…");
    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
        signal: AbortSignal.timeout(15000),
      });
      if (response.ok && (await response.json()).ok === true) {
        form.reset();
        setStatus("Enquiry submitted. Thank you.");
      } else {
        setStatus(
          response.status === 429
            ? "Too many requests. Try again in ten minutes."
            : "Online booking is currently unavailable. Your details are still here.",
        );
      }
    } catch {
      setStatus("Couldn’t confirm delivery. Check your connection and retry.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="booking-form"
      noValidate
      onSubmit={submit}
      aria-label="Booking enquiry"
    >
      <input name="website" hidden tabIndex={-1} autoComplete="off" />
      {fields.map(([name, title, type, hint, maxLength]) => {
        const invalid = errors.includes(name);
        const props = {
          name,
          maxLength,
          required: type !== "date",
          readOnly: pending,
          onChange: () => {
            if (invalid)
              setErrors((existing) => existing.filter((key) => key !== name));
            setStatus("");
            setDraft("");
          },
          "aria-invalid": invalid,
          "aria-describedby": invalid ? name + "-error" : undefined,
        };
        return (
          <label key={name}>
            {title}
            {type === "textarea" ? (
              <textarea {...props} rows={3} />
            ) : (
              <input
                {...props}
                type={type}
                autoComplete={["name", "email"].includes(name) ? name : "off"}
              />
            )}
            {invalid && <span id={name + "-error"}>{hint}</span>}
          </label>
        );
      })}
      <p className="booking-policy">
        {enabled
          ? "We use your details only to respond to your enquiry."
          : "Online booking is unavailable. You can still draft an enquiry on this device."}
      </p>
      <button disabled={pending} className="pill" type="submit">
        {enabled ? "Send enquiry" : "Prepare draft"}{" "}
        <ArrowUpRight size={18} aria-hidden />
      </button>
      <div role="status">{status}</div>
      {draft && (
        <div className="booking-draft">
          <textarea
            aria-label="Booking draft"
            readOnly
            ref={copyField}
            rows={7}
            value={draft}
          />
          <button type="button" onClick={copy}>
            Copy enquiry <Copy size={17} aria-hidden />
          </button>
        </div>
      )}
    </form>
  );
}

export function Booking({ enabled }: { enabled: boolean }) {
  return (
    <section id="booking" className="pad" aria-labelledby="booking-title">
      <Chapter n="08">Booking</Chapter>
      <h2 id="booking-title">
        <TextReveal>Let’s play</TextReveal>
      </h2>
      <div className="booking-layout">
        <div className="booking-contact">
          <h3>Booking enquiries</h3>
          <p>
            Share the date, the venue and the kind of night you have in mind.
          </p>
          <div className="booking-links">
            {artist.email && (
              <a href={"mailto:" + artist.email}>
                {artist.email}
                <ArrowUpRight size={16} aria-hidden />
              </a>
            )}
            {artist.whatsapp && (
              <a
                href={
                  "https://wa.me/" + artist.whatsapp + "?text=Booking%20enquiry"
                }
              >
                WhatsApp <ArrowUpRight size={16} aria-hidden />
              </a>
            )}
            {artist.socials.map((s) => (
              <a key={s.name} href={s.url}>
                {s.name}
                <ArrowUpRight size={16} aria-hidden />
              </a>
            ))}
            {!artist.email &&
              !artist.whatsapp &&
              !artist.socials.length &&
              artist.demo && <p>Contact and social links pending.</p>}
          </div>
        </div>
        <BookingForm enabled={enabled} />
      </div>
      <footer>
        <Mark />
        <small>© {artist.name}</small>
        <a href="#home">
          Back to top <ArrowUp size={16} aria-hidden />
        </a>
      </footer>
    </section>
  );
}
