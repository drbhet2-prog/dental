# Smart Dental Clinic — design system

Bilingual (Arabic-first, RTL) marketing home + booking app in Riyadh. The home page is one
continuous scroll; inner pages (book, my appointments, login, admin) share the same tokens, calmer.

## Anti-brief (what we refuse)
- Teal/blue medical gradients and "clinical white"
- Tooth icons inside rounded cards, icon grids, 3-up feature cards
- Smiling stock families, gloved hands holding mirrors
- "AI-powered" sparkle badges as the hero
- Centered hero + two buttons over a photo
- Google Maps iframe, star-rating card rows

## Reference world
A contemporary Riyadh perfume / design house: sand paper, ink, gallery labels, oversized
editorial Arabic type, still-life objects on seamless coloured paper.

## Palette
| Token | Hex | Use |
|---|---|---|
| ink | #15130f | text, dark sections, footer |
| ivory | #fbf7ef | light text on ink |
| cream (sand) | #f2ebdf | default page |
| c1 sage | #cfe3d2 | services, process step |
| c2 desert rose | #f4c7b3 | transformation, process step |
| c3 lavender | #d8cff2 | people, principles |
| c4 butter | #f6e7a1 | AI spotlight, CTA |
| accent lime | #d7ff3a | ONE thing per screen: CTA, motif highlight, focus ring |
All section colours carry ink text only (AA ≥ 7:1).

## Type
- Display: **Readex Pro** (variable 160–700, Arabic + Latin) — weight morphs in the principles.
- Body: **IBM Plex Sans Arabic** (Arabic + Latin).
- Scale: mega clamp(4.5rem,17vw,19rem) · huge · big · large; caps labels 12px tracked.
- Arabic never split by letter (glyph joining) — SplitText uses `mode="words"` in Arabic.

## Motif — the smile
Two dots + one curve (a smile / crescent). It is the logo, the intro loader, the hero underline,
the section divider that frowns → flattens → smiles with scroll, the map pin and the CTA floaters.

## Moment map
| # | Moment | Section | Technique |
|---|---|---|---|
| 1 | Smile draws → name → hero lines → nav | Intro/Hero | staggered timeline |
| 2 | Glossy pearl tilts to cursor, travels into manifesto | Hero → Manifesto | springs + scroll transform |
| 3 | Rotated double marquee, velocity reactive | Marquee | useVelocity loop |
| 4 | Words light up as you read + counters | Manifesto | scroll-lit words |
| 5 | Service rows expand, photo follows cursor, page recolours | Services | hover list + BackgroundController |
| 6 | Small window grows full-bleed → before/after slider | Transformation | clip-path scroll expand |
| 7 | راحة → وضوح → دقة → عناية giant words, weight morph | Principles | sticky sequence |
| 8 | Chat bubbles orbit the phone with parallax; opens real AI chat | AI spotlight | parallax transforms |
| 9 | Editorial portraits, names behind photos | People | mask reveal + hover zoom |
| 10 | Visit journey scrolls sideways with drifting numbers | Process | GSAP pin + scrub |
| 11 | Smile divider morphs with scroll | Throughout | SVG path morph |
| 12 | Smiles repel from the cursor behind the CTA | Big CTA | pointer springs |
| 13 | Magnetic buttons + label cursor | Global | MagneticButton + Cursor |
