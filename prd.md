# From Silence to Sound

## Product requirements for a DJ portfolio

**Status** · Proposed MVP, planning only  
**Date** · 22 December 2026  
**Repository** · The workspace is empty. No Git repository, application, dependencies, design files or artist media were present at inspection.

## 1. Product promise

Give a promoter enough evidence to book the artist and a listener enough freedom to discover their sound. The page follows the arc of a set. A single pulse becomes a groove, builds into a live crowd, then settles into a direct invitation to book.

The artist's name, location, music, credits and contact details remain unconfirmed. The working title describes the experience. It does not replace the artist's stage name.

| Visitor | First useful action | Successful outcome |
| --- | --- | --- |
| Promoter or venue buyer | Jump to Live or Booking from the first screen | Watch the reel, download the press kit and submit an enquiry |
| Fan | Play the featured track | Keep listening while browsing, find a show and open its official ticket page |
| Press or collaborator | Jump to The Artist or Archive | Read verified credits, view media and find approved press materials |

**Priority order** · Booking and access to work come first, followed by uninterrupted listening, then visual spectacle. Every chapter must remain useful when its richest effect is unavailable.

**Scope** · One public, single-page portfolio with addressable chapters and one server-side enquiry endpoint. Ticket purchases happen on external sites. A CMS, account system, ticket checkout, streaming service, availability calendar and multilingual publishing are outside this release.

## 2. Art direction and choreography

**Opening frame** · A near-black stage fills the viewport. A hard side light cuts across an isolated portrait, with the artist's oversized name passing behind the shoulder and a small foreground line carrying the location and genre. A chrome spindle catches the light beside the featured track. Book Now remains legible against a quiet area of the frame. On phones, move the face above the name and keep playback above the bottom safe area.

**Visual system**

- Use ink black (#090909), warm paper (#F2EFE8), brushed silver and a restrained amber (#FFB24A) for active playback and position. Sample lighting from the photography. Avoid decorative gradients, neon washes and repeated card grids.
- Pair a tightly spaced condensed display face with a highly legible sans serif. Use tabular figures for time, years and chapter markers. Start with locally hosted, licensed versions of Anton and Inter, subject to testing the actual stage name. Keep body copy at least 16 CSS pixels.
- Compose on a 12-column desktop and 4-column phone grid. Alternate full-bleed photography with quiet editorial spreads. Preserve face and hand focal points through per-image crop settings. Test long names, two-line titles and short viewports.
- Repeat one physical motif. The opening pulse becomes the playback waveform, the grooves of the record, the timeline ticks and finally an underline beneath the booking invitation.
- Use quick feedback around 150–250 ms and deliberate reveals around 600–1000 ms. Tie larger movements to scroll distance. Never require a timed sequence to reach a link or control. Keep continuous motion pausable.

**Transitions** · The intro line settles into the hero player. A rising paper mask reveals the biography. Its circular photo crop aligns with the record label as the background darkens. Record grooves straighten into timeline ticks. The last venue image expands into the Live title. The closing video frame joins the archive strip. The strip resolves into the first show poster. The final show divider becomes the booking underline. Use aligned elements and CSS masks, with simple cuts or fades on smaller screens and under reduced motion. Direct chapter links bypass earlier sequences.

## 3. Chapter requirements

### 00 · Intro experience

- Reveal the artist mark through a thin animated soundwave. Load only the opening portrait layers, mark and critical type. Calculate progress from completed or failed critical assets against the defined total. Show a count or percentage of assets, never a simulated byte counter.
- Offer Skip immediately and an optional Enable Sound action. Start silent. Enabling sound unlocks the audio context and may play a short licensed cue. Starting a track requires Play. Skip never starts audio.
- Release on readiness with no artificial minimum delay. After three seconds, reveal the usable hero with fallback assets while remaining files finish. Skip dismisses the overlay without cancelling essential loading.
- Show once per tab session. Bypass on deep links, reduced motion and repeat visits within the session. With scripts unavailable, the overlay cannot block content.

**Pass when** · A failed portrait, slow font, keyboard skip or restored scroll position leaves the visitor able to navigate and book.

### 01 · Hero — first signal

- Build a full-height introduction with a semantic artist-name heading, short positioning line, featured track, Play/Pause, Book Now, menu and a clear next-chapter cue.
- Split the display lettering into animated lines while retaining one accessible name. Use foreground and background photography, subtle pointer depth, a local light sweep and low-amplitude WebGL displacement near the pointer. Keep controls and text sharp.
- Use a static art-directed crop on low-power phones. Let the hero controls hand off to the persistent player without restarting the track. Book Now targets #booking directly.

**Pass when** · The artist, Play and Book Now are discoverable on the opening screen at phone and laptop sizes, including with WebGL disabled.

### 02 · The Artist — identity

- Transition to warm paper. Highlight a short biography phrase by phrase on scroll. Keep all text readable before highlighting. Overlap a portrait and documentary photograph with restrained opposing parallax.
- Present three genre buttons connected to defined excerpts and up to three verified career statistics. Show the selected excerpt, its elapsed time and a stop control. Avoid inventing credentials.
- Use the shared player for excerpts. Save the previous track and playhead, restore them paused when the excerpt ends or is dismissed, and discard that saved position if the visitor explicitly chooses a new full track.

**Pass when** · Keyboard, pointer and touch users can sample genres without overlapping audio or losing their place in the page.

### 03 · The Sound — the record

- Stage a realistically proportioned black vinyl record with a bevelled edge, fine concentric grooves, recessed center, spindle, rotating cover label and moving studio reflections. Use a procedural material and a small environment map. Tilt gently with pointer movement. Avoid expensive real-time scene reflections.
- Provide a selectable track list, artwork, title, duration, previous/next, Play/Pause, mute, volume where supported and a seekable waveform with elapsed and remaining time. Support keyboard seeking and native touch scrubbing.
- Draw the track envelope from precomputed peaks. Use live Web Audio analyser data separately. Smoothed bass changes light intensity, midrange shifts reflections and treble lifts waveform accents. Clamp brightness and avoid flashing. Spin at approximately 33⅓ RPM during playback, easing to rest on pause.
- Show a lightweight cover and CSS record when 3D is unavailable. Use a standard progress range if peaks fail. If analysis fails, retain playback and disable frequency effects.

**Pass when** · Hero, record and mini player agree on track, position and state after seek, pause, buffering and track changes. Silent passages calm the effects. No fabricated frequency data drives them.

### 04 · The Journey — momentum

- Pair oversized years with a venue or milestone, concise story and cinematic photo. Start with four to six entries in chronological order. Crossfade masked images and advance a waveform-shaped position indicator with scroll.
- Use a sticky desktop stage with normal document scrolling and clickable year anchors. On phones, short screens and reduced motion, display sequential editorial entries. Keep every milestone in semantic reading order.

**Pass when** · Scrolling in either direction, resizing or choosing a year produces the matching year, copy, photo and progress. Visitors can leave the section without completing an animation.

### 05 · Live Experience — peak

- Reveal muted performance footage inside oversized LIVE lettering. Expand the mask into a full-viewport performance shot as the visitor scrolls. Use a poster while loading and on data-saving devices. Pause decorative video offscreen and provide a motion toggle.
- Open the showreel from an explicit button in a focus-managed overlay with play, seek, sound, captions where relevant, fullscreen where supported and Close. Provide a short text description of the performance.
- Pause the music before starting the reel. On close, restore its playhead and offer Resume. Never restart audible media automatically. Handle blocked playback and failed video with a poster and retry.

**Pass when** · No two audible sources compete. Escape, the close button and mobile back return visitors to the trigger and previous scroll position.

### 06 · Visual Archive — afterimages

- Arrange varying image ratios and short clips along an asymmetric horizontal strip. Show index, title, location, year and media type. Provide drag, swipe, previous/next controls and keyboard navigation. Keep vertical page scrolling available.
- Apply restrained velocity-based displacement to visible photos, settling at rest. Reveal captions on hover and focus, keeping essential labels visible on touch. Distinguish dragging from selecting a thumbnail.
- Expand the selected item into a fullscreen viewer with contained media, captions, counter, previous/next, swipe and Close. Share reel playback rules and overlay behavior. Load full-resolution assets on demand.

**Pass when** · Selecting and closing an item preserves the strip position and focus. A broken item can be skipped. A native scroll-snap strip works without WebGL.

### 07 · Shows & Recognition — proof

- Present upcoming dates as editorial rows with local date, city, venue, status and official ticket link. Sort by event time and use the venue's timezone. Move ended shows into a collapsible previous-performances list. Display sold-out, postponed and cancelled states explicitly.
- Preview the poster alongside the list on hover or focus. On touch, use a separate poster button. Keep ticket navigation independent. Show a booking invitation when no upcoming dates exist.
- Add an approved client-logo marquee with pause controls and a small selection of attributed testimonials. Collapse unavailable blocks. Demo credentials, dates and quotes must be clearly marked and excluded from public launch.

**Pass when** · A show crossing midnight is classified correctly, unavailable tickets have no misleading action and posters never cover links.

### 08 · Booking & Footer — the invitation

- End with oversized kinetic “LET'S PLAY” lettering, a gently magnetic enquiry button for fine pointers, management contact details, WhatsApp, approved social profiles, downloadable press kit and Back to top. Keep the clickable area stationary.
- Collect name, email, event type, city/country, event date or “Date flexible” and a short message. Allow optional venue and budget with currency. Use persistent labels, autofill, clear required indicators, privacy information and inline errors linked to fields.
- Validate on client and server. Trim input, cap lengths, reject malformed or past fixed dates, use a honeypot and durable rate limiting, and guard against duplicate submissions. Route enquiries to a fixed management address using a verified sender and validated reply-to.
- Preserve entered data on failure. Show pending, accepted, invalid, rate-limited and unavailable states. Confirm submission only after provider acceptance. Offer a direct email fallback. Do not log message bodies or expose secrets.
- Open WhatsApp with a short generic enquiry addressed to the configured international number. Never transfer form contents automatically. Include PDF format and size on the press-kit link. Hide missing links and downloads.

**Pass when** · A valid enquiry reaches a test inbox once. Failed requests allow retry without retyping. Missing email configuration produces an honest unavailable state. Every published contact route has been checked.

## 4. Global interaction contracts

| System | Behavior |
| --- | --- |
| Navigation | Fixed artist mark, chapter indicator, Menu and Book Now. Switch foreground color by section. Fullscreen menu links to #home, #artist, #sound, #journey, #live, #archive, #shows and #booking. Support history, direct loads and scroll restoration. |
| Progress | Waveform ticks track actual document progress. Distinguish page position from track playback through placement and labels. Recalculate after layout changes. |
| Mini player | One persistent transport appears after leaving the hero or choosing audio elsewhere. Collapse to artwork, title and Play/Pause on phones. Expand for seek and track controls. Reserve space so it never blocks form fields or footer links. |
| Cursor | Fine pointers get a small contextual ring for Play, Drag, View and Close. Preserve native text and form cursors. Disable on touch, forced colors and reduced motion. |
| Scrolling | Use native scroll as the baseline. Add Lenis on capable desktops if it improves the feel. Synchronize it with ScrollTrigger using one clock. Preserve anchor navigation, keyboard movement and nested scrolling. |
| Overlays | One open layer at a time. Lock background scroll, make the background inert, contain focus, support Escape and restore focus and position on exit. Avoid adding history entries for each gallery item. |
| Motion and sound | Separate sound and motion preferences. Respect system reduced motion and a visible motion control. No audible autoplay on load, reload, scrolling, hover or tab focus. |

## 5. Technical design

Use Next.js App Router, React, strict TypeScript and Tailwind CSS. Select compatible stable versions at initialization and commit the lockfile. Render editorial content and metadata on the server. Keep client components close to interactive controls.

| Proposed location | Responsibility |
| --- | --- |
| app/layout.tsx and app/page.tsx | Fonts, metadata, shared providers and ordered chapter composition. Keep animation and media logic out of the page. |
| app/api/booking/route.ts | Validate requests, apply abuse controls, send mail and return predictable responses. |
| components/chapters | One module per chapter with its own layout and local interactions. |
| components/ui and components/navigation | Accessible buttons, dialog, progress, chapter links, cursor and player controls. |
| motion and hooks | Scoped GSAP timelines, ScrollTrigger, media queries, motion preferences, resize handling and cleanup. |
| scenes and shaders | Lazy-loaded React Three Fiber scenes, vinyl materials, displacement shaders, texture management and static fallbacks. |
| audio and state | One long-lived HTML audio element, Web Audio graph, transport actions, media coordination and small Zustand stores. |
| content and lib | Typed editable content, publication flags, shared validation, event formatting and server-only integrations. |
| public/media and public/press | Optimized photography, local audio, peaks, artwork, posters, video renditions, captions and approved PDF. |
| tests | Unit tests for state and validation, browser journeys, accessibility checks and visual regression captures. |

**Library choices** · Use GSAP with @gsap/react and ScrollTrigger for coordinated reveals. Use CSS for ordinary transitions. Add SplitText selectively for display headings and Flip only where element continuity requires it. Use Three.js, React Three Fiber and selected Drei helpers for lighting and materials. Use Embla for the draggable archive, Lucide for controls, React Hook Form with Zod for booking and Resend for delivery. Prefer a small canvas waveform backed by static peaks. Additional plugins and postprocessing require a measured benefit.

**Rendering lifecycle** · Render the hero image in HTML first. Upgrade to effects after the first paint. Reuse a single WebGL renderer across visible scenes where practical. Load textures near the viewport, limit device pixel ratio to 1.5 initially and reduce quality under sustained frame drops. Stop offscreen loops, release textures and materials, and handle context loss. Clean up animation scopes, observers, listeners and timers on unmount. Avoid per-frame React state updates.

**Audio lifecycle** · Initialize or resume the audio context only from a user gesture. Connect the shared source once. Use same-origin media with byte-range support. Derive UI state from media events, including loading, playing, paused, ended and error. Ignore stale requests when tracks change rapidly. End the final track in a stopped state. Preserve user playback across chapters and keep the audio engine independent of scene mounts.

## 6. Content and asset plan

All counts are starting targets for the demo. Support missing optional sections and variable list lengths. Keep artist copy, media references and presentation logic separate.

| Editable collection | Initial material and fields |
| --- | --- |
| Artist and site | Stage name, mark, location, tagline, short and long bio, genre excerpts, verified stats, management email, international WhatsApp number, socials, site URL and sharing image |
| Photography | Layered hero portrait with phone crop, two editorial portraits, milestone photography and 8–12 archive items. Record alt text, dimensions, focal points, credit and rights for each. |
| Tracks | Three cleared masters with stable ID, title, artist, cover, audio file, duration, waveform peaks, excerpt boundaries and featured flag |
| Journey | Four to six dated entries with year, title, narrative, location and image reference |
| Live and archive | Short silent loop, 30–90 second showreel, short gallery clips, responsive posters, captions, descriptions and credits |
| Shows and recognition | Start and end timestamps, timezone, venue, city, country, status, poster, ticket URL, previous appearances, approved logos and attributed quotes |
| Press | Downloadable approved PDF containing biography, publicity images or links, credits, highlights and booking contacts |

Use original or appropriately licensed demo media stored locally. Maintain an asset register with source, creator, license, attribution, permitted use and approval status. Confirm music, footage, likeness and logo permissions before release. Keep demo pages out of search indexes. Replace or remove unapproved material before switching to public mode.

## 7. Quality targets

- **Responsive** · Test widths of 320, 390, 768, 1024, 1366, 1440, 1920 and 2560 pixels, portrait and landscape, mobile browser bars and a visible software keyboard. Constrain text measure on ultrawide displays. No accidental horizontal page scroll.
- **Accessibility** · Target WCAG 2.2 AA. Use landmarks, one H1, ordered headings, skip link, visible focus, minimum 44-pixel touch targets for primary controls, readable contrast, descriptive alternatives and captions. Support keyboard-only use, 200% zoom and screen reader announcements for meaningful changes. Do not announce every playback tick.
- **Reduced motion** · Remove smooth-scroll interpolation, pinned sequences, displacement, continuous rotation, autoplaying decorative footage and magnetic movement. Keep content, seeking, manual video playback and navigation intact.
- **Performance** · Target 60 FPS on capable devices. Aim for production field p75 LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. Use throttled lab tests before launch and distinguish them from real-user results. Budget the initial mobile transfer at 1.5 MB compressed or less, excluding user-requested media. Defer 3D bundles, audio masters and video. Reserve media dimensions and subset local fonts.
- **Resilience** · Test slow connections, missing media, blocked audio, WebGL loss, unavailable email delivery and disabled JavaScript. Keep core editorial content, chapter anchors and direct email available without scripts.
- **Discovery** · Provide title, description, canonical URL, social previews, icons, robots rules, sitemap and accurate structured data for the artist and confirmed public events. Exclude sample claims and expired event offers.
- **Privacy** · Serve over HTTPS. Keep credentials server-side, restrict request sizes, validate destinations, document enquiry handling and avoid collecting unnecessary personal information. No advertising or analytics integrations by default.

## 8. Setup and deployment plan

Deploy to a Next.js-compatible host with a server runtime for booking. Keep content in version control. The implementation will include an example environment file with blank secrets and a README covering Node and package manager versions, installation, local development, quality checks, production build, deployment, media replacement and troubleshooting.

| Proposed environment variable | Purpose |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | Canonical public origin for metadata and sharing |
| RESEND_API_KEY | Server-only email delivery credential |
| BOOKING_FROM_EMAIL | Verified sender for booking notifications |
| BOOKING_TO_EMAIL | Private destination inbox |
| UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN | Server-only shared rate-limit and duplicate-request storage for serverless deployment |

Keep public contact details in artist content. Local previews must render without credentials. Disable live submissions when delivery or required abuse protection is unavailable. Document provider setup, sender verification, test delivery, secret rotation and the outstanding artist approvals in README.md.

## 9. Build sequence and release checks

1. **Foundation** — Initialize the stack, typed content, design tokens, font and media pipeline, semantic chapter shell, fallback layouts and test harness. Establish the initial transfer and frame-time baseline.
2. **Intro and Hero** — Build the real loading gate, responsive portrait, typography, navigation, shared audio engine, mini player and booking anchor. Check first paint, skip and sound consent.
3. **Artist and Sound** — Add biography, previews, track transport, waveform and vinyl. Verify actual analyser response and low-power behavior.
4. **Journey and Live** — Connect scroll milestones, video masking and the accessible reel. Test backward scrolling, media interruption and history.
5. **Archive and Shows** — Add drag, fullscreen previews, show filtering, poster interactions and recognition content. Test touch intent and event boundaries.
6. **Booking and Footer** — Complete delivery, abuse protection, contact links and press download. Verify success and failure states against a controlled inbox.
7. **Integration and release** — Refine chapter transitions, validate content rights, profile runtime behavior, finish metadata and README, run the complete test matrix and fix regressions.

### Definition of done

- [ ] All nine chapters are implemented and linked. Direct links, reload, menu, Back and restored scroll position work.
- [ ] A listener can play, seek, switch tracks, browse all chapters and return from a video without competing audio.
- [ ] A promoter can reach booking immediately, review the reel, access the press kit and submit an enquiry with accessible feedback.
- [ ] Unit tests cover audio transitions, excerpt restoration, event timezones, form validation and duplicate submissions.
- [ ] Browser tests cover first visit, skip, deep links, playback, overlays, gallery gestures, ticket states and booking failures. Check Chromium, Firefox and WebKit, plus real iOS Safari and Android Chrome where available.
- [ ] Review screenshots across the target widths. Manually check keyboard focus, screen reader output, contrast, zoom, reduced motion and touch controls.
- [ ] Profile a production build for layout shifts, network use, dropped frames and memory growth after repeated navigation. Record measured results and any device coverage gaps.
- [ ] Lint, strict type checking, automated tests and production build pass. No unresolved runtime errors, broken public links or exposed secrets.
- [ ] README and environment example are complete. Demo mode and missing assets are clearly documented.
- [ ] Before public launch, verify artist identity, rights, credits, dates, tickets, contact routes, delivery credentials, privacy copy and indexing settings. A working demo can be reviewed while these inputs are pending.
