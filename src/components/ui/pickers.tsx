"use client";

import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { cn } from "@/lib/cn";
import { Shell, border, control, described, shape, type FieldProps } from "./field";
import { menuArrow, menuPanel, menuRow } from "./menu";

/*
 * The dropdown and the date are drawn by the site, not by the browser, so they look and read the same on every
 * phone and computer: the same field, the same panel, and a date always written as "12 June 1971".
 */

type PickerField = Omit<FieldProps, "compact"> & { className?: string };

/** Placed by usePanel, above everything, so no dialog or scrolling box around the field can cut it off. */
const panelClass = cn(menuPanel, "max-h-none overflow-visible");

function triggerClass(open: boolean, error?: string) {
  return cn(
    control,
    shape(),
    border(error),
    "flex cursor-pointer items-center justify-between gap-3 text-left disabled:cursor-not-allowed",
    open && "border-forest ring-4 ring-forest/10",
  );
}

/**
 * Opens and closes the panel, and puts it below the field, or above it when there is no room below.
 * The panel is shown on the browser's top layer, so a dialog or a scrolling box around the field can't cut it off;
 * it follows the field while the page scrolls. `matchWidth` makes it as wide as the field, as a list is.
 */
function usePanel(matchWidth = false) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = panel.current;
    if (!open || !box) return;
    if (!box.matches(":popover-open")) box.showPopover();
    let first = true;

    function place() {
      const field = trigger.current?.getBoundingClientRect();
      if (!box || !field) return;
      Object.assign(box.style, { position: "fixed", inset: "auto", margin: "0" });
      if (matchWidth) box.style.width = `${field.width}px`;
      const { height, width } = box.getBoundingClientRect();
      // Buttons fixed to the bottom of a phone's screen cover the page under them.
      const bar = [...document.querySelectorAll<HTMLElement>("[data-bottom-bar]")].find(
        (element) => getComputedStyle(element).position === "fixed",
      );
      const inDialog = trigger.current?.closest("dialog") !== null;
      const floor = bar && !inDialog ? bar.getBoundingClientRect().top : window.innerHeight;
      const roomBelow = floor - field.bottom - 16;
      const up = height > roomBelow && field.top - height - 16 > 0;
      const right = field.left + width > document.documentElement.clientWidth - 8;
      box.style.top = `${up ? field.top - height - 8 : field.bottom + 8}px`;
      box.style.left = `${Math.max(8, right ? field.right - width : field.left)}px`;
      // No room either way on a page: it moves up so the whole panel can be seen.
      if (first && !up && height > roomBelow && !inDialog) window.scrollBy({ top: height - roomBelow });
      first = false;
    }

    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, matchWidth]);

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  /** Tabbing away closes it. A tap elsewhere is caught above. */
  function onBlur(event: FocusEvent) {
    const next = event.relatedTarget as Node | null;
    if (open && next && !root.current?.contains(next)) setOpen(false);
  }

  return { open, setOpen, close, onBlur, root, trigger, panel };
}

/** Works with or without the page holding the value, and goes back to the start when its form is reset. */
function useValue(value: string | undefined, start: string, onChange: ((value: string) => void) | undefined) {
  const [own, setOwn] = useState(start);
  const hidden = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const form = hidden.current?.form;
    if (!form) return;
    const reset = () => setOwn(start);
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [start]);
  function set(next: string) {
    setOwn(next);
    onChange?.(next);
  }
  return [value ?? own, set, hidden] as const;
}

function Hidden({ name, value, ref }: { name?: string; value: string; ref: RefObject<HTMLInputElement | null> }) {
  return name ? <input ref={ref} type="hidden" name={name} value={value} /> : null;
}

/* ------------------------------------------------------------------ Dropdown */

export interface Choice {
  value: string;
  label: string;
}

interface SelectProps extends PickerField {
  name?: string;
  options: Choice[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Shown before anything is chosen */
  placeholder?: string;
  disabled?: boolean;
}

export function Select({
  label,
  hint,
  error,
  optional,
  className,
  name,
  value,
  defaultValue = "",
  onChange,
  placeholder = "Choose one",
  ...rest
}: SelectProps) {
  const id = useId();
  const [current, set, hidden] = useValue(value, defaultValue, onChange);
  return (
    <Shell {...{ id, label, hint, error, optional, className }}>
      <Dropdown
        {...rest}
        id={id}
        name={name}
        labelledBy={`${id}-label`}
        describedBy={described(id, hint, error)}
        error={error}
        value={current}
        onPick={set}
        placeholder={placeholder}
      />
      <Hidden name={name} value={current} ref={hidden} />
    </Shell>
  );
}

interface DropdownProps {
  id: string;
  /** Names the field: the id of its label */
  labelledBy: string;
  describedBy?: string;
  error?: string;
  /** Lets a form find this field to put a mistake right */
  name?: string;
  options: Choice[];
  value: string;
  onPick: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
  className?: string;
}

/** The field and its list, without a label of its own. */
function Dropdown({
  id,
  labelledBy,
  describedBy,
  error,
  name,
  options,
  value: current,
  onPick,
  placeholder,
  disabled,
  className,
}: DropdownProps) {
  const { open, setOpen, close, onBlur, root, trigger, panel } = usePanel(true);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const chosen = options.find((option) => option.value === current);

  useEffect(() => {
    if (open) list.current?.focus();
  }, [open]);
  useEffect(() => {
    const option = document.getElementById(`${id}-${active}`);
    const box = list.current;
    if (!open || !option || !box) return;
    // Only the list scrolls, never the page behind it.
    if (option.offsetTop < box.scrollTop) box.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTop = option.offsetTop + option.offsetHeight - box.clientHeight;
    }
  }, [open, active, id]);

  function show() {
    setActive(chosen ? options.indexOf(chosen) : 0);
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (option) onPick(option.value);
    close();
  }

  function onListKey(event: KeyboardEvent) {
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
      PageDown: Math.min(active + 5, last),
      PageUp: Math.max(active - 5, 0),
    };
    if (event.key in moves) setActive(moves[event.key]);
    else if (event.key === "Enter" || event.key === " ") choose(active);
    else if (event.key === "Escape") close();
    else if (event.key.length === 1) {
      // A letter jumps to the next choice that starts with it.
      const letter = event.key.toLowerCase();
      const order = [...options.slice(active + 1), ...options.slice(0, active + 1)];
      const found = order.find((option) => option.label.toLowerCase().startsWith(letter));
      if (found) setActive(options.indexOf(found));
      else return;
    } else return;
    event.preventDefault();
  }

  return (
    <div ref={root} className={cn("relative", className)} onBlur={onBlur}>
      <button
        ref={trigger}
        id={id}
        type="button"
        name={name}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-labelledby={`${labelledBy} ${id}-value`}
        aria-describedby={describedBy}
        onClick={() => (open ? close() : show())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show();
          }
        }}
        className={triggerClass(open, error)}
      >
        <span id={`${id}-value`} className={cn("truncate", !chosen && "text-ink-faint")}>
          {chosen?.label ?? placeholder}
        </span>
        <ChevronDown aria-hidden="true" className={cn(menuArrow, open && "rotate-180")} />
      </button>
      {open && (
        <div ref={panel} popover="manual" className={cn(panelClass, "min-w-56")}>
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={labelledBy}
            aria-activedescendant={`${id}-${active}`}
            onKeyDown={onListKey}
            className="relative max-h-72 overflow-y-auto outline-none"
          >
            {options.map((option, i) => {
              const selected = option.value === current;
              return (
                <li
                  key={option.value}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={selected}
                  onMouseMove={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={cn(menuRow, "justify-between py-2", i === active && "bg-linen")}
                >
                  {option.label}
                  {selected && <Check aria-hidden="true" strokeWidth={2.5} className="size-5 shrink-0 text-forest" />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- Date */

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

interface Day {
  y: number;
  /** 0 is January */
  m: number;
  d: number;
}

const pad = (n: number) => String(n).padStart(2, "0");
const toIso = ({ y, m, d }: Day) => `${String(y).padStart(4, "0")}-${pad(m + 1)}-${pad(d)}`;
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

function parse(value: string | undefined): Day | null {
  const found = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  return found ? { y: Number(found[1]), m: Number(found[2]) - 1, d: Number(found[3]) } : null;
}

function addDays(value: string, days: number): string {
  const day = parse(value)!;
  const date = new Date(Date.UTC(day.y, day.m, day.d + days));
  return toIso({ y: date.getUTCFullYear(), m: date.getUTCMonth(), d: date.getUTCDate() });
}

/** The same day in another month or year, or that month's last day when it is shorter. */
function moveTo(value: string, y: number, m: number): string {
  const day = parse(value)!;
  const year = y + Math.floor(m / 12);
  const month = ((m % 12) + 12) % 12;
  return toIso({ y: year, m: month, d: Math.min(day.d, daysIn(year, month)) });
}

function todayIso(): string {
  const now = new Date();
  return toIso({ y: now.getFullYear(), m: now.getMonth(), d: now.getDate() });
}

const clamp = (value: string, min: string, max: string) => (value < min ? min : value > max ? max : value);

/** "12 June 1971", the same on every device */
export function formatDay(value: string): string {
  const day = parse(value);
  return day ? `${day.d} ${MONTHS[day.m]} ${day.y}` : "";
}

interface DateInputProps extends PickerField {
  name?: string;
  /** "YYYY-MM-DD", or "" for no date */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** "YYYY-MM-DD" */
  min?: string;
  /** "YYYY-MM-DD" */
  max?: string;
  placeholder?: string;
  disabled?: boolean;
}

type View = "days" | "months" | "years";

/** A calendar that opens on the chosen day, or on today. The month and the year above it change in one tap. */
export function DateInput({
  label,
  hint,
  error,
  optional,
  className,
  name,
  value,
  defaultValue = "",
  onChange,
  min = "1800-01-01",
  max = "2100-12-31",
  placeholder = "Choose a date",
  disabled,
}: DateInputProps) {
  const id = useId();
  const { open, setOpen, close, onBlur, root, trigger, panel } = usePanel();
  const [current, set, hidden] = useValue(value, defaultValue, onChange);
  const [view, setView] = useState<View>("days");
  const [focus, setFocus] = useState(min);
  const moveFocus = useRef(false);
  const shown = parse(focus)!;
  const first = parse(min)!;
  const last = parse(max)!;

  // Keyboard moves between days carry the focus along; clicks on the arrows leave it where it is.
  useEffect(() => {
    if (!open || !moveFocus.current) return;
    moveFocus.current = false;
    panel.current?.querySelector<HTMLElement>(view === "days" ? `[data-day="${focus}"]` : "[data-here]")?.focus();
  }, [open, view, focus, panel]);
  useEffect(() => {
    // Only the list of years scrolls, never the page behind it.
    const here = panel.current?.querySelector<HTMLElement>("[data-here]");
    const list = here?.parentElement;
    if (open && view === "years" && here && list) {
      list.scrollTop = here.offsetTop - list.clientHeight / 2 + here.offsetHeight / 2;
    }
  }, [open, view, panel]);

  function show() {
    const start = parse(current) ? current : clamp(todayIso(), min, max);
    setFocus(start);
    setView("days");
    moveFocus.current = true;
    setOpen(true);
  }

  function choose(day: string) {
    set(day);
    close();
  }

  function onDayKey(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let next = "";
    if (event.key in steps) next = addDays(focus, steps[event.key]);
    else if (event.key === "PageUp") next = moveTo(focus, shown.y, shown.m - 1);
    else if (event.key === "PageDown") next = moveTo(focus, shown.y, shown.m + 1);
    else return;
    event.preventDefault();
    moveFocus.current = true;
    setFocus(clamp(next, min, max));
  }

  const lead = (new Date(Date.UTC(shown.y, shown.m, 1)).getUTCDay() + 6) % 7;
  const days = Array.from({ length: daysIn(shown.y, shown.m) }, (_, i) => toIso({ ...shown, d: i + 1 }));
  const today = open ? todayIso() : "";
  const years = Array.from({ length: last.y - first.y + 1 }, (_, i) => first.y + i);
  const outOfRange = (y: number, m: number) => toIso({ y, m, d: daysIn(y, m) }) < min || toIso({ y, m, d: 1 }) > max;

  const heading =
    "inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full px-3 font-display text-xl text-forest hover:bg-linen";
  const arrow =
    "grid size-11 cursor-pointer place-items-center rounded-full text-forest hover:bg-linen disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";
  const tile = (here: boolean) =>
    cn(
      "min-h-12 cursor-pointer rounded-full text-base lining-nums hover:bg-linen disabled:cursor-not-allowed disabled:text-ink-faint/40 disabled:hover:bg-transparent",
      here && "bg-forest font-medium text-on-forest hover:bg-forest",
    );

  return (
    <Shell {...{ id, label, hint, error, optional, className }}>
      <div
        ref={root}
        className="relative"
        onBlur={onBlur}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.stopPropagation();
            close();
          }
        }}
      >
        <button
          ref={trigger}
          id={id}
          type="button"
          // The name lets a form find this field to put a mistake right.
          name={name}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-labelledby={`${id}-label ${id}-value`}
          aria-describedby={described(id, hint, error)}
          onClick={() => (open ? close() : show())}
          className={triggerClass(open, error)}
        >
          <span id={`${id}-value`} className={cn("truncate lining-nums", !current && "text-ink-faint")}>
            {formatDay(current) || placeholder}
          </span>
          <CalendarDays aria-hidden="true" className={menuArrow} />
        </button>
        <Hidden name={name} value={current} ref={hidden} />
        {open && (
          <div
            ref={panel}
            popover="manual"
            role="dialog"
            aria-labelledby={`${id}-label`}
            className={cn(panelClass, "w-[20.25rem] max-w-[calc(100vw-2.5rem)]")}
          >
            {view === "days" && (
              <>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="Month before"
                    disabled={shown.y * 12 + shown.m - 1 < first.y * 12 + first.m}
                    onClick={() => setFocus(clamp(moveTo(focus, shown.y, shown.m - 1), min, max))}
                    className={arrow}
                  >
                    <ChevronLeft aria-hidden="true" className="size-6" />
                  </button>
                  <span className="flex">
                    <button type="button" onClick={() => setView("months")} className={heading}>
                      {MONTHS[shown.m]}
                      <ChevronDown aria-hidden="true" className="size-4 text-walnut" />
                    </button>
                    <button type="button" onClick={() => setView("years")} className={cn(heading, "lining-nums")}>
                      {shown.y}
                      <ChevronDown aria-hidden="true" className="size-4 text-walnut" />
                    </button>
                  </span>
                  <button
                    type="button"
                    aria-label="Month after"
                    disabled={shown.y * 12 + shown.m + 1 > last.y * 12 + last.m}
                    onClick={() => setFocus(clamp(moveTo(focus, shown.y, shown.m + 1), min, max))}
                    className={arrow}
                  >
                    <ChevronRight aria-hidden="true" className="size-6" />
                  </button>
                </div>
                <div aria-hidden="true" className="mt-1 grid grid-cols-7 text-center text-sm text-ink-soft">
                  {WEEKDAYS.map((weekday) => (
                    <span key={weekday} className="py-1.5">
                      {weekday}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-7 justify-items-center">
                  {days.map((day, i) => {
                    const chosen = day === current;
                    return (
                      <button
                        key={day}
                        type="button"
                        data-day={day}
                        tabIndex={day === focus ? 0 : -1}
                        disabled={day < min || day > max}
                        aria-label={formatDay(day)}
                        aria-pressed={chosen}
                        aria-current={day === today ? "date" : undefined}
                        onClick={() => choose(day)}
                        onKeyDown={onDayKey}
                        style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
                        className={cn(
                          "size-11 cursor-pointer rounded-full text-base lining-nums hover:bg-linen disabled:cursor-not-allowed disabled:text-ink-faint/40 disabled:hover:bg-transparent",
                          day === today && !chosen && "font-medium ring-2 ring-gold ring-inset",
                          chosen && "bg-forest font-medium text-on-forest hover:bg-forest",
                        )}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
                {optional && current && (
                  <div className="mt-1 flex justify-end border-t border-line pt-1">
                    <button
                      type="button"
                      onClick={() => choose("")}
                      className="min-h-11 cursor-pointer rounded-full px-3 font-medium text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
                    >
                      Clear the date
                    </button>
                  </div>
                )}
              </>
            )}

            {view === "months" && (
              <>
                <div className="flex justify-center">
                  <button type="button" onClick={() => setView("years")} className={cn(heading, "lining-nums")}>
                    {shown.y}
                    <ChevronDown aria-hidden="true" className="size-4 text-walnut" />
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1">
                  {MONTHS.map((month, m) => (
                    <button
                      key={month}
                      type="button"
                      data-here={m === shown.m ? "" : undefined}
                      disabled={outOfRange(shown.y, m)}
                      aria-pressed={m === shown.m}
                      onClick={() => {
                        setFocus(clamp(moveTo(focus, shown.y, m), min, max));
                        moveFocus.current = true;
                        setView("days");
                      }}
                      className={tile(m === shown.m)}
                    >
                      {month.slice(0, 3)}
                      <span className="sr-only">{month.slice(3)}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {view === "years" && (
              <>
                <p className="px-3 py-2 text-center font-display text-xl text-forest">Which year?</p>
                <div className="relative grid max-h-72 grid-cols-4 gap-1 overflow-y-auto overscroll-contain">
                  {years.map((y) => (
                    <button
                      key={y}
                      type="button"
                      data-here={y === shown.y ? "" : undefined}
                      aria-pressed={y === shown.y}
                      onClick={() => {
                        setFocus(clamp(moveTo(focus, y, shown.m), min, max));
                        moveFocus.current = true;
                        setView("months");
                      }}
                      className={tile(y === shown.y)}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </Shell>
  );
}
