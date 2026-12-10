/*
 * A ZIP file made in the browser, with nothing compressed: photos and videos are compressed already, so this keeps it
 * small and fast. Names may hold any letter; the folders come from the slashes in them.
 */

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

const table = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** The date and time as ZIP writes them */
function dosTime(when: Date): [number, number] {
  return [
    (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1),
    ((when.getFullYear() - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate(),
  ];
}

export function makeZip(entries: ZipEntry[]): Blob {
  const encoder = new TextEncoder();
  const [time, date] = dosTime(new Date());
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const path = encoder.encode(name);
    const crc = crc32(data);
    // The fields both headers share: version, UTF-8 names, stored, time, date, checksum, sizes, name length
    const shared = (view: DataView, at: number) => {
      view.setUint16(at, 20, true);
      view.setUint16(at + 2, 0x0800, true);
      view.setUint16(at + 4, 0, true);
      view.setUint16(at + 6, time, true);
      view.setUint16(at + 8, date, true);
      view.setUint32(at + 10, crc, true);
      view.setUint32(at + 14, data.length, true);
      view.setUint32(at + 18, data.length, true);
      view.setUint16(at + 22, path.length, true);
    };

    const local = new Uint8Array(30 + path.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    shared(localView, 4);
    local.set(path, 30);
    parts.push(local, data);

    const entry = new Uint8Array(46 + path.length);
    const entryView = new DataView(entry.buffer);
    entryView.setUint32(0, 0x02014b50, true);
    entryView.setUint16(4, 20, true);
    shared(entryView, 6);
    entryView.setUint32(42, offset, true);
    entry.set(path, 46);
    central.push(entry);

    offset += local.length + data.length;
  }

  const size = central.reduce((sum, entry) => sum + entry.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, size, true);
  endView.setUint32(16, offset, true);

  return new Blob([...parts, ...central, end] as BlobPart[], { type: "application/zip" });
}
