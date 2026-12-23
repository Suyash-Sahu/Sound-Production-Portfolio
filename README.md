# Nishant Sahu · Frequency

A single-page DJ portfolio built with Next.js App Router, TypeScript, React and Tailwind CSS. It opens in **preview mode**. The artist name was supplied. The bio is draft copy and the images, reel, audio and press materials are concepts. No sample dates, client names, endorsements or career statistics are published.

## Local preview

Use Node 24 and npm 11. From the project directory run the following commands.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Credentials are optional for review. Without booking credentials the form validates entries and creates a local, copyable draft. It never sends the draft.

For a production preview, stop the dev server and run the following commands.

```sh
npm run lint
npm run typecheck
npm run build
npm run start -- -H 127.0.0.1 -p 3100
```

Use http://127.0.0.1:3100. In another terminal, run the browser tests against that preview with installed Chrome.

```sh
npm test
node scripts/text-motion.mjs
node scripts/mobile.mjs
node scripts/screens.mjs
```

The checks assume the included demo data. They cover layout widths, media controls, WebGL when available, tour filters, downloads, validation, the offline draft, GSAP timing, reduced motion, touch emulation and keyboard operation. The main test posts an invalid request to verify server rejection. It mocks subsequent form delivery. No real enquiry is sent. Use TEST_URL and CHANNEL to override the test origin and Chromium channel. The screenshot script uses port 3100, writes into test-results and accepts WIDTH.

## Replace the content

Most copy and all media collections live in [lib/content.ts](lib/content.ts) and [lib/contact.ts](lib/contact.ts). Use root-relative paths for files in public. Keep at least one track and one gallery entry.

| Area | What to update |
| --- | --- |
| Identity | Set artist.name, role, bio and verified highlights. Add management email, WhatsApp number in international digits and approved social profiles using name and url. Use the names Spotify and SoundCloud to populate the Music links. |
| Portrait | Replace public/frequency.webp with a wide portrait, face on the right, dark negative space on the left. Update its alt text in components/Portrait.tsx and the reflection position in lib/light.ts. Check desktop and phone crops. |
| Music | Replace public/0.mp3 through 2.mp3 and edit tracks in lib/content.ts. The provided duration calculation assumes 128 beats per demo. For masters, replace that mapping with real URLs and durations in seconds. Use same-origin files with byte-range support and at least 27 seconds for the genre previews. Each track needs an array in lib/peaks.json with 177 peak amplitudes from 0 to 100, in playlist order. |
| Live | Update reel and add verified entries to liveSets. Each film has a title, image poster, video URL and duration string. Add captions as a WebVTT URL where relevant. Replace public/loop.mp4 with a short silent background edit. The full file loads only when opened. |
| Tour | Populate shows in lib/contact.ts with confirmed city, venue, local date in YYYY-MM-DD, and end timestamp including the venue’s UTC offset. Optional fields include poster, tickets and status. Ended shows move to the past tab. The empty state invites enquiries. |
| Gallery | Add or reorder gallery entries with title and image. Optional video and captions URLs open in the same viewer. Replace photo0.webp and photo2.webp used by About, and the photo7.webp menu background. |
| Press | Add an approved file object with href and format to each press item and pressSheet. Use same-origin PDF or ZIP files. The included concept bio, generated image, venue checklist and press sheet are for review only. The checklist is **not an artist technical rider**. |
| SEO | Set NEXT_PUBLIC_SITE_URL and review app/layout.tsx, the Open Graph image and favicon. Keep artist.demo true until every sample has been replaced or removed. False enables indexing and removes preview labels and fallback downloads. It does not automatically replace sample media. |

## Booking service

Copy .env.example to .env.local, or set equivalent environment variables on the deployment host. Rebuild after changing credentials because the page determines draft availability at build time. Never commit keys.

| Variable | Value |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | Public site origin, including HTTPS |
| RESEND_API_KEY | Restricted sending credential |
| BOOKING_FROM_EMAIL | Sender on a verified Resend domain |
| BOOKING_TO_EMAIL | Fixed management inbox |
| UPSTASH_REDIS_REST_URL | Upstash Redis REST endpoint |
| UPSTASH_REDIS_REST_TOKEN | Redis REST credential |

The API validates fields again on the server, checks a honeypot, limits requests and sends via Resend. Configure the trusted proxy to replace X-Real-IP with the true visitor address and cap request bodies at 16 KB. Requests without the header share a limit. Redis stores a short-lived counter keyed by a hashed IP and a ten-minute window. The limit is five valid attempts per window. Delivery uses a hash of the enquiry as the idempotency key. No message bodies are written to application logs. Review retention and privacy requirements with the artist before enabling submissions.

## Deploy

1. Put the source and public assets in a private repository, excluding secrets, node_modules and .next. Use a Node-capable Next.js host with HTTPS, such as Vercel. Static export cannot handle the booking API.
2. Import the project at the directory containing package.json, select the Next.js preset, use Node 24 and set the variables above for the target environment. Use a staging inbox for previews.
3. Run npm ci and npm run build in the host build step. A managed Next.js host serves the output directly. On a self-managed server run npm start behind a reverse proxy.
4. Check the staging origin on physical iOS and Android devices, verify actual media rights, ticket destinations, keyboard operation, all downloads and the inbox receipt of one controlled enquiry. Configure the custom domain, change NEXT_PUBLIC_SITE_URL to match, and redeploy with approved content.
5. Keep the production build and hosting secrets separate. Rotate credentials in the provider dashboard and redeploy if necessary.

## Motion and assets

- components/TextReveal.tsx owns the shared GSAP word animation. Its original trigger starts at top 96% and reverses on return. components/Experience.tsx handles navigation, loading and dialogs.
- components/Audio.tsx shares one audio element and analyser. Play is opt-in. components/Portrait.tsx and lib/light.ts use the analyser to modulate the red light trails and silver reflection. Offscreen rendering stops. The original image remains available if WebGL fails.
- components/Vinyl.tsx loads near the Music section. The site uses a CSS record when data saving or reduced motion is enabled. CSS view timelines enhance scrolling where supported. The menu also provides a motion toggle.
- The concept portraits and concert images were generated for this project. They do not represent verified artist appearances. The accompanying instrumental demos are original procedural compositions. The reel is an edit of stills with procedural stage lighting and demo audio.
- Optional generation scripts overwrite demo files. scripts/music.py uses Python, NumPy, SciPy and FFmpeg. scripts/reel.py uses OpenCV, NumPy and FFmpeg. The silent loop is a separate eight-second export. scripts/press.py requires FontTools, Brotli, Pillow, ReportLab and the installed local fonts. The website itself requires no Python environment.
- [GSAP Standard License](https://gsap.com/community/standard-license/) covers use on this client portfolio. [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) uses the MIT licence. Local Anton, Inter and IBM Plex Mono fonts use the SIL Open Font License. Preserve [third-party notices](public/third-party-notices.txt) when deploying.

Passing browser tests do not establish actual mobile frame rates or field Core Web Vitals. Profile final media and hosting before publication.
