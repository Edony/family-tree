"use client";

import { family, getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { todayHere } from "@/features/members/members-data";
import { formatDate, formatWhen, yearOf } from "@/lib/dates";
import { makeZip, type ZipEntry } from "@/lib/zip";

/*
 * A member's copy of everything they can see, while there is no back end: made in the browser from the sample.
 * A ZIP with a folder for each memory, holding its words, photos and video, and a page that opens them all.
 */

const memories = [...family.memories].sort((a, b) => a.eventDate.localeCompare(b.eventDate));

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (sign) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[sign] ?? sign);

/** A name a folder or file can have on any computer */
const safe = (text: string) =>
  text
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const nameOf = (id: string) => {
  const person = getPerson(id);
  return person ? `${person.firstName} ${person.lastName}` : "Someone";
};

/** "17 May 1964 · Whitstable" */
const whenAndWhere = (memory: Memory) =>
  [formatWhen(memory.eventDate, memory.dateKnown), memory.place].filter(Boolean).join(" · ");

/** "With Eleanor Bennett · Added by Clara Bennett" */
function byline(memory: Memory) {
  const others = memory.people.filter((id) => id !== memory.addedBy).map(nameOf);
  return [others.length ? `With ${others.join(", ")}` : "", `Added by ${nameOf(memory.addedBy)}`]
    .filter(Boolean)
    .join(" · ");
}

const folderOf = (memory: Memory) => `memories/${memory.eventDate} ${safe(memory.title)}`;
const extension = (src: string) => src.slice(src.lastIndexOf("."));
const photosOf = (memory: Memory) => [memory.photo, ...(memory.photos ?? [])].filter((photo) => photo !== undefined);

const photoAt = (memory: Memory, at: number) =>
  `${folderOf(memory)}/Photo ${at + 1}${extension(photosOf(memory)[at].src)}`;
const videoAt = (memory: Memory) => `${folderOf(memory)}/${memory.video!.name}`;

const style = `
  :root{--ink:#2b2620;--soft:#6b6157;--line:#e4dccf;--paper:#fbf8f2;--forest:#2f4a3a}
  *{box-sizing:border-box}
  body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
  main{max-width:52rem;margin:0 auto;padding:3rem 1.5rem 5rem}
  h1,h2,h3{font-family:Georgia,"Times New Roman",serif;font-weight:400;color:var(--forest);line-height:1.2}
  h1{font-size:3rem;margin:0}
  .cover p{color:var(--soft);margin:.4rem 0 0}
  h2{font-size:1.9rem;margin:3.5rem 0 1rem;padding-bottom:.4rem;border-bottom:2px solid var(--line)}
  table{width:100%;border-collapse:collapse;font-size:.95rem}
  th{text-align:left;font-weight:600;color:var(--soft);padding:.5rem .6rem;border-bottom:2px solid var(--line)}
  td{padding:.55rem .6rem;border-bottom:1px solid var(--line);vertical-align:top}
  td:last-child,th:last-child{text-align:right}
  a{color:var(--forest)}
  article{padding:1.5rem 0;border-bottom:1px solid var(--line)}
  article h3{font-size:1.5rem;margin:.1rem 0 .3rem}
  .when{color:var(--soft);font-size:.95rem;margin:0}
  .who{color:var(--soft);font-size:.95rem;margin:0 0 .8rem}
  .tag{display:inline-block;margin-left:.5rem;padding:0 .5rem;border-radius:1rem;background:var(--line);font-size:.8rem}
  .text p{margin:0 0 .7rem}
  .photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:.6rem;margin-top:.8rem}
  .photos img{width:100%;height:auto;border-radius:.4rem;display:block}
  .photos:has(> :only-child){grid-template-columns:minmax(0,30rem)}
  video{width:100%;max-width:28rem;margin-top:.8rem;border-radius:.4rem}
`;

/** The page that opens everything: a cover, a table of contents, then the memories, a decade at a time. */
function page(): string {
  const years = memories.map((memory) => yearOf(memory.eventDate));
  const contents = memories
    .map(
      (memory) => `<tr>
        <td>${escape(formatWhen(memory.eventDate, memory.dateKnown, true))}</td>
        <td><a href="#${memory.id}">${escape(memory.title)}</a></td>
        <td>${escape(memory.place ?? "")}</td>
        <td>${escape(nameOf(memory.addedBy))}</td>
        <td>${photosOf(memory).length || ""}</td>
      </tr>`,
    )
    .join("");

  let decade = 0;
  const body = memories
    .map((memory) => {
      const now = Math.floor(yearOf(memory.eventDate) / 10) * 10;
      const heading = now !== decade ? `<h2 class="decade">${(decade = now)}s</h2>` : "";
      const photos = photosOf(memory)
        .map((photo, at) => `<img src="${escape(photoAt(memory, at))}" alt="${escape(photo.alt)}">`)
        .join("");
      const video = memory.video ? `<video controls src="${escape(videoAt(memory))}"></video>` : "";
      return `${heading}<article id="${memory.id}">
        <p class="when">${escape(whenAndWhere(memory))}</p>
        <h3>${escape(memory.title)}${memory.privacy === "me" ? '<span class="tag">Only you</span>' : ""}</h3>
        <p class="who">${escape(byline(memory))}</p>
        <div class="text">${memory.text
          .split(/\n{2,}/)
          .map((part) => `<p>${escape(part)}</p>`)
          .join("")}</div>
        ${photos && `<div class="photos">${photos}</div>`}${video}
      </article>`;
    })
    .join("");

  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
    <title>${escape(family.name)}</title><style>${style}</style><main>
    <header class="cover"><h1>${escape(family.name)}</h1>
      <p>${memories.length} memories, ${Math.min(...years)} to ${Math.max(...years)}</p>
      <p>A copy made on ${formatDate(todayHere())}</p></header>
    <section class="contents"><h2>Contents</h2><table>
      <thead><tr><th>When</th><th>Memory</th><th>Place</th><th>Added by</th><th>Photos</th></tr></thead>
      <tbody>${contents}</tbody></table></section>
    ${body}</main></html>`;
}

const bytes = (src: string) =>
  fetch(src)
    .then((answer) => answer.arrayBuffer())
    .then((buffer) => new Uint8Array(buffer));

function save(blob: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/** A memory's words, in its folder, so it can be read without the page. */
function about(memory: Memory): string {
  return [memory.title, whenAndWhere(memory), byline(memory), "", memory.text, ""].join("\r\n");
}

/** The ZIP: "Start here.html", and a folder for each memory with its words, photos and video. */
export async function downloadZip() {
  const root = safe(family.name);
  const encoder = new TextEncoder();
  const files: Promise<ZipEntry>[] = memories.flatMap((memory) => [
    Promise.resolve({ name: `${root}/${folderOf(memory)}/About this memory.txt`, data: encoder.encode(about(memory)) }),
    ...photosOf(memory).map(async (photo, at) => ({
      name: `${root}/${photoAt(memory, at)}`,
      data: await bytes(photo.src),
    })),
    ...(memory.video ? [bytes(memory.video.src).then((data) => ({ name: `${root}/${videoAt(memory)}`, data }))] : []),
  ]);
  const start = { name: `${root}/Start here.html`, data: encoder.encode(page()) };
  save(makeZip([start, ...(await Promise.all(files))]), `${root}.zip`);
}
