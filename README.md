# Family Tree

A private home for a family's memories. Front end only for now.

The landing page is `src/app/page.tsx`, its sections are in `src/features/landing` and its photographs in
`public/photos`. `/about`, `/signup`, `/login`, `/forgot-password`, `/reset-password`, `/invite` and `/onboarding`
are built too. The Privacy policy (`/privacy`) and the Terms (`/terms`) are built as reading pages, for visitors
and members alike; their words go in `src/content/legal` when the client sends them (a table of contents, numbered sections
with their own addresses, and Print appear with the text). Until then they show a draft notice.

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
the chosen tree will be built into the app.
The Memory vault (`/vault`, in `src/features/vault`) shows everything the member added, in five views: All, Private,
Drafts, Waiting to be revealed and Shared with family (`/vault?show=private`, `drafts`, `waiting`, `shared`). It
filters by kind, person and year. Each memory can be edited, given to other people, kept back from
its reveal or deleted. The sample drafts are in `drafts` in `src/data/mock-family.ts`, and the sample video is in
`public/videos`. What is changed in the vault is kept in the browser tab only.
Family members (`/members`, in `src/features/members`) shows everyone in the family with their place in it and whether
they are a Member, a Profile or In loving memory, the invitations waiting for an answer in the Invited tab (Resend,
Cancel), and the Invite
and Add profile dialogs. The Founder also removes people, and changes the family's name and cover in Account settings (`/settings`). Who is the Founder, who
has an account and who may invite are set in `src/data/mock-members.ts`. Changes are kept in the browser tab only.

A person's profile (`/members/[id]`, in `src/features/profile`) shows their photo, dates and place in the family, their
story and interests, their closest family and the memories they are in, year by year. It comes in three kinds: your own
(`/profile` leads there; Edit profile opens My profile in `/settings`), one the family keeps for someone without an
account (Edit profile, and Invite to take over this profile from 16), and one kept In loving memory, which asks the
family to add memories.

Account settings (`/settings`, in `src/features/settings`) shows one part at a time, each with its own address:
My profile (`#my-profile`), Email and password, Notifications, Trusted contacts (`#trusted-contacts`, which Reveal
After Passing in the memory editor reads) and, for the Founder, Your family. Below them are the Privacy policy and
Terms, and Delete my account. Log out, in the profile menu, leads back to the landing page. Every Save waits a moment like a real one, and fails
with a message when the device is offline. Changes are kept in the browser tab; a new password only until the page is
reloaded. The bell (in the side bar, or at the top on a phone) opens the latest five notifications, with Mark all as read and View
all, which leads to `/notifications` (in `src/features/notifications`): everything, by Today, This week and Earlier.
Each one is a sentence about the family and leads to the memory, the profile or the letter it is about. The sample is in
`src/data/mock-notifications.ts`, with every kind, including a report about your account in Reveal After Passing, which
asks "I'm still here". What is read is kept in the browser tab; `/notifications?empty=1` shows the empty page.

The admin area (`/admin`, in `src/app/admin` and `src/features/admin`) is for the Family Tree team, with its own
layout: the family app's side bar, which folds to icons the same way. Log in with the admin demo account in
`src/config/demo-account.ts` (or "Admin demo" on `/login`). It has the Dashboard (four key numbers, memories added
each month, members over the year, who can see the memories, storage by family, and what needs attention), Users
(search, status and family filters, sortable columns; edit, password reset, make Founder, take out of the family,
suspend and delete, from the person's page or the three dots on their row; a person's page also counts their
comments, hearts and storage, and shows who can see their memories, their trusted contacts, requests about them,
their account and what the team did with them), Families (search and status
filters; edit name and cover, change Founder, lock and delete, from the family's page or its row; each
person in it has the same three dots), Requests (Reveal After Passing and
reports, each with its own page where it is answered; support questions come by email), Activity (everything the team did, filtered by what and who), Settings
(waiting days, storage, the same for every family, longest video, and the team) and My profile (photo, name, email and password,
from the face at the bottom of the side bar). A click anywhere on a row opens its page, and a family has one
Founder at a time. Users, Families and Activity show 10 at a time, with pages below once there are more. The charts are in
`src/features/admin/charts.tsx`. A Reveal After Passing request can be confirmed only after the waiting days (14 to
start with), and only through a second step. The admin area counts memories
but never shows what private ones hold. The sample is in `src/data/mock-admin.ts`; decisions are kept in the browser
tab. Clara's request follows her "I'm still here" in Notifications.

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

When something goes wrong, the pages say so warmly (`src/components/site`): an address that doesn't exist shows
"We couldn't find this page" (try `/nowhere`, or `/memories/does-not-exist` inside the app), a memory that isn't
shared with you shows "This isn't shared with you" (`/memories/thomas-notes`), and an error shows "Something went
wrong" with Try again. Members, the Family tree and Letters for you show their empty page with `?empty=1`, like Home,
the Timeline and Notifications; a memory with no comments, such as `/memories/first-snow`, invites the first one.
While the device is offline a line at the top says so. A profile photo or family cover with "fail" in its file name
fails to upload the first time, with Try again. While a page is on its way, it shows its own shape in soft blocks.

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
