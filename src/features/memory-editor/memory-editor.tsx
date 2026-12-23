"use client";

import { Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button, Modal, useToast } from "@/components/ui";
import { getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { useToday } from "@/lib/use-today";
import { keepMemory, useInBrowser, useSavedMemory } from "@/features/memory/saved-memories";
import { forgetDraft, keepDraft as keepInVault, removeMemory, useVaultStore } from "@/features/vault/vault-store";
import { BackToVault } from "@/features/vault/back-to-vault";
import { PeopleField, PlaceField, WhenField } from "./details-fields";
import {
  deleteMemory,
  draftOf,
  emptyDraft,
  isEmpty,
  memoryOf,
  problemsOf,
  saveMemory,
  type Draft,
  type Problems,
} from "./editor-state";
import { EditorWaiting } from "./editor-waiting";
import { KeepingChoice, RecipeFields, VoiceField } from "./kind-fields";
import { kindWords } from "./kind-words";
import { PhotosField, type SetDraft } from "./photos-field";
import { WhoCanSee } from "./who-can-see";

const DRAFTS = "/vault?show=drafts";

/** Where each problem is put right, top to bottom: Save takes the member to the first one. */
const placeOf: Record<keyof Problems, string> = {
  content: "editor-photos",
  uploads: "editor-photos",
  title: "editor-title",
  day: "editor-when",
  year: "editor-when",
  month: "editor-when",
  opensOn: "editor-who",
  recipients: "editor-who",
};

/**
 * The page where a memory is written, or changed. The photos on a sheet of paper on the left, and beside them
 * the title and the story, then when, where and who, then who can see it. On a phone they follow one another.
 * Save as draft and Save memory stay in reach at the bottom of the screen.
 * `before` is the memory as the family has it, which can be older than the draft of it shown here.
 */
export function MemoryEditor({ memory, before }: { memory?: Memory; before?: Memory }) {
  const today = useToday();
  const params = useSearchParams();
  const asked = params.get("title")?.trim().slice(0, 120) ?? "";
  // "Add a memory" on someone's profile: they are already in it.
  const about = getPerson(params.get("with") ?? "")?.id;
  // "Write a letter" on Letters for you: sealed for the people chosen, from the start.
  const letter = params.get("letter") === "1";
  // A question someone asked: answered by talking, so the recording is ready.
  const voice = params.get("voice") === "1";
  const router = useRouter();
  const toast = useToast();
  const [draft, setDraftState] = useState<Draft>(() =>
    memory ? draftOf(memory) : emptyDraft(asked, about, letter, voice),
  );
  // This page stays as it was left when the member goes elsewhere; coming back for someone else adds them to it.
  const [aboutBefore, setAboutBefore] = useState(about);
  if (about !== aboutBefore) {
    setAboutBefore(about);
    if (!memory && about)
      setDraftState((now) => (now.people.includes(about) ? now : { ...now, people: [...now.people, about] }));
  }
  // Coming back from "Write a letter" to a page left as a memory for the family: it becomes a letter.
  const [letterBefore, setLetterBefore] = useState(letter);
  if (letter !== letterBefore) {
    setLetterBefore(letter);
    if (!memory && letter)
      setDraftState((now) => (now.privacy === "family" ? { ...now, privacy: "on-date", to: "chosen" } : now));
  }
  // Coming back with a question (the one of the day, or one someone asked): it becomes the title.
  const question = `${asked}|${voice}`;
  const [questionBefore, setQuestionBefore] = useState(question);
  if (question !== questionBefore) {
    setQuestionBefore(question);
    if (!memory && asked)
      setDraftState((now) => ({ ...now, title: asked, ...(voice && { keeping: "voice" as const }) }));
  }
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState<"save" | "draft" | "delete" | null>(null);
  const [asking, setAsking] = useState(false);
  // A link or "Back" pressed with changes not yet saved: it waits here until the member says to leave.
  const [leaving, setLeaving] = useState<HTMLElement | null>(null);
  const changed = useRef(false);
  // Set once the memory is saved, kept as a draft or deleted: the page then starts afresh next time.
  const finished = useRef(false);

  const setDraft = useCallback<SetDraft>((update) => {
    changed.current = true;
    setDraftState(update);
  }, []);
  const change = (part: Partial<Draft>) => setDraft((current) => ({ ...current, ...part }));

  // Messages rise above the Save bar while it is on screen. A page left behind stays mounted but hidden,
  // so this is said on <html> only while the page is shown.
  useEffect(() => {
    document.documentElement.dataset.saveBar = "";
    return () => {
      delete document.documentElement.dataset.saveBar;
    };
  }, []);

  // A page left behind is kept as it was. Once its memory is saved, it is put back to how it began, so
  // coming back to it shows an empty page and a Save button that is not still busy.
  useLayoutEffect(() => {
    return () => {
      if (!finished.current) return;
      finished.current = false;
      changed.current = false;
      setDraftState(memory ? draftOf(memory) : emptyDraft());
      setTried(false);
      setBusy(null);
      setAsking(false);
    };
  }, [memory]);

  // "Change who sees it" on the Memory page opens this page at that part. The page is drawn in the browser,
  // after the browser has already looked for the part named in the address, so it is found here.
  useEffect(() => {
    const part = window.location.hash.slice(1);
    if (part) document.getElementById(part)?.scrollIntoView({ block: "start" });
  }, []);

  // Leaving with words not yet saved asks first.
  useEffect(() => {
    function onLeave(event: BeforeUnloadEvent) {
      if (changed.current) event.preventDefault();
    }
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, []);

  // Going to another page with changes not yet saved asks first, inside the app as well. Only while this page is
  // shown: a page left behind stays mounted but hidden, and its effects are stopped.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!changed.current || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const target = event.target as Element;
      const link = target.closest<HTMLAnchorElement>("a[href]");
      const back = target.closest<HTMLElement>("[data-leaves]");
      const away =
        link &&
        link.target !== "_blank" &&
        link.origin === window.location.origin &&
        link.pathname + link.search !== window.location.pathname + window.location.search;
      if (!away && !back) return;
      event.preventDefault();
      event.stopPropagation();
      setLeaving(back ?? link);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  function leave() {
    const to = leaving;
    // The changes are let go: the page starts afresh next time, and the link is followed as it was pressed.
    changed.current = false;
    finished.current = true;
    setLeaving(null);
    to?.click();
  }

  const problems = tried ? problemsOf(draft, today, before) : {};

  async function save() {
    setTried(true);
    const found = problemsOf(draft, today, before);
    const first = (Object.keys(placeOf) as (keyof Problems)[]).find((key) => found[key]);
    if (first) {
      // A recipe or a diary page is missing its words on the right, not a photo on the left.
      const written = first === "content" && (draft.keeping === "recipe" || draft.keeping === "diary");
      const place = document.getElementById(written ? "editor-text" : placeOf[first]);
      place?.scrollIntoView({ behavior: "smooth", block: "start" });
      place?.querySelector<HTMLElement>("[aria-invalid='true'], input:not([type=radio]), button")?.focus({
        preventScroll: true,
      });
      toast({ tone: "error", message: "A few things are missing. They are marked below." });
      return;
    }
    setBusy("save");
    try {
      const id = await saveMemory(draft, memory?.id);
      keepMemory(memoryOf(draft, id, today, before ?? memory));
      forgetDraft(id);
      changed.current = false;
      finished.current = true;
      toast({ tone: "success", message: memory ? "Your changes are saved." : "Your memory is saved." });
      router.push(`/memories/${id}`);
    } catch {
      setBusy(null);
      toast({
        tone: "error",
        message: "We couldn’t save the memory. Nothing you wrote is lost. Check your internet and try again.",
      });
    }
  }

  async function keepDraft() {
    // An empty page is not kept: there would be nothing to come back to.
    if (isEmpty(draft)) {
      toast({ tone: "info", message: "There is nothing to keep yet. Add a title, a few words or a photo first." });
      return;
    }
    setBusy("draft");
    try {
      const id = await saveMemory(draft, memory?.id);
      keepInVault({ ...memoryOf(draft, id, today, memory), addedOn: today });
      changed.current = false;
      finished.current = true;
      toast({ tone: "success", message: "Kept as a draft. You will find it in the Memory vault." });
      router.push(DRAFTS);
    } catch {
      setBusy(null);
      toast({
        tone: "error",
        message: "We couldn’t keep the draft. Nothing you wrote is lost. Check your internet and try again.",
      });
    }
  }

  async function remove() {
    setBusy("delete");
    await deleteMemory();
    const undo = memory && removeMemory(memory.id);
    changed.current = false;
    finished.current = true;
    setAsking(false);
    toast({
      tone: "success",
      message: "The memory was deleted.",
      action: undo && {
        label: "Undo",
        onClick: () => {
          undo();
          router.push(`/memories/${memory.id}`);
        },
      },
    });
    router.push("/timeline");
  }

  const { keeping } = draft;
  const asks = kindWords[letter ? "letter" : keeping];
  const photos = (
    <div id="editor-photos" className="scroll-mt-28">
      {keeping === "voice" ? (
        <VoiceField draft={draft} change={change} error={problems.content} />
      ) : (
        <PhotosField
          draft={draft}
          setDraft={setDraft}
          error={problems.uploads ?? (keeping === "memory" ? problems.content : undefined)}
        />
      )}
    </div>
  );
  const words = (
    <div id="editor-text" className="grid scroll-mt-28 gap-8">
      <TitleField
        example={asks.title}
        value={draft.title}
        onChange={(title) => change({ title })}
        error={problems.title}
      />
      <StoryField
        words={asks.story}
        value={draft.text}
        onChange={(text) => change({ text })}
        error={keeping === "diary" ? problems.content : undefined}
      />
      {keeping === "recipe" && <RecipeFields draft={draft} change={change} error={problems.content} />}
    </div>
  );
  const details = (
    <div className="grid gap-12">
      {/* When and where sit together, as close as the fields within them. */}
      <div id="editor-when" className="grid scroll-mt-28 gap-4">
        <WhenField label={asks.when} draft={draft} change={change} problems={problems} today={today} />
        <PlaceField {...asks.where} draft={draft} change={change} />
      </div>
      <PeopleField label={asks.who} draft={draft} change={change} />
    </div>
  );
  const who = (
    <div id="editor-who" className="scroll-mt-28">
      <WhoCanSee draft={draft} change={change} problems={problems} today={today} />
    </div>
  );

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-16 sm:px-8 lg:pt-14">
        {/* A way back to where they came from (from the vault, the vault). With changes not saved, it asks first. */}
        <BackToVault orBack />
        <h1 className="text-[clamp(2.5rem,5vw,3.75rem)] leading-tight font-light text-forest">
          {memory ? "Edit memory" : letter ? "A new letter" : "A new memory"}
        </h1>
        {!letter && <KeepingChoice value={keeping} onChange={(value) => change({ keeping: value })} />}

        {/* The photos stay in sight on the left while everything else is filled in on the right. */}
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
          <article className="rounded-sm bg-paper p-5 shadow-lifted ring-1 ring-gold/25 sm:p-10 lg:sticky lg:top-8">
            {photos}
          </article>
          <div className="grid gap-12">
            {words}
            <div className="border-t border-line pt-10">{details}</div>
            <div className="border-t border-line pt-10">{who}</div>
            {memory && (
              <div className="border-t border-line pt-8">
                <Button
                  variant="outline"
                  onClick={() => setAsking(true)}
                  className="border-danger/60 text-danger hover:border-danger hover:bg-danger-soft"
                >
                  <Trash2 aria-hidden="true" />
                  Delete this memory
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-ivory/95 backdrop-blur-sm lg:bottom-0">
        <div className="mx-auto flex w-full max-w-7xl gap-3 px-5 py-3 sm:justify-end sm:px-8 sm:py-4">
          <Button
            variant="outline"
            loading={busy === "draft"}
            disabled={busy !== null && busy !== "draft"}
            onClick={keepDraft}
            className="max-sm:flex-1 max-sm:px-3"
          >
            Save as draft
          </Button>
          <Button
            loading={busy === "save"}
            disabled={busy !== null && busy !== "save"}
            onClick={save}
            className="max-sm:flex-1 max-sm:px-3"
          >
            Save memory
          </Button>
        </div>
      </div>

      <Modal
        open={leaving !== null}
        onClose={() => setLeaving(null)}
        title="Leave without saving?"
        description="What you changed here will be lost."
        actions={
          <>
            <Button variant="outline" onClick={() => setLeaving(null)}>
              Keep editing
            </Button>
            <Button onClick={leave}>Leave</Button>
          </>
        }
      />

      {memory && (
        <Modal
          open={asking}
          onClose={() => setAsking(false)}
          title={`Delete “${memory.title}”?`}
          description="It will be taken away for everyone in the family, with its photos and its story."
          actions={
            <>
              <Button variant="outline" onClick={() => setAsking(false)}>
                Keep it
              </Button>
              <Button variant="danger" loading={busy === "delete"} onClick={remove}>
                Delete memory
              </Button>
            </>
          }
        />
      )}
    </>
  );
}

function TitleField({
  example,
  value,
  onChange,
  error,
}: {
  example: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const id = useId();
  return (
    <div id="editor-title" className="grid scroll-mt-28 gap-2">
      <label htmlFor={id} className="font-medium text-ink">
        Title
      </label>
      {/* A long title wraps onto a second line instead of running out of sight; it stays one line of text. */}
      <textarea
        id={id}
        name="title"
        rows={1}
        maxLength={120}
        autoComplete="off"
        placeholder={example}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\s*\n\s*/g, " "))}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "block field-sizing-content w-full resize-none border-0 border-b-2 bg-transparent px-0 pt-1 pb-2 font-display text-[clamp(1.75rem,4.5vw,2.75rem)] leading-tight text-balance text-ink transition-colors placeholder:text-ink-faint/70 focus-visible:shadow-none focus-visible:outline-none",
          error ? "border-danger" : "border-line-strong hover:border-forest focus:border-forest",
        )}
      />
      {error && (
        <p id={`${id}-error`} className="font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** The story, written on the ruled lines of the page. For a diary, the page itself. */
function StoryField({
  words,
  value,
  onChange,
  error,
}: {
  words: (typeof kindWords)["memory"]["story"];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const id = useId();
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="font-medium text-ink">
        {words.label}
        {words.optional && <span className="font-normal text-ink-soft"> (optional)</span>}
      </label>
      <p id={`${id}-hint`} className="-mt-1 text-sm text-ink-soft">
        {words.hint}
      </p>
      <textarea
        id={id}
        name="story"
        placeholder={words.example}
        rows={7}
        maxLength={10000}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
        aria-invalid={error ? true : undefined}
        className="block w-full resize-y rounded-md border-2 border-line-strong aria-invalid:border-danger bg-[linear-gradient(transparent_calc(2.25rem-1px),var(--color-line)_calc(2.25rem-1px))] bg-[length:100%_2.25rem] bg-local px-4 py-0 text-lg leading-[2.25rem] text-ink transition-colors hover:border-forest focus-visible:outline-none focus-visible:border-forest focus-visible:ring-4 focus-visible:ring-forest/10"
      />
      {error && (
        <p id={`${id}-error`} className="font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Edit memory: the memory as last saved in this tab, or as the family has it.
 * A memory added in this tab is only known once the page is in the browser.
 */
export function EditMemory({ id, memory }: { id: string; memory?: Memory }) {
  const saved = useSavedMemory(id);
  const draft = useVaultStore().drafts[id];
  const inBrowser = useInBrowser();
  // A draft kept later than the memory was saved is the newer of the two.
  const shown = draft ?? saved ?? memory;
  if (!shown) {
    if (!inBrowser) return <EditorWaiting edit />;
    return (
      <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-16 sm:px-8 lg:pt-14">
        <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] leading-tight font-light text-forest">
          This memory is no longer here
        </h1>
      </div>
    );
  }
  return <MemoryEditor key={draft ? "draft" : saved ? "saved" : "family"} memory={shown} before={saved ?? memory} />;
}
