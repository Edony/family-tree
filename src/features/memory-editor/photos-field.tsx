"use client";

import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  Film,
  ImageOff,
  ImagePlus,
  Plus,
  RotateCw,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type DragEvent } from "react";
import { useStopOnLeave } from "@/lib/use-stop-on-leave";
import { memoryLimits } from "@/config/memory";
import { cn } from "@/lib/cn";
import { isPhoto } from "@/lib/photo-files";
import { VoiceField } from "./kind-fields";
import { minutes, videoLimitWords, type Draft, type PhotoItem, type Upload, type VideoItem } from "./editor-state";

export type SetDraft = (update: (draft: Draft) => Draft) => void;

const small =
  "inline-flex min-h-9 max-sm:min-h-12 max-sm:px-4 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-paper px-3 text-sm font-medium text-forest transition-colors hover:border-forest disabled:cursor-default disabled:opacity-40 disabled:hover:border-line-strong [&_svg]:size-4 [&_svg]:shrink-0";

/**
 * While there is no back end, an upload is played out: the bar fills in under a second.
 * A file with "fail" in its name stops halfway the first time, to show what a failed upload looks like.
 * The progress is worked out here, outside React's state updates, which React may run twice.
 * A page left behind is kept but paused: each upload remembers how far it got and carries on when the
 * member comes back.
 */
interface Running {
  progress: number;
  video: boolean;
  fail: boolean;
  timer?: number;
}

function useUploads(setDraft: SetDraft) {
  const running = useRef(new Map<string, Running>());
  const failedOnce = useRef(new Set<string>());

  const play = useCallback(
    (key: string, upload: Running) => {
      clearInterval(upload.timer);
      upload.timer = window.setInterval(() => {
        let progress = Math.min(1, upload.progress + 0.25 * (0.6 + Math.random() * 0.8));
        let state: Upload = progress >= 1 ? "done" : "uploading";
        if (upload.fail && progress > 0.55) {
          failedOnce.current.add(key);
          [progress, state] = [0.55, "failed"];
        }
        upload.progress = progress;
        if (state !== "uploading") {
          clearInterval(upload.timer);
          running.current.delete(key);
        }
        setDraft((draft) => {
          if (upload.video) return draft.video ? { ...draft, video: { ...draft.video, progress, state } } : draft;
          return {
            ...draft,
            photos: draft.photos.map((photo) => (photo.key === key ? { ...photo, progress, state } : photo)),
          };
        });
      }, 160);
    },
    [setDraft],
  );

  useEffect(() => {
    const uploads = running.current;
    uploads.forEach((upload, key) => play(key, upload));
    return () => uploads.forEach((upload) => clearInterval(upload.timer));
  }, [play]);

  return useCallback(
    (key: string, name: string, video = false) => {
      clearInterval(running.current.get(key)?.timer);
      const upload: Running = {
        progress: 0,
        video,
        fail: name.toLowerCase().includes("fail") && !failedOnce.current.has(key),
      };
      running.current.set(key, upload);
      play(key, upload);
    },
    [play],
  );
}

/** A photo from the site, or one just chosen on this device. A small one says what is wrong with its mark only. */
function Picture({ item, sizes, small }: { item: PhotoItem; sizes: string; small?: boolean }) {
  const [lost, setLost] = useState(false);
  // A photo chosen on a device lives only as long as the visit; after that it can no longer be shown.
  if (lost) {
    return (
      <span
        title="This photo can no longer be shown. Add it again."
        className="absolute inset-0 grid place-content-center gap-2 bg-linen p-3 text-center text-ink-soft"
      >
        <ImageOff aria-hidden="true" className="mx-auto size-6 text-walnut" strokeWidth={1.75} />
        <span className={cn(small && "sr-only")}>Add this photo again</span>
      </span>
    );
  }
  if (item.local) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a photo from this device, not from the site
      <img src={item.src} alt="" onError={() => setLost(true)} className="absolute inset-0 size-full object-cover" />
    );
  }
  return <Image src={item.src} alt="" fill sizes={sizes} onError={() => setLost(true)} className="object-cover" />;
}

function Progress({
  item,
  onRetry,
  label,
  small,
}: {
  item: PhotoItem | VideoItem;
  onRetry: () => void;
  label: string;
  small?: boolean;
}) {
  if (item.state === "done") return null;
  if (item.state === "failed" && small) {
    // Only a mark and the button: the rest of the photo can still be tapped, to take it away.
    return (
      <>
        <span className="pointer-events-none absolute top-1.5 left-1.5 grid size-7 place-items-center rounded-full bg-danger-soft text-danger">
          <CircleAlert aria-hidden="true" className="size-4.5" />
          <span className="sr-only">Did not upload</span>
        </span>
        <button
          type="button"
          onClick={onRetry}
          className="absolute inset-x-0 bottom-0 min-h-11 cursor-pointer bg-danger-soft/95 text-sm font-medium whitespace-nowrap text-danger hover:bg-danger-soft"
        >
          Try again<span className="sr-only">: {label}</span>
        </button>
      </>
    );
  }
  if (item.state === "failed") {
    return (
      <span className="absolute inset-x-0 bottom-0 grid gap-1.5 bg-danger-soft/95 p-2.5 text-sm text-danger">
        <span className="flex items-center gap-1.5 font-medium">
          <CircleAlert aria-hidden="true" className="size-4.5 shrink-0" />
          Did not upload
        </span>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-paper px-3 font-medium text-forest ring-1 ring-danger/40 hover:bg-ivory [&_svg]:size-4.5"
        >
          <RotateCw aria-hidden="true" />
          Try again<span className="sr-only">: {label}</span>
        </button>
      </span>
    );
  }
  const percent = Math.round(item.progress * 100);
  return (
    <span className="absolute inset-x-0 bottom-0 grid gap-1 bg-forest-deep/75 px-2.5 pt-1.5 pb-2 text-sm text-ivory lining-nums">
      <span>Uploading… {percent}%</span>
      <span
        role="progressbar"
        aria-label={`Uploading ${label}`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1.5 overflow-hidden rounded-full bg-ivory/25"
      >
        <span
          className="block h-full rounded-full bg-gold-bright transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </span>
    </span>
  );
}

/**
 * The photos of the memory, laid out like a page of an album: the cover large, the others beside and under it.
 * A tap on a photo brings buttons to move it, make it the cover or take it away; on a computer they can be dragged.
 * Under them, the one video a memory can hold.
 */
export function PhotosField({ draft, setDraft, error }: { draft: Draft; setDraft: SetDraft; error?: string }) {
  const id = useId();
  const upload = useUploads(setDraft);
  const [notice, setNotice] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  // A message about a photo belongs to the moment it was added, not to the next visit.
  useLayoutEffect(
    () => () => {
      setNotice("");
      setPicked(null);
    },
    [],
  );
  const photos = draft.photos;
  const at = photos.findIndex((photo) => photo.key === picked);

  function add(files: FileList | File[]) {
    const room = memoryLimits.photos - photos.length;
    const all = [...files];
    const images = all.filter(isPhoto);
    const fitting = images.filter((file) => file.size <= memoryLimits.photoMegabytes * 1024 * 1024);
    const taken = fitting.slice(0, Math.max(0, room));
    const messages = [
      images.length < all.length && "Only photos can be added here. A video goes in its own place below.",
      fitting.length < images.length &&
        `A photo can be up to ${memoryLimits.photoMegabytes} MB. A larger one was left out.`,
      taken.length < fitting.length && `A memory can hold up to ${memoryLimits.photos} photos.`,
    ].filter(Boolean);
    setNotice(messages.join(" "));
    if (!taken.length) return;
    const items: PhotoItem[] = taken.map((file) => ({
      key: `${file.name}-${Math.random().toString(36).slice(2, 8)}`,
      src: URL.createObjectURL(file),
      name: file.name,
      state: "uploading",
      progress: 0,
      local: true,
    }));
    setDraft((current) => ({ ...current, photos: [...current.photos, ...items] }));
    items.forEach((item) => {
      upload(item.key, item.name);
      measure(item);
    });
  }

  /**
   * Its width and height, so it can later be shown large without being stretched.
   * A photo the browser cannot open, such as an iPhone's HEIC on a computer, is taken away at once.
   */
  function measure(item: PhotoItem) {
    const image = new window.Image();
    image.onerror = () => {
      URL.revokeObjectURL(item.src);
      setDraft((current) => ({ ...current, photos: current.photos.filter((photo) => photo.key !== item.key) }));
      setNotice((shown) =>
        [shown, `“${item.name}” cannot be opened here. Save it as a JPG or PNG and add it again.`]
          .filter(Boolean)
          .join(" "),
      );
    };
    image.onload = () =>
      setDraft((current) => ({
        ...current,
        photos: current.photos.map((photo) =>
          photo.key === item.key ? { ...photo, width: image.naturalWidth, height: image.naturalHeight } : photo,
        ),
      }));
    image.src = item.src;
  }

  function move(key: string, to: number) {
    setDraft((current) => {
      const list = current.photos.filter((photo) => photo.key !== key);
      const item = current.photos.find((photo) => photo.key === key);
      if (!item) return current;
      list.splice(Math.max(0, Math.min(to, list.length)), 0, item);
      return { ...current, photos: list };
    });
  }

  function remove(key: string) {
    setPicked(null);
    setDraft((current) => ({ ...current, photos: current.photos.filter((photo) => photo.key !== key) }));
  }

  function retry(item: PhotoItem) {
    setDraft((current) => ({
      ...current,
      photos: current.photos.map((photo) =>
        photo.key === item.key ? { ...photo, state: "uploading", progress: 0 } : photo,
      ),
    }));
    upload(item.key, item.name);
  }

  function onDrop(event: DragEvent, index?: number) {
    event.preventDefault();
    setOver(false);
    if (event.dataTransfer.files.length) add(event.dataTransfer.files);
    else if (dragged && index !== undefined) move(dragged, index);
    setDragged(null);
  }

  const chooser = (
    <input
      id={`${id}-photos`}
      type="file"
      accept="image/*"
      multiple
      className="peer sr-only"
      aria-describedby={error ? `${id}-error` : undefined}
      onChange={(event) => {
        if (event.target.files) add(event.target.files);
        event.target.value = "";
      }}
    />
  );

  return (
    <section aria-labelledby={`${id}-title`} className="grid gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={`${id}-title`} className="text-2xl text-ink">
          Photos
        </h2>
        {photos.length > 1 && <p className="text-ink-soft lining-nums">{photos.length} photos</p>}
      </div>

      {chooser}
      {photos.length === 0 ? (
        <label
          htmlFor={`${id}-photos`}
          onDragOver={(event) => {
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
          className={cn(
            "grid min-h-64 cursor-pointer place-items-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-forest hover:border-forest hover:bg-ivory sm:min-h-80",
            error ? "border-danger" : over ? "border-forest bg-sage-light" : "border-line-strong bg-ivory/60",
          )}
        >
          <span className="grid justify-items-center gap-3">
            <span className="grid size-16 place-items-center rounded-full bg-sage-light text-forest">
              <ImagePlus aria-hidden="true" className="size-8" strokeWidth={1.75} />
            </span>
            <span className="font-display text-[1.75rem] leading-tight text-forest">Add photos</span>
            <span className="max-w-[22em] text-ink-soft">
              Choose as many as you like. The first one becomes the cover.
            </span>
          </span>
        </label>
      ) : (
        <>
          <ul
            className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => onDrop(event, photos.length)}
          >
            {photos.map((photo, i) => {
              const label = `Photo ${i + 1}${i === 0 ? ", the cover" : ""}`;
              return (
                <li
                  key={photo.key}
                  draggable
                  onDragStart={() => setDragged(photo.key)}
                  onDragEnd={() => setDragged(null)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.stopPropagation();
                    onDrop(event, i);
                  }}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-sm bg-linen shadow-soft ring-1 ring-gold/25",
                    i === 0 && "col-span-2 row-span-2",
                    dragged === photo.key && "opacity-40",
                  )}
                >
                  <Picture item={photo} sizes={i === 0 ? "(min-width: 640px) 380px, 66vw" : "200px"} small={i > 0} />
                  <button
                    type="button"
                    aria-pressed={picked === photo.key}
                    onClick={() => setPicked(picked === photo.key ? null : photo.key)}
                    className="absolute inset-0 cursor-pointer rounded-sm ring-inset aria-pressed:ring-4 aria-pressed:ring-gold-bright"
                  >
                    <span className="sr-only">{label}: move it, make it the cover or take it away</span>
                  </button>
                  {i === 0 && (
                    <span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1 text-sm font-medium text-forest shadow-soft">
                      <Star aria-hidden="true" className="size-4 fill-gold text-gold" />
                      Cover
                    </span>
                  )}
                  <Progress item={photo} onRetry={() => retry(photo)} label={label} small={i > 0} />
                </li>
              );
            })}
            {photos.length < memoryLimits.photos && (
              <li className="aspect-square">
                <label
                  htmlFor={`${id}-photos`}
                  title="Add more photos"
                  className="grid size-full cursor-pointer place-items-center rounded-sm border-2 border-dashed border-line-strong bg-ivory/60 text-forest transition-colors hover:border-forest hover:bg-ivory"
                >
                  <Plus aria-hidden="true" className="size-8" strokeWidth={1.75} />
                  <span className="sr-only">Add more photos</span>
                </label>
              </li>
            )}
          </ul>

          {at >= 0 ? (
            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-linen/70 p-2.5" aria-live="polite">
              <p className="mr-1 text-sm font-medium text-ink">Photo {at + 1}</p>
              <button type="button" className={small} disabled={at === 0} onClick={() => move(picked!, at - 1)}>
                <ArrowLeft aria-hidden="true" />
                Earlier
              </button>
              <button
                type="button"
                className={small}
                disabled={at === photos.length - 1}
                onClick={() => move(picked!, at + 1)}
              >
                Later
                <ArrowRight aria-hidden="true" />
              </button>
              {at > 0 && (
                <button type="button" className={small} onClick={() => move(picked!, 0)}>
                  <Star aria-hidden="true" />
                  Make it the cover
                </button>
              )}
              <button
                type="button"
                className={cn(small, "text-danger hover:border-danger")}
                onClick={() => remove(picked!)}
              >
                <Trash2 aria-hidden="true" />
                Take it away
              </button>
            </div>
          ) : (
            photos.length > 1 && (
              <p className="text-ink-soft">
                Tap a photo to move it or make it the cover.
                <span className="max-lg:hidden"> You can also drag them.</span>
              </p>
            )
          )}
        </>
      )}

      {(notice || error) && (
        <p id={`${id}-error`} className="flex gap-2 font-medium text-danger" role="alert">
          <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
          {notice || error}
        </p>
      )}

      <VideoField draft={draft} setDraft={setDraft} upload={upload} />
      <VoiceField draft={draft} change={(part) => setDraft((current) => ({ ...current, ...part }))} added />
    </section>
  );
}

/**
 * How long a video is, read from the file itself. Some files (a recording made in a browser, for one)
 * do not say it at the start; then the end is looked for, which tells it. 0 when it cannot be found.
 */
function lengthOf(src: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onerror = () => reject(new Error("Not a video this browser can read"));
    video.onloadedmetadata = () => {
      if (Number.isFinite(video.duration)) return resolve(video.duration);
      video.ondurationchange = () => {
        if (!Number.isFinite(video.duration)) return;
        video.ondurationchange = null;
        resolve(video.duration);
      };
      video.currentTime = Number.MAX_SAFE_INTEGER;
      setTimeout(() => resolve(Number.isFinite(video.duration) ? video.duration : 0), 3000);
    };
    video.src = src;
  });
}

function VideoField({
  draft,
  setDraft,
  upload,
}: {
  draft: Draft;
  setDraft: SetDraft;
  upload: (key: string, name: string, video?: boolean) => void;
}) {
  const id = useId();
  const field = useStopOnLeave<HTMLDivElement>();
  const [notice, setNotice] = useState("");
  const video = draft.video;

  async function take(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("video/")) return setNotice("That is not a video. Photos go in the place above.");
    if (file.size > memoryLimits.videoMegabytes * 1024 * 1024) {
      return setNotice(`That video is too large. ${videoLimitWords}`);
    }
    const src = URL.createObjectURL(file);
    const seconds = await lengthOf(src).catch(() => NaN);
    if (Number.isNaN(seconds)) {
      URL.revokeObjectURL(src);
      return setNotice("This video cannot be read. Try one saved as MP4.");
    }
    if (seconds > memoryLimits.videoMinutes * 60) {
      URL.revokeObjectURL(src);
      return setNotice(
        `This video is ${minutes(seconds)} long. A memory can hold one video of up to ${memoryLimits.videoMinutes} minutes.`,
      );
    }
    setNotice("");
    setDraft((current) => ({
      ...current,
      video: { src, name: file.name, seconds, state: "uploading", progress: 0, local: true },
    }));
    upload("video", file.name, true);
  }

  function remove() {
    setNotice("");
    setDraft((current) => ({ ...current, video: null }));
  }

  return (
    <div ref={field} className="mt-4 grid gap-3 border-t border-line pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-2xl text-ink">Video</h3>
        <p className="text-ink-soft">{videoLimitWords}</p>
      </div>
      {video ? (
        <figure className="mx-auto grid w-full max-w-xl gap-1">
          <div className="relative aspect-video overflow-hidden rounded-sm bg-forest-deep shadow-soft ring-1 ring-gold/25">
            <video
              src={video.src}
              controls={video.state === "done"}
              preload="metadata"
              aria-label="The video of this memory"
              className="size-full object-contain"
            />
            <Progress
              item={video}
              label="the video"
              onRetry={() => {
                setDraft((current) => ({
                  ...current,
                  video: current.video && { ...current.video, state: "uploading", progress: 0 },
                }));
                upload("video", video.name, true);
              }}
            />
            {/* Taken away with one small mark in its corner, clear of the player's own buttons along the bottom. */}
            <button
              type="button"
              onClick={remove}
              title="Remove the video"
              className="absolute top-2 right-2 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-forest-deep/70 text-ivory backdrop-blur-sm transition-colors hover:bg-danger"
            >
              <Trash2 aria-hidden="true" className="size-5" />
              <span className="sr-only">Remove the video</span>
            </button>
          </div>
        </figure>
      ) : (
        <>
          <input
            id={`${id}-video`}
            type="file"
            accept="video/*"
            className="peer sr-only"
            onChange={(event) => {
              void take(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <label
            htmlFor={`${id}-video`}
            className={cn(
              small,
              "justify-self-start peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-forest",
            )}
          >
            <Film aria-hidden="true" />
            Add a video
          </label>
        </>
      )}
      {notice && (
        <p className="flex gap-2 font-medium text-danger" role="alert">
          <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
          {notice}
        </p>
      )}
    </div>
  );
}
