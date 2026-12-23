"use client";

import { Heart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { Avatar, Button, Modal, useToast } from "@/components/ui";
import type { Comment } from "@/data/mock-activity";
import { currentPersonId, fullName, getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { quietButton, ReportButton } from "@/features/report/report-button";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { addComment, deleteComment, toggleHeart, useTalk } from "./family-talk";

export const personHref = (id: string) => `/members/${id}`;

/** "Eleanor", "Eleanor and Thomas", "you, Eleanor and 3 others" */
function heartsInWords(ids: string[]): string {
  const mine = ids.includes(currentPersonId);
  const names = [
    ...(mine ? ["you"] : []),
    ...ids.filter((id) => id !== currentPersonId).map((id) => getPerson(id)?.firstName ?? "someone"),
  ];
  if (names.length <= 3) {
    return names.length < 2 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  }
  const rest = names.length - 2;
  return `${names[0]}, ${names[1]} and ${rest} others`;
}

/**
 * One heart for each member, given quietly: a small heart beside one line that says who holds the memory dear.
 * No number on a button, so it reads as a family gesture rather than a score. A second tap takes it back.
 */
export function Hearts({ memoryId }: { memoryId: string }) {
  const { hearts } = useTalk();
  const given = hearts[memoryId] ?? [];
  const mine = given.includes(currentPersonId);
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-pressed={mine}
        aria-label="This one is dear to me"
        title={mine ? "Dear to you. Tap again to take it back." : "This one is dear to me"}
        onClick={() => toggleHeart(memoryId, currentPersonId)}
        className={cn(
          "grid size-12 shrink-0 cursor-pointer place-items-center rounded-full border-2 transition-colors",
          mine ? "border-[#B4533A]/40 bg-[#B4533A]/8" : "border-line bg-paper hover:border-[#B4533A]/60",
        )}
      >
        <Heart
          aria-hidden="true"
          strokeWidth={1.75}
          className={cn("size-6 text-[#B4533A]", mine && "fill-[#B4533A] motion-safe:animate-heart")}
        />
      </button>
      <p aria-live="polite" className="text-ink-soft">
        {given.length ? `Dear to ${heartsInWords(given)}.` : "Tap the heart if this one is dear to you."}
      </p>
    </div>
  );
}

/**
 * The family talking about the memory, under it: what each of them remembers of the same day.
 * No reactions and no replies to replies, only a conversation, oldest first.
 */
export function Conversation({ memory }: { memory: Memory }) {
  const { comments } = useTalk();
  const said = comments
    .filter((comment) => comment.memoryId === memory.id)
    .toSorted((a, b) => a.on.localeCompare(b.on));
  return (
    // Its own panel, so what the family says is never read as part of the story above it.
    <section
      aria-labelledby="remembered"
      className="grid gap-8 rounded-2xl bg-linen/55 px-5 py-8 ring-1 ring-line sm:px-10 sm:py-10 print:hidden"
    >
      <h2 id="remembered" className="flex flex-wrap items-baseline gap-x-3 text-[1.75rem] text-ink">
        Remembered together
        {said.length > 0 && (
          <span className="font-sans text-lg text-ink-soft lining-nums">
            {said.length === 1 ? "1 memory" : `${said.length} memories`}
          </span>
        )}
      </h2>
      {said.length > 0 ? (
        <ol className="grid divide-y divide-line">
          {said.map((comment) => (
            <Said key={comment.id} comment={comment} />
          ))}
        </ol>
      ) : (
        <p className="-mt-4 max-w-read text-pretty text-ink-soft">
          No one has written here yet. Be the first to say what you remember.
        </p>
      )}
      <AddYourOwn memory={memory} />
    </section>
  );
}

function Said({ comment }: { comment: Comment }) {
  const person = getPerson(comment.by);
  const mine = comment.by === currentPersonId;
  const toast = useToast();
  const [asking, setAsking] = useState(false);

  function remove() {
    const undo = deleteComment(comment);
    toast({ tone: "success", message: "Your comment was deleted.", action: { label: "Undo", onClick: undo } });
  }

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 py-6 first:pt-0 last:pb-0 sm:gap-x-5">
      {person ? (
        <Link href={personHref(person.id)} className="self-start rounded-full" tabIndex={-1} aria-hidden="true">
          <Avatar name={fullName(person)} photo={person.photo} size="md" decorative />
        </Link>
      ) : (
        <span className="size-14" />
      )}
      <div className="min-w-0">
        <div className="flex items-baseline gap-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
            {person ? (
              <Link
                href={personHref(person.id)}
                className="text-lg font-medium text-ink underline-offset-4 hover:underline"
              >
                {mine ? "You" : person.firstName}
              </Link>
            ) : (
              <span className="text-lg font-medium text-ink">Someone</span>
            )}
            <span className="text-ink-soft lining-nums">{formatDate(comment.on)}</span>
          </div>
          {mine ? (
            <button type="button" onClick={() => setAsking(true)} className={cn(quietButton, "ml-auto shrink-0")}>
              <Trash2 aria-hidden="true" />
              Delete
            </button>
          ) : (
            <ReportButton
              kind="comment"
              about={comment.id}
              excerpt={comment.text}
              author={comment.by}
              className="ml-auto shrink-0"
            />
          )}
        </div>
        <p className="mt-1.5 max-w-read text-lg leading-relaxed wrap-anywhere whitespace-pre-line text-ink">
          {comment.text}
        </p>
      </div>
      <Modal
        open={asking}
        onClose={() => setAsking(false)}
        title="Delete your comment?"
        description="It will be taken away for everyone in the family."
        actions={
          <>
            <Button variant="outline" onClick={() => setAsking(false)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={remove}>
              Delete comment
            </Button>
          </>
        }
      />
    </li>
  );
}

function today(): string {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/** The invitation to add what you remember, written on the same kind of ruled paper as the story. */
function AddYourOwn({ memory }: { memory: Memory }) {
  const id = useId();
  const me = getPerson(currentPersonId);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  function add(event: FormEvent) {
    event.preventDefault();
    const words = text.trim();
    if (!words) {
      setError("Write a few words first.");
      return;
    }
    addComment({
      id: `c-${Date.now().toString(36)}`,
      memoryId: memory.id,
      by: currentPersonId,
      on: today(),
      text: words,
    });
    setText("");
    setError("");
  }

  return (
    <form onSubmit={add} noValidate className="grid gap-4 rounded-xl bg-paper p-5 shadow-soft ring-1 ring-line sm:p-7">
      <div className="flex items-center gap-4">
        {me && <Avatar name={fullName(me)} photo={me.photo} size="md" decorative />}
        <label htmlFor={id} className="font-display text-[1.5rem] leading-tight text-ink">
          {memory.dateKnown === "day" ? "Add your own memory of this day" : "Add your own memory of this"}
        </label>
      </div>
      <textarea
        id={id}
        name="comment"
        rows={4}
        maxLength={2000}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (error) setError("");
        }}
        placeholder="I remember…"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "block w-full resize-y rounded-md border-2 bg-[linear-gradient(transparent_calc(2.25rem-1px),var(--color-line)_calc(2.25rem-1px))] bg-[length:100%_2.25rem] bg-local px-4 py-0 text-lg leading-[2.25rem] text-ink transition-colors placeholder:text-ink-faint focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest/10",
          error ? "border-danger" : "border-line-strong hover:border-forest focus:border-forest",
        )}
      />
      {error && (
        <p id={`${id}-error`} className="font-medium text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" className="max-sm:w-full">
          Add to the memory
        </Button>
      </div>
    </form>
  );
}
