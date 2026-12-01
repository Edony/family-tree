# Family Tree · design concepts

Four visual prototype concepts for "Family Tree", a private web platform where a family keeps
photos, videos and stories for future generations.

**This phase is UI only.** There is no Supabase, no auth, no Postmark, no API routes and no form
logic. All content comes from local mock files.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. The root page lists the four concepts.

If a new concept or theme file ever shows up unstyled in `npm run dev`, stop the server, delete the
`.next/dev` folder and start it again. The dev cache can miss a newly added CSS import.

## The concepts

| | Name | Direction | Navigation |
|---|---|---|---|
| A | The Album | Printed family album: warm paper, serif type, photographs mounted like prints | Centred masthead |
| B | The Living Room | Modern and light: rounded cards, friendly sans serif, one calm green | Sidebar on desktop, tab bar on the phone |
| C | The Gallery | Photo first: edge to edge pictures on a warm dark background | Floating dock at the bottom |
| D | The Heirloom | Heritage and home: deep forest green, warm cream, soft earth tones, a thread of gold, photographs in arches | Forest green bar across the top |

Concept D was added after the client described the feel they want: warm, emotional, trustworthy,
clean, modern and timeless, with forest greens, cream, earthy tones and subtle gold. Concepts A to C
are unchanged, so the four can still be compared.

### Concept E · The Thread

A new direction that does not build on A to D. Forest green, warm cream, soft earth tones and a
thread of gold. The parts of the landing page fade into each other instead of sitting in bands.

- **Landing** (`/concepts/e`): a timeline wheel on forest green (the memory in the middle opens up
  large, with the words of whoever was there underneath), the family album (photos flying between
  two piles), a roll of film ending in an old camera, a short timeline on a gold thread, Grandma's
  handwritten apple cake recipe on old paper, and the invitation. Every button leads inside.
- **Inside** (`/concepts/e/home`, `/timeline`, `/tree`): three tabs (a bar at the bottom on the
  phone). Home has the timeline wheel, a sealed letter from Dad, "On this day" and the latest
  memories. Timeline groups every memory by decade, with a filter by person. Family tree is a drawn
  tree with everyone in oval portrait frames; tap a person to see their photographs.

**The camera video:** put an `.mp4` at `public/videos/family-home-video.mp4` (or change
`filmRoll.video` in `src/app/concepts/e/_components/content.ts`). Until then the camera shows the
photographs from the film. All copy for concept E lives in that same `content.ts`.

### Concept F · The Old House

A new direction in old-time browns with off-white linen, built on real photographs of a real old
house (Unsplash License; credits in `src/app/concepts/f/_components/content.ts`).

**Landing** (`/concepts/f`):

- **The hallway:** a real wall of old frames, with the family's own photographs hanging in them.
  Each one opens its story.
- **The guestbook:** a real book open on the hall table. The family's entries write themselves onto
  its pages when it comes into view.
- **The chest:** the real chest in the attic, in the sun, with dust turning slowly in the light.
  Beside it lie three old prints from inside; pick one up to read what is written about it.
- **The key:** the old house key laid on linen, with the invitation, and a linen footer.

Positions are in % of each photo, so the family's pictures stay inside the real frames at any screen
size. Every button leads inside.

**Inside** (`/concepts/f/home`, `/timeline`, `/tree`): a linen header ruled off with a fine double
line, like the top of a printed page, with the rooms in words only (the room you are in in italic,
with a small brass point under it; at the bottom on the phone). The rooms are on off-white linen. Home has who is in the house, "On this
day" as a mounted print, a letter from Dad that opens with the old key, this week's question and
what is new in the house. Timeline is the family ledger: every memory in one ruled book, decade by
decade, with the year in the red margin; pick a face to see only theirs, and open any entry in
place. Family tree is a "Family Record" page like the one at the front of an old family book; pick
anyone to read about them and the memories they are in.

Concepts A to D each show the same five pages:

| Page | Route (replace `a` with `b`, `c` or `d`) |
|---|---|
| Landing | `/concepts/a` |
| Home | `/concepts/a/home` |
| Timeline | `/concepts/a/timeline` |
| Memory | `/concepts/a/memory` (and `/concepts/a/memory/<memory-id>` for any other memory) |
| Family tree | `/concepts/a/tree` |

"Start your family space" and "Log in" both lead straight to Home. The wordmark leads back to the
landing page. The dark bar at the top is a review tool, not part of any design: it switches concept
while staying on the same page.

## Where things live

```
src/
  config/
    brand.ts        Platform name and text wordmark (working name, one place to change it)
    concepts.ts     The concepts, the five page types and the URL helpers
  data/
    family.ts       Mock data: 8 people, 16 memories, privacy levels, home page content
    landing.ts      Landing page copy, shared by all concepts
    photos.ts       Every placeholder photo, with alt text, credit and licence
  lib/              Small helpers (dates, grouping by decade and year, timeline state)
  components/       Shared, unstyled plumbing: Photo, HeartButton, PrivacyIcon, ConceptSwitcher
  app/
    page.tsx        Overview of the concepts
    concepts/
      a/ b/ c/ d/   One folder per concept
        theme.css         Theme tokens (CSS variables), scoped to .concept-a / -b / -c / -d
        layout.tsx        Fonts and the scope class
        _components/      The concept's own components
        page.tsx          Landing
        home/ timeline/ memory/ tree/
public/photos/      The placeholder photo files
```

Styles cannot leak between concepts: every token is namespaced (`--a-paper`, `--b-accent`,
`--c-bg`, `--d-forest`) and defined only inside the concept's scope class, and no concept imports another
concept's components.

## Changing content

- **Name or wordmark:** `src/config/brand.ts`
- **Family, memories, stories:** `src/data/family.ts`
- **Landing page text:** `src/data/landing.ts`
- **Photos:** replace the file in `public/photos/`, or point `src` in `src/data/photos.ts` at a new
  file. `focus` is an optional CSS `object-position` that keeps faces in view when a photo is cropped.

## About the placeholder photos

The photos come from Wikimedia Commons under open licences (public domain, CC0, CC BY, CC BY-SA),
and five from Unsplash under the Unsplash License.
Credit, licence and source page are recorded next to each photo in `src/data/photos.ts`. They show
real people who have nothing to do with this product, so they are for internal design review only
and must be replaced with the client's own or properly licensed photography before anything is
shown publicly.

## Not built yet (on purpose)

Sign up, login, invitations, uploading, saving comments or hearts, real privacy rules. Buttons such
as "Add a memory", "Tell this story" and "Invite a family member" are there to show where they
belong and do nothing. The heart on a memory page toggles in the browser only.
