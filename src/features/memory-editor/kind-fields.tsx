"use client";

import { Camera, CookingPot, Mic, NotebookPen, Square, Trash2, Upload } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useStopOnLeave } from "@/lib/use-stop-on-leave";
import { TextArea, TextInput } from "@/components/ui";
import { cn } from "@/lib/cn";
import { minutes, type Draft, type Keeping, type VoiceItem } from "./editor-state";

const choices: { value: Keeping; label: string; Icon: typeof Camera }[] = [
  { value: "memory", label: "Photo or story", Icon: Camera },
  { value: "recipe", label: "Recipe", Icon: CookingPot },
  { value: "diary", label: "Diary page", Icon: NotebookPen },
  { value: "voice", label: "Voice", Icon: Mic },
];

/** What the member is keeping: the page changes a little for each. */
export function KeepingChoice({ value, onChange }: { value: Keeping; onChange: (value: Keeping) => void }) {
  return (
    <fieldset className="mt-6">
      <legend className="sr-only">What are you keeping?</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map(({ value: choice, label, Icon }) => (
          <label
            key={choice}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 font-medium text-ink-soft ring-1 ring-line transition-colors ring-inset hover:bg-linen hover:text-ink has-checked:bg-forest has-checked:text-ivory has-checked:ring-forest has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest"
          >
            <input
              type="radio"
              name="keeping"
              value={choice}
              checked={value === choice}
              onChange={() => onChange(choice)}
              className="sr-only"
            />
            <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A recipe as the family makes it: how many it feeds, what goes in, and how. */
export function RecipeFields({
  draft,
  change,
  error,
}: {
  draft: Draft;
  change: (part: Partial<Draft>) => void;
  error?: string;
}) {
  return (
    <div className="grid gap-6">
      <TextInput
        label="Serves"
        optional
        placeholder="e.g. Six"
        maxLength={60}
        className="max-w-xs"
        value={draft.serves}
        onChange={(event) => change({ serves: event.target.value })}
      />
      <TextArea
        label="Ingredients"
        hint="One to a line."
        rows={6}
        maxLength={3000}
        error={error}
        placeholder={"3 eggs\n115 g plain flour"}
        value={draft.ingredients}
        onChange={(event) => change({ ingredients: event.target.value })}
      />
      <TextArea
        label="Method"
        hint="One step to a line."
        rows={6}
        maxLength={6000}
        placeholder="Beat the eggs and flour into a smooth batter."
        value={draft.steps}
        onChange={(event) => change({ steps: event.target.value })}
      />
    </div>
  );
}

/** The look of the small buttons beside a field, the same as "Add a video". */
const small =
  "inline-flex min-h-9 max-sm:min-h-12 max-sm:px-4 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-paper px-3 text-sm font-medium text-forest transition-colors hover:border-forest [&_svg]:size-4 [&_svg]:shrink-0";

/**
 * Records from the microphone, here in the browser, and gives back the recording as an address of this tab.
 * A recording made in a browser does not say how long it is, so the time is counted while it records.
 */
function useRecorder(onDone: (voice: VoiceItem) => void) {
  const [seconds, setSeconds] = useState<number | null>(null);
  const [problem, setProblem] = useState("");
  const live = useRef<{ recorder: MediaRecorder; tick: number } | null>(null);

  // Leaving the page while recording lets go of the microphone and keeps nothing.
  useEffect(
    () => () => {
      const now = live.current;
      if (!now) return;
      clearInterval(now.tick);
      now.recorder.onstop = null;
      if (now.recorder.state !== "inactive") now.recorder.stop();
      now.recorder.stream.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  async function start() {
    setProblem("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (failure) {
      // Say which it was: no microphone at all, or one the browser was not allowed to use.
      const none = failure instanceof DOMException && failure.name === "NotFoundError";
      return setProblem(
        none
          ? "No microphone was found on this device. Choose a recording instead."
          : "The browser did not allow the microphone. Allow it for this site, or choose a recording instead.",
      );
    }
    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    const began = Date.now();
    const counted = () => Math.floor((Date.now() - began) / 1000);
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      clearInterval(live.current?.tick);
      live.current = null;
      stream.getTracks().forEach((track) => track.stop());
      setSeconds(null);
      const sound = new Blob(chunks, { type: recorder.mimeType });
      onDone({ src: URL.createObjectURL(sound), name: "Your recording", seconds: counted(), local: true });
    };
    recorder.start();
    live.current = { recorder, tick: window.setInterval(() => setSeconds(counted()), 500) };
    setSeconds(0);
  }

  return {
    recording: seconds !== null,
    seconds: seconds ?? 0,
    start,
    stop: () => live.current?.recorder.stop(),
    problem,
    say: setProblem,
  };
}

/**
 * A voice: recorded here, or a sound file chosen from the phone or computer, then played back before it is kept.
 * For a voice memory it is the memory itself; on any other memory it is a voice added to the photos and words.
 */
export function VoiceField({
  draft,
  change,
  error,
  added = false,
}: {
  draft: Draft;
  change: (part: Partial<Draft>) => void;
  error?: string;
  /** Added to a memory that is mostly something else: a smaller part of the page. */
  added?: boolean;
}) {
  const id = useId();
  const field = useStopOnLeave<HTMLDivElement>();
  const input = useRef<HTMLInputElement>(null);
  const voice = draft.voice;
  const recorder = useRecorder((recorded) => change({ voice: recorded }));

  function choose(file: File) {
    // A recording chosen from a file answers the microphone's problem: it is not shown any more.
    recorder.say("");
    const src = URL.createObjectURL(file);
    const sound = new Audio();
    sound.preload = "metadata";
    sound.onloadedmetadata = () =>
      change({ voice: { src, name: file.name, seconds: Math.floor(sound.duration) || 0, local: true } });
    sound.onerror = () => {
      URL.revokeObjectURL(src);
      recorder.say("This recording cannot be read. Try one saved as MP3.");
    };
    sound.src = src;
  }

  const ways = recorder.recording ? (
    <div className="flex flex-wrap items-center gap-4" role="status">
      <span className="inline-flex items-center gap-2.5 font-medium text-ink">
        <span aria-hidden="true" className="size-3 rounded-full bg-danger motion-safe:animate-pulse" />
        Recording <span className="lining-nums tabular-nums">{minutes(recorder.seconds)}</span>
      </span>
      <button type="button" onClick={recorder.stop} className={small}>
        <Square aria-hidden="true" className="fill-current" />
        Stop
      </button>
    </div>
  ) : (
    <div className={cn("flex flex-wrap gap-3", !added && "justify-center")}>
      <button type="button" onClick={() => void recorder.start()} className={small}>
        <Mic aria-hidden="true" />
        Record
      </button>
      <button type="button" onClick={() => input.current?.click()} className={small}>
        <Upload aria-hidden="true" />
        Choose a recording
      </button>
    </div>
  );

  return (
    <div ref={field} className={cn("grid gap-4", added && "mt-4 gap-3 border-t border-line pt-6")}>
      {added ? (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-2xl text-ink">Voice</h3>
          <p className="text-ink-soft">Tell it in your own voice.</p>
        </div>
      ) : (
        <div>
          <h2 className="font-sans text-base font-medium text-ink">The recording</h2>
          <p className="text-sm text-ink-soft">A story in their own voice. Record it here, or choose a sound file.</p>
        </div>
      )}
      {voice ? (
        <div className="grid gap-3 rounded-xl bg-forest p-5 text-on-forest">
          <p className="flex items-center gap-3">
            <Mic aria-hidden="true" className="size-5 shrink-0 text-on-forest-gold" strokeWidth={1.75} />
            <span className="min-w-0 flex-1 truncate">{voice.name}</span>
            {voice.seconds > 0 && <span className="text-on-forest-soft lining-nums">{minutes(voice.seconds)}</span>}
            <button
              type="button"
              onClick={() => {
                // A recording made or chosen here lives at an address of this tab. It is freed only when taken away:
                // once the memory is saved, the memory plays it from that address.
                if (voice.local) URL.revokeObjectURL(voice.src);
                change({ voice: null });
              }}
              title="Remove the recording"
              className="-my-2 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-on-forest-soft transition-colors hover:bg-forest-deep hover:text-on-forest"
            >
              <Trash2 aria-hidden="true" className="size-5" />
              <span className="sr-only">Remove the recording</span>
            </button>
          </p>
          <audio src={voice.src} controls preload="metadata" className="w-full" aria-label="The recording" />
        </div>
      ) : added ? (
        ways
      ) : (
        <div
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "grid min-h-40 place-items-center gap-4 rounded-xl border-2 border-dashed bg-ivory p-6 text-center",
            error ? "border-danger" : "border-line-strong",
          )}
        >
          <Mic aria-hidden="true" className="size-8 text-walnut" strokeWidth={1.5} />
          {ways}
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept="audio/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) choose(file);
          event.target.value = "";
        }}
      />
      {(recorder.problem || error) && (
        <p id={`${id}-error`} className="font-medium text-danger" role={recorder.problem ? "alert" : undefined}>
          {recorder.problem || error}
        </p>
      )}
    </div>
  );
}
