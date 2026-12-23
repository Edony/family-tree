/** Words as they are searched: small letters and no accents, so "helene" finds Hélène. */
export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
