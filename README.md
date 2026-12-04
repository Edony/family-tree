# Family Tree

A private home for a family's memories. Front end only for now.

The landing page is `src/app/page.tsx`, its sections are in `src/features/landing` and its photographs in
`public/photos`. `/about`, `/signup`, `/login`, `/forgot-password`, `/reset-password`, `/invite` and `/onboarding`
are built too. `/privacy` and `/terms` are stand-ins for now.

To log in, use the demo account in `src/config/demo-account.ts`. It is Clara Bennett, the member the sample
family is seen by, and it only works on this front end.

The pages of a signed-in member live in `src/app/(app)` and share one shell (`src/features/app-shell`): a side bar
on a computer, and a top bar with a bottom bar on a phone or tablet. Its places are listed once, in `places.ts`.
Home (`/dashboard`, in `src/features/dashboard`) is built in the shape of the concept's dashboard:
`/dashboard?empty=1` shows it as a brand new family sees it. The greeting, "On this day" and "Coming up" follow the
visitor's own clock, so "On this day" shows only on days with a memory, such as 4 December. The letters left for
Clara and the daily questions are in `src/data/mock-activity.ts`.
The Timeline (`/timeline`, in `src/features/timeline`) is built in the shape of the concept's timeline: memories sit in
the year they happened, with four kinds of date (day, month, year, "Around 1975"). `/timeline?person=lucy` shows one
person's years and `/timeline?empty=1` a family with no memories yet.
Add memory (`/memories/new`) and Edit memory (`/memories/[id]/edit`) are one page, in `src/features/memory-editor`:
photos (order and cover), one video, title, story, the date as far as it is known, place, people, and the four levels
of who can see it (Only me, The family, Opens on a date, After I'm gone). The video limit is in
`src/config/memory.ts`. Nothing is kept yet: a photo with "fail" in its file name stops halfway the first time it
uploads, and a title with "fail" in it shows what happens when a save does not go through.
The Memory page (`/memories/[id]`, in `src/features/memory`) shows a photo, video or text-only memory in full, with
hearts, the family's comments, and the memories just before and after it on the timeline. Edit, Change who sees it
and Delete show only to the member who added it. The hearts and comments the family already gave are in
`src/data/mock-activity.ts`; new ones are kept in the browser tab.
The opening screen of a memory left for a member (`/reveal/[id]`, in `src/features/reveal`) stands outside the
shell, with nothing else on the screen. `/reveal/for-clara` is a letter kept for a day, and opens like an envelope;
`/reveal/maman-for-clara` is a letter given after its author's passing, and is quieter. Each shows the first time
only: which ones were opened is kept in the browser, so clear the site's storage to see them again. The email
about one links to `/login?next=/reveal/for-clara`.
Letters for you (`/letters`, in `src/features/letters`) keeps every letter left for the member in one place: the
ones waiting to be opened, the ones still to come (only when the writer chose to tell), and the ones already opened.
It is in the side bar with a count, and on a phone in the menu under the member's photo. While a letter waits, Home
shows one line about it. Letters do not appear on the timeline.
The Family tree (`/tree`) shows the concept's three trees, 1 Generations, 2 Portraits and 3 Growing tree, so the
client can choose one. For now it frames `public/concepts-g/tree-embed.html`, the concept page without its own menu;
the chosen tree will be built into the app. `/members`, `/members/[id]`, `/vault`, `/profile`, `/settings` and
`/notifications` are stand-ins inside the shell for now.

No back end yet: `src/features/account/account-service.ts` only waits a moment. An email starting with `error@`
always fails, to show the error state, and logging in with an email starting with `wrong@` shows the message for a
wrong password. The page the reset email links to opens with any token, such as `/reset-password?token=demo`.
With no token, or `?token=expired`, it shows the expired link; `?token=error` fails on saving.

The invitation page works the same way, with made-up invitations in
`src/features/invitation/invitation-service.ts`: `/invite?token=demo` (with a note and a profile already waiting),
`simple`, `error`, `expired`, `used` and `other-account`. Joining leads to `/onboarding?invited=1`, which tells
onboarding to leave out the step for making a family.

Onboarding asks each step on one screen, beside the card it makes (`together.tsx`).
Onboarding (`src/features/onboarding`) keeps everything in the open tab: chosen photos stay on the device and are
gone after a reload. At the end, inviting an email that starts with `error@` fails, to show the error state.

The approved design (landing, dashboard, timeline, tree) is plain HTML in `public/concepts-g`.

```bash
npm install
npm run dev
```

## The design system

`/design-system` shows every token and component on one page.

| What | Where |
| --- | --- |
| Colours, type, space, radius, shadow | `src/app/globals.css` |
| Components | `src/components/ui` |
| Platform name and logo | `src/config/platform.ts` |
| Sample family and memories | `src/data/mock-family.ts`, photographs in `public/sample` |

New pages are built in `src/app` from these. The HTML pages in `public/concepts-g` stay as the approved
design until each one has been rebuilt.

The earlier concepts (A to F, Heartwood, Keepsake, Quiet Archive) are in the git history up to commit `31f81e9`.

## The family tree

`tree.html` draws the same family in three ways (buttons 1, 2, 3). Nothing is placed by hand: every
position is worked out from the people and couples in `tree-data.js`, so the trees keep working as
the family grows. "Add a relative" adds people in the browser only.
