import { cn } from "@/lib/cn";
import { passwordStrength } from "./rules";

const colours = ["", "bg-danger", "bg-gold", "bg-success"];

export function PasswordStrength({ password }: { password: string }) {
  const { level, text } = passwordStrength(password);
  return (
    <div className="flex items-center gap-2.5">
      <span aria-hidden="true" className="grid w-16 grid-cols-3 gap-1">
        {[1, 2, 3].map((bar) => (
          <span key={bar} className={cn("h-1.5 rounded-full transition-colors", bar <= level ? colours[level] : "bg-line")} />
        ))}
      </span>
      <p aria-live="polite" className="order-first text-sm text-ink-soft">
        {text}
      </p>
    </div>
  );
}
