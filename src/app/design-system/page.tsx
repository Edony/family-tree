import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BookOpen, Image as ImageIcon, Lock, Mail, Plus, Search } from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  Checkbox,
  DateInput,
  IconButton,
  Loading,
  MediaCard,
  MemoryCardSkeleton,
  Select,
  SkeletonText,
  Tabs,
  TextArea,
  PasswordInput,
  TextInput,
} from "@/components/ui";
import { platform } from "@/config/platform";
import { family, fullName, getPerson } from "@/data/mock-family";
import type { MemoryKind } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate, yearOf } from "@/lib/dates";
import { FormDemo, LoadingButtonDemo, ModalDemo, ToastDemo } from "./demos";

export const metadata: Metadata = { title: "Design system" };

const sections = [
  ["colours", "Colours"],
  ["type", "Type"],
  ["shape", "Shape"],
  ["buttons", "Buttons"],
  ["forms", "Forms"],
  ["cards", "Cards"],
  ["people", "People"],
  ["badges", "Badges"],
  ["tabs", "Tabs"],
  ["modal", "Modal"],
  ["toast", "Toast"],
  ["loading", "Loading"],
  ["name", "Name"],
  ["sample", "Sample family"],
] as const;

const colours: Array<{ name: string; token: string; swatch: string; words: string }> = [
  { name: "Forest", token: "forest", swatch: "bg-forest", words: "text-on-forest" },
  { name: "Deep forest", token: "forest-deep", swatch: "bg-forest-deep", words: "text-on-forest" },
  { name: "Paper", token: "paper", swatch: "bg-paper", words: "text-ink" },
  { name: "Ivory", token: "ivory", swatch: "bg-ivory", words: "text-ink" },
  { name: "Linen", token: "linen", swatch: "bg-linen", words: "text-ink" },
  { name: "Sage", token: "sage", swatch: "bg-sage", words: "text-forest-deep" },
  { name: "Light sage", token: "sage-light", swatch: "bg-sage-light", words: "text-ink" },
  { name: "Gold", token: "gold", swatch: "bg-gold", words: "text-forest-deep" },
  { name: "Bright gold", token: "gold-bright", swatch: "bg-gold-bright", words: "text-forest-deep" },
  { name: "Soft gold", token: "gold-soft", swatch: "bg-gold-soft", words: "text-ink" },
  { name: "Walnut", token: "walnut", swatch: "bg-walnut", words: "text-paper" },
  { name: "Ink", token: "ink", swatch: "bg-ink", words: "text-paper" },
  { name: "Soft ink", token: "ink-soft", swatch: "bg-ink-soft", words: "text-paper" },
  { name: "Line", token: "line", swatch: "bg-line", words: "text-ink" },
  { name: "Strong line", token: "line-strong", swatch: "bg-paper border-4 border-line-strong", words: "text-ink" },
  { name: "Danger", token: "danger", swatch: "bg-danger", words: "text-paper" },
  { name: "Success", token: "success", swatch: "bg-success", words: "text-paper" },
];

const kinds: Record<MemoryKind, { label: string; icon: typeof Mail }> = {
  photo: { label: "Photo", icon: ImageIcon },
  story: { label: "Story", icon: BookOpen },
  letter: { label: "Letter", icon: Mail },
};

export default function DesignSystemPage() {
  const eldestMemory = family.memories[0];
  const latestMemory = family.memories[family.memories.length - 1];

  return (
    <>
      <header className="bg-forest text-on-forest">
        <div className="page-wrap grid gap-10 py-8 sm:gap-14 sm:py-10">
          <Wordmark tone="dark" />
          <div className="grid gap-5 pb-4 sm:pb-8">
            <h1 className="text-4xl font-light">
              The Heartwood <em className="text-sage">design system</em>
            </h1>
            <p className="max-w-read text-lg text-on-forest-soft">
              The colours, type and parts every page is built from.
            </p>
          </div>
        </div>
      </header>

      <nav aria-label="On this page" className="sticky top-0 z-10 border-b border-line bg-ivory">
        <ul className="page-wrap flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {sections.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="flex min-h-14 items-center px-3 whitespace-nowrap text-ink-soft hover:text-forest focus-visible:-outline-offset-3"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main className="page-wrap pb-24">
        <Section
          id="colours"
          title="Colours"
          intro="Gold is for lines, icons and fills. Gold words are written in walnut, so they can be read."
        >
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {colours.map((colour) => (
              <li
                key={colour.token}
                className={cn(
                  "flex min-h-32 flex-col justify-end rounded-lg p-4",
                  colour.token !== "line-strong" && "border border-line",
                  colour.swatch,
                  colour.words,
                )}
              >
                <span className="font-medium">{colour.name}</span>
                <span className="text-sm">{colour.token}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="type" title="Type" intro="Reading text is 18px. Nothing is smaller than 16px.">
          <dl className="grid gap-6">
            <TypeRow name="text-5xl">
              <span className="font-display text-5xl font-light text-forest">The Bennetts</span>
            </TypeRow>
            <TypeRow name="text-4xl">
              <span className="font-display text-4xl font-light">
                The people <em>you come from</em>
              </span>
            </TypeRow>
            <TypeRow name="text-3xl">
              <span className="font-display text-3xl">Eighty years, year by year</span>
            </TypeRow>
            <TypeRow name="text-2xl">
              <span className="font-display text-2xl">A letter for her eighteenth</span>
            </TypeRow>
            <TypeRow name="text-xl">
              <span className="font-display text-xl">The orange armchair</span>
            </TypeRow>
            <TypeRow name="text-lg">
              <span className="text-lg">Larger reading text, for the first lines of a story.</span>
            </TypeRow>
            <TypeRow name="text-base">
              <span>There was one television in our street. Fourteen of us sat on the Hendersons’ floor.</span>
            </TypeRow>
            <TypeRow name="text-sm">
              <span className="text-sm text-ink-soft">Canterbury, 21 July 1969</span>
            </TypeRow>
            <TypeRow name="font-hand">
              <span className="font-hand text-2xl text-walnut">With love, Grandpa Thomas</span>
            </TypeRow>
          </dl>
        </Section>

        <Section id="shape" title="Shape" intro="Soft corners and low, warm shadows, like prints on a table.">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            <Sample name="radius sm">
              <span className="block h-24 rounded-sm bg-sage-light" />
            </Sample>
            <Sample name="radius md">
              <span className="block h-24 rounded-md bg-sage-light" />
            </Sample>
            <Sample name="radius lg">
              <span className="block h-24 rounded-lg bg-sage-light" />
            </Sample>
            <Sample name="radius xl">
              <span className="block h-24 rounded-xl bg-sage-light" />
            </Sample>
            <Sample name="radius full">
              <span className="block h-24 rounded-full bg-sage-light" />
            </Sample>
            <Sample name="portrait">
              <span className="mx-auto block h-24 w-20 rounded-portrait bg-sage-light" />
            </Sample>
            <Sample name="shadow soft">
              <span className="block h-24 rounded-lg bg-paper shadow-soft" />
            </Sample>
            <Sample name="shadow lifted">
              <span className="block h-24 rounded-lg bg-paper shadow-lifted" />
            </Sample>
            <Sample name="shadow over">
              <span className="block h-24 rounded-lg bg-paper shadow-over" />
            </Sample>
          </div>
          <div className="mt-12 grid gap-3">
            {[
              [2, "w-2", "8px"],
              [4, "w-4", "16px"],
              [6, "w-6", "24px"],
              [8, "w-8", "32px"],
              [12, "w-12", "48px"],
              [16, "w-16", "64px"],
              [24, "w-24", "96px"],
            ].map(([step, width, px]) => (
              <div key={step} className="flex items-center gap-5">
                <span className="w-28 text-sm text-ink-soft">space {step}</span>
                <span className={`h-5 rounded-sm bg-gold ${width}`} />
                <span className="text-sm text-ink-soft">{px}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section id="buttons" title="Buttons" intro="One main button on a screen. Every button is at least 48px tall.">
          <div className="grid gap-8">
            <div className="flex flex-wrap items-center gap-4">
              <Button icon={<Plus aria-hidden="true" />}>Add a memory</Button>
              <Button variant="gold">Start your family tree</Button>
              <Button variant="outline">Invite family</Button>
              <Button variant="danger">Remove it</Button>
              <Button variant="quiet">See all letters</Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button size="lg">Larger button</Button>
              <LoadingButtonDemo />
              <Button disabled>Not yet</Button>
              <Button variant="outline" disabled>
                Not yet
              </Button>
              <IconButton label="Search">
                <Search aria-hidden="true" />
              </IconButton>
              <IconButton label="Add">
                <Plus aria-hidden="true" />
              </IconButton>
            </div>
            <Card tone="forest" className="flex flex-wrap items-center gap-6">
              <p className="min-w-56 flex-1">On forest green, the gold button leads.</p>
              <Button variant="gold">Start your family tree</Button>
            </Card>
          </div>
        </Section>

        <Section id="forms" title="Forms" intro="The label stays above the field. A mistake is explained in words.">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <Card>
              <FormDemo />
            </Card>
            <div className="grid content-start gap-7">
              <PasswordInput label="Password" autoComplete="off" defaultValue="garden and roses" />
              <TextInput label="With a mistake" defaultValue="clara@" error="This email is missing the part after @." />
              <TextInput label="Switched off" defaultValue="Bennett" disabled />
              <div className="grid gap-7 sm:grid-cols-2">
                <DateInput label="Date with a value" defaultValue="1974-09-21" />
                <Select
                  label="Select with a value"
                  defaultValue="letter"
                  options={[
                    { value: "photo", label: "Photo" },
                    { value: "story", label: "Story" },
                    { value: "letter", label: "Letter" },
                  ]}
                />
              </div>
              <TextArea label="Text area with a mistake" rows={3} error="Write at least one sentence." />
              <div>
                <Checkbox label="Ticked" defaultChecked />
                <Checkbox label="Not ticked" />
                <Checkbox label="Must be ticked" error="Tick this to go on." />
                <Checkbox label="Switched off" disabled />
              </div>
            </div>
          </div>
        </Section>

        <Section id="cards" title="Cards">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {family.memories
              .filter((memory) => ["orange-armchair", "eleanor-75", "week-by-the-sea"].includes(memory.id))
              .map((memory) => (
                <MediaCard
                  key={memory.id}
                  href="#cards"
                  title={memory.title}
                  meta={formatDate(memory.eventDate)}
                  photo={memory.photo}
                >
                  {memory.text}
                </MediaCard>
              ))}
            <Card>
              <h3 className="text-xl">Paper</h3>
              <p className="mt-2 text-ink-soft">The everyday sheet.</p>
            </Card>
            <Card tone="linen">
              <h3 className="text-xl">Linen</h3>
              <p className="mt-2 text-ink-soft">For something quieter.</p>
            </Card>
            <Card tone="forest">
              <h3 className="text-xl">Forest</h3>
              <p className="mt-2 text-on-forest-soft">For the one thing that matters most.</p>
            </Card>
          </div>
        </Section>

        <Section id="people" title="People" intro="Round in lists, a soft portrait when the person is the subject.">
          <div className="flex flex-wrap items-end gap-6">
            <Avatar name="Thomas Bennett" photo="/sample/thomas.jpg" size="sm" />
            <Avatar name="Eleanor Bennett" photo="/sample/eleanor.jpg" />
            <Avatar name="Daniel Bennett" photo="/sample/daniel.jpg" size="lg" />
            <Avatar name="Clara Bennett" photo="/sample/clara.jpg" size="xl" />
            <Avatar name="Lucy Bennett" photo="/sample/lucy.jpg" size="xl" shape="portrait" />
            <Avatar name="Arthur Bennett" size="lg" />
            <AvatarGroup people={family.people.map((person) => ({ name: fullName(person), photo: person.photo }))} />
          </div>
        </Section>

        <Section id="badges" title="Badges">
          <div className="flex flex-wrap gap-4">
            <Badge>Draft</Badge>
            <Badge tone="sage" icon={<ImageIcon aria-hidden="true" />}>
              12 new photos
            </Badge>
            <Badge tone="gold" icon={<Lock aria-hidden="true" />}>
              Opens in 2031
            </Badge>
            <Badge tone="success">Joined</Badge>
            <Badge tone="danger">Not sent</Badge>
            <Badge tone="forest">You</Badge>
          </div>
        </Section>

        <Section id="tabs" title="Tabs">
          <Tabs
            label="About Eleanor"
            tabs={[
              { id: "life", label: "Her life", content: <p className="max-w-read">{getPerson("eleanor")?.about}</p> },
              {
                id: "photos",
                label: "Photographs",
                content: <p className="max-w-read">Five photographs, from 1964 to 2026.</p>,
              },
              {
                id: "stories",
                label: "Stories",
                content: <p className="max-w-read">The Christmas with no lights, and one more.</p>,
              },
              {
                id: "letters",
                label: "Letters",
                content: <p className="max-w-read">One letter, sealed until Lucy turns eighteen.</p>,
              },
            ]}
          />
        </Section>

        <Section id="modal" title="Modal" intro="In the middle of a computer screen. From the bottom on a phone.">
          <ModalDemo />
        </Section>

        <Section
          id="toast"
          title="Toast"
          intro="Stays for nine seconds, and waits while it is being read. A problem stays until it is closed."
        >
          <ToastDemo />
        </Section>

        <Section id="loading" title="Loading">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <MemoryCardSkeleton />
            <Card className="grid content-center">
              <Loading label="Opening the album" />
            </Card>
            <Card>
              <SkeletonText lines={5} />
            </Card>
          </div>
        </Section>

        <Section
          id="name"
          title="Name"
          intro={`“${platform.name}” and the logo come from one file: src/config/platform.ts`}
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="grid min-h-40 place-items-center rounded-lg border border-line bg-paper p-6">
              <Wordmark />
            </div>
            <div className="grid min-h-40 place-items-center rounded-lg bg-forest p-6">
              <Wordmark tone="dark" />
            </div>
          </div>
        </Section>

        <Section
          id="sample"
          title="Sample family"
          intro={`${family.name}: ${family.people.length} people, 3 generations, ${family.memories.length} memories from ${yearOf(eldestMemory.eventDate)} to ${yearOf(latestMemory.eventDate)}. They live in src/data/mock-family.ts`}
        >
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {family.people.map((person) => (
              <li key={person.id} className="grid justify-items-center gap-4 text-center">
                <Avatar name={fullName(person)} photo={person.photo} size="xl" shape="portrait" decorative />
                <div>
                  <h3 className="text-xl">{fullName(person)}</h3>
                  <p className="text-sm font-medium text-walnut">Born {formatDate(person.birthDate)}</p>
                </div>
              </li>
            ))}
          </ul>
          <ol className="mt-16 border-t border-line">
            {family.memories.map((memory) => {
              const { label, icon: Icon } = kinds[memory.kind];
              return (
                <li
                  key={memory.id}
                  className="grid gap-x-8 gap-y-2 border-b border-line py-6 sm:grid-cols-[6rem_1fr_auto]"
                >
                  <span className="font-display text-2xl text-walnut">{yearOf(memory.eventDate)}</span>
                  <div className="grid gap-1">
                    <h3 className="text-xl">{memory.title}</h3>
                    <p className="max-w-read text-ink-soft">{memory.text}</p>
                    <p className="text-sm text-ink-soft">
                      {memory.people.map((id) => getPerson(id)?.firstName).join(", ")}
                    </p>
                  </div>
                  <Badge className="self-start justify-self-start" icon={<Icon aria-hidden="true" />}>
                    {label}
                  </Badge>
                </li>
              );
            })}
          </ol>
        </Section>
      </main>
    </>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-14 pt-16 sm:pt-24">
      <div className="mb-8 grid gap-3 sm:mb-10">
        <h2 id={`${id}-title`} className="text-3xl text-forest">
          {title}
        </h2>
        {intro && <p className="max-w-read text-ink-soft">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function TypeRow({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid items-baseline gap-x-8 gap-y-1 border-b border-line pb-6 sm:grid-cols-[7rem_1fr]">
      <dt className="text-sm text-ink-soft">{name}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

function Sample({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid gap-3">
      {children}
      <span className="text-center text-sm text-ink-soft">{name}</span>
    </div>
  );
}
