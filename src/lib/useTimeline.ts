"use client";

import { useMemo, useState } from "react";
import { memories, people } from "@/data/family";
import { groupByDecade } from "@/lib/memories";

/**
 * Shared behaviour for the three timeline designs: switch between the whole
 * family and one person, and get the memories grouped by decade and year.
 * Only the state lives here. Each concept draws its own controls.
 */
export function useTimeline() {
  const [personId, setPersonId] = useState<string | null>(null);

  const decades = useMemo(() => {
    const list = personId
      ? memories.filter((m) => m.peopleIds.includes(personId) || m.authorId === personId)
      : memories;
    return groupByDecade(list);
  }, [personId]);

  const years = decades.flatMap((d) => d.years.map((y) => y.year));
  const count = decades.reduce(
    (sum, d) => sum + d.years.reduce((s, y) => s + y.memories.length, 0),
    0,
  );
  const person = people.find((p) => p.id === personId) ?? null;

  return {
    /** null means "whole family". */
    personId,
    person,
    setPersonId,
    showWholeFamily: () => setPersonId(null),
    decades,
    years,
    count,
  };
}
