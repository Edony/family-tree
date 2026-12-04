import Image from "next/image";
import { cn } from "@/lib/cn";
import type { Invitation } from "./invitation-service";

/** Who is asking them in, to which family, and what is already there for them. */
export function InvitationLetter({ invitation }: { invitation: Invitation }) {
  const { family, from, relation, note, waiting } = invitation;
  return (
    <section aria-labelledby="invite-title" className="grid w-full gap-6 sm:gap-7 lg:gap-6">
      <div className="relative">
        <Image
          src={`/photos/${family.cover.src}.jpg`}
          alt={`The ${family.name} family together`}
          width={1280}
          height={853}
          priority
          sizes="(min-width: 1024px) 36rem, 100vw"
          style={{ objectPosition: family.cover.focus }}
          className="aspect-[16/10] w-full rounded-xl object-cover shadow-lifted sm:aspect-[2/1] sm:rounded-2xl lg:aspect-[12/5]"
        />
        <Image
          src={`/photos/${from.photo}.jpg`}
          alt={from.firstName}
          width={160}
          height={160}
          className="absolute -bottom-8 left-5 size-20 rounded-full object-cover ring-4 ring-ivory sm:left-7 sm:size-24"
        />
      </div>

      <div className="pt-6">
        <h1 id="invite-title" className="text-[clamp(2rem,6.4vw,3rem)] leading-[1.1] font-light text-balance text-forest">
          {from.firstName} invited you to join the {family.name} family
        </h1>
        <p className="mt-3 text-lg text-ink-soft">
          {from.subject} added you as {from.possessive} {relation}.
        </p>
      </div>

      {note && (
        <figure className="-rotate-1 rounded-lg bg-paper px-6 py-4 shadow-soft ring-1 ring-line">
          <blockquote className="font-hand text-[1.375rem] leading-relaxed text-walnut">{note}</blockquote>
          <figcaption className="mt-1 text-right font-hand text-[1.375rem] text-walnut">{from.firstName}</figcaption>
        </figure>
      )}

      {waiting && (
        <div className="flex items-center gap-4">
          <div className="flex shrink-0 -space-x-4" aria-hidden="true">
            {waiting.photos.map((photo) => (
              <Image
                key={photo.src}
                src={`/photos/${photo.src}.jpg`}
                alt=""
                width={120}
                height={120}
                className={cn("size-14 rounded-lg object-cover ring-3 ring-ivory", photo.old && "sepia-[.35]")}
              />
            ))}
          </div>
          <p className="text-base text-pretty text-ink">
            A profile is already waiting for you with <strong className="font-medium">{waiting.memories} memories</strong>.
          </p>
        </div>
      )}
    </section>
  );
}
