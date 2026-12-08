import { cn } from "@/lib/cn";
import { WaxSeal } from "./wax-seal";

/**
 * The same envelope as on the opening screen, closed and small: paper with its grain, the flap down,
 * and the wax seal with the writer's initial. A letter still to come is shown a little faded.
 */
export function ClosedEnvelope({
  initial,
  still,
  className,
}: {
  initial: string;
  still?: boolean;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={cn("relative block aspect-[16/10] shrink-0", still && "opacity-80", className)}>
      <span className="absolute inset-0 rounded-[3px] bg-[#C9BBA2]" />
      <span className="absolute inset-0 drop-shadow-[0_0_1px_rgb(110_80_45/0.35)]">
        <span className="absolute inset-0 rounded-l-[3px] bg-[#ECE4D4] [clip-path:polygon(0_0,50%_55%,0_100%)]">
          <span className="absolute inset-0 bg-[linear-gradient(to_right,transparent_60%,rgb(80_60_40/0.06))]" />
          <span className="absolute inset-0 paper-grain" />
        </span>
        <span className="absolute inset-0 rounded-r-[3px] bg-[#E6DDCB] [clip-path:polygon(100%_0,50%_55%,100%_100%)]">
          <span className="absolute inset-0 bg-[linear-gradient(to_left,transparent_60%,rgb(80_60_40/0.07))]" />
          <span className="absolute inset-0 paper-grain" />
        </span>
      </span>
      <span className="absolute inset-0 drop-shadow-[0_-1px_1px_rgb(110_80_45/0.3)]">
        <span className="absolute inset-0 rounded-b-[3px] bg-[linear-gradient(to_bottom,#F3EDE2,#ECE4D4)] [clip-path:polygon(0_100%,50%_46%,100%_100%)]">
          <span className="absolute inset-0 paper-grain" />
        </span>
      </span>
      <span className="absolute inset-x-0 top-0 h-[58%] drop-shadow-[0_3px_3px_rgb(60_40_20/0.2)]">
        <span className="absolute inset-0 rounded-t-[3px] bg-[linear-gradient(to_bottom,#EEE7D9,#E4DAC6)] [clip-path:polygon(0_0,100%_0,50%_100%)]">
          <span className="absolute inset-0 paper-grain" />
        </span>
      </span>
      <WaxSeal
        initial={initial}
        className={cn(
          "absolute top-[58%] left-1/2 aspect-square h-auto w-[30%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_2px_2px_rgb(50_20_10/0.35)]",
          still && "saturate-[0.35]",
        )}
      />
    </span>
  );
}
