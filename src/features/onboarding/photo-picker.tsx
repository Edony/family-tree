"use client";

import { Camera, CircleAlert, ImagePlus, RotateCcw } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";
import { Spinner } from "@/components/ui/loading";
import { cn } from "@/lib/cn";
import { isPhoto } from "@/lib/photo-files";
import type { Picked } from "./onboarding-service";

interface PhotoPickerProps {
  /** Read aloud, and shown on the empty frame */
  label: string;
  photo: Picked | null;
  onPick: (photo: Picked) => void;
  /** round: a face. wide: a cover. tall: a memory, shown big. */
  shape: "round" | "wide" | "tall";
  error?: string;
  /** Takes the place of the shape's own size and corners */
  frame?: string;
}

/** A photo on its way up: shown at once, and given to the form only once it has arrived. */
interface Sending extends Picked {
  failed: boolean;
}

/**
 * One photo from this device. On a phone this opens the gallery or the camera; on a computer a photo can be dropped.
 * While there is no back end, the upload is played out: it takes a moment, and it fails when the device is offline,
 * or the first time for a photo with "fail" in its file name, to show what a failed upload looks like.
 */
export function PhotoPicker({ label, photo, onPick, shape, error, frame: ownFrame }: PhotoPickerProps) {
  const id = useId();
  const [over, setOver] = useState(false);
  const [wrong, setWrong] = useState("");
  const [sending, setSending] = useState<Sending | null>(null);
  const failedOnce = useRef(new Set<string>());

  function send(picked: Picked) {
    setSending({ ...picked, failed: false });
    window.setTimeout(() => {
      const fails =
        !navigator.onLine || (picked.name.toLowerCase().includes("fail") && !failedOnce.current.has(picked.name));
      if (fails) {
        failedOnce.current.add(picked.name);
        setSending({ ...picked, failed: true });
        return;
      }
      if (photo) URL.revokeObjectURL(photo.url);
      setSending(null);
      onPick(picked);
    }, 400);
  }

  function take(file: File | undefined) {
    if (!file) return;
    if (!isPhoto(file)) {
      setWrong("That isn’t a photo. Please choose a picture.");
      return;
    }
    // Opened first, so a photo this browser can't show is never taken for one that was added.
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      setWrong("");
      if (sending) URL.revokeObjectURL(sending.url);
      send({ url, name: file.name });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      setWrong("This photo cannot be opened here. Try one saved as JPG or PNG.");
    };
    image.src = url;
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    take(event.dataTransfer.files[0]);
  }

  const problem = wrong || (sending?.failed ? "The photo didn’t upload. Check your internet and try again." : error);
  const shown = sending ?? photo;
  const frame = {
    round: "mx-auto size-44 rounded-full sm:size-52",
    wide: "aspect-[5/2] w-full rounded-2xl max-sm:aspect-[16/10]",
    tall: "mx-auto aspect-[4/5] w-full max-w-[18rem] rounded-2xl max-sm:max-w-[15rem] short:max-w-[13rem]",
  }[shape];
  const box = ownFrame ?? frame;

  return (
    <div className="grid gap-3">
      <input
        id={id}
        type="file"
        accept="image/*"
        className="peer sr-only"
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${id}-error` : undefined}
        onChange={(event) => {
          take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          "group relative grid cursor-pointer place-items-center transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-forest",
          box,
          shown ? "bg-linen shadow-lifted" : "border-2 border-dashed bg-paper hover:border-forest hover:bg-ivory",
          !shown && (problem ? "border-danger" : over ? "border-forest bg-sage-light" : "border-line-strong"),
        )}
      >
        {shown ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- a photo from this device, not from the site */}
            <img
              src={shown.url}
              alt=""
              className={cn(
                "absolute inset-0 size-full rounded-[inherit] object-cover",
                sending && "opacity-50 grayscale-[0.4]",
              )}
            />
            {sending && !sending.failed && (
              <span className="relative grid size-11 place-items-center rounded-full bg-paper/90 text-forest shadow-sm">
                <Spinner />
                <span className="sr-only">Uploading…</span>
              </span>
            )}
            {/* A camera on the photo's corner, always there, so it is clear the photo can be changed. */}
            {!sending && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute grid size-11 place-items-center rounded-full bg-paper text-forest shadow-soft ring-1 ring-line transition-colors group-hover:bg-forest group-hover:text-on-forest",
                  shape === "round" ? "right-0 bottom-0" : "right-3 bottom-3",
                )}
              >
                <Camera className="size-5" />
              </span>
            )}
            <span className="sr-only">{label}: chosen. Choose another photo</span>
          </>
        ) : (
          <span className="grid justify-items-center gap-3 px-6 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-sage-light text-forest">
              <ImagePlus aria-hidden="true" className="size-7" />
            </span>
            <span className="font-medium text-forest">{label}</span>
          </span>
        )}
      </label>
      {problem && (
        // As wide as the photo at most: a long message goes under it, and never pushes what is beside it.
        <p
          id={`${id}-error`}
          role="alert"
          className="flex w-0 min-w-full justify-center gap-2 text-sm font-medium text-danger"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          {problem}
        </p>
      )}
      {sending?.failed && (
        <button
          type="button"
          onClick={() => send(sending)}
          className="mx-auto inline-flex min-h-tap cursor-pointer items-center gap-2 rounded-full border-2 border-forest px-5 font-medium text-forest transition-colors hover:bg-sage-light"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Try again
        </button>
      )}
    </div>
  );
}
