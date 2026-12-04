import { Loading } from "@/components/ui";

/** Shown for a moment while the page reads today's date and the address on this device. */
export function EditorWaiting({ edit }: { edit?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-4xl px-5 pt-8 pb-16 sm:px-8 lg:pt-14">
      <h1 className="text-[clamp(2.5rem,5vw,3.75rem)] leading-tight font-light text-forest">
        {edit ? "Edit memory" : "A new memory"}
      </h1>
      <div className="mt-8 grid min-h-96 place-items-center rounded-sm bg-paper shadow-lifted ring-1 ring-gold/25">
        <Loading label="Opening the page" />
      </div>
    </div>
  );
}
