"use client";

import { CircleAlert, ImagePlus } from "lucide-react";
import { useId, useState, type DragEvent } from "react";
import { cn } from "@/lib/cn";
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

/** One photo from this device. On a phone this opens the gallery or the camera; on a computer a photo can be dropped. */
export function PhotoPicker({ label, photo, onPick, shape, error, frame: ownFrame }: PhotoPickerProps) {
  const id = useId();
  const [over, setOver] = useState(false);
  const [wrong, setWrong] = useState(false);

  function take(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setWrong(true);
      return;
    }
    setWrong(false);
    if (photo) URL.revokeObjectURL(photo.url);
    onPick({ url: URL.createObjectURL(file), name: file.name });
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    take(event.dataTransfer.files[0]);
  }

  const problem = wrong ? "That isn’t a photo. Please choose a picture." : error;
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
          "relative grid cursor-pointer place-items-center overflow-hidden transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-forest",
          box,
          photo ? "bg-linen shadow-lifted" : "border-2 border-dashed bg-paper hover:border-forest hover:bg-ivory",
          !photo && (problem ? "border-danger" : over ? "border-forest bg-sage-light" : "border-line-strong"),
        )}
      >
        {photo ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- a photo from this device, not from the site */}
            <img src={photo.url} alt="" className="absolute inset-0 size-full object-cover" />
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
      {photo && (
        <label
          htmlFor={id}
          className="mx-auto inline-flex min-h-tap cursor-pointer items-center font-medium text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
        >
          Choose another photo
        </label>
      )}
      {problem && (
        <p id={`${id}-error`} className="flex justify-center gap-2 text-sm font-medium text-danger">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          {problem}
        </p>
      )}
    </div>
  );
}
