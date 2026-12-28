// Memory Verse Challenge masking, shared by the desktop card and the phone
// layout so both blank out exactly the same words.
// Blanks out every other word (keeps short words/punctuation-only tokens visible).

export interface MemoryVerseToken {
  word: string;
  /** true when the word is hidden; `length` sizes its blank (max 6). */
  blank: boolean;
  length: number;
}

export function memoryVerseTokens(text: string): MemoryVerseToken[] {
  return text.split(" ").map((word, i) => {
    const clean = word.replace(/[.,;:!]/g, "");
    const blank = clean.length > 3 && i % 2 === 1;
    return { word, blank, length: Math.min(clean.length, 6) };
  });
}

export function maskVerse(text: string): string {
  return memoryVerseTokens(text)
    .map((token) => (token.blank ? "▁".repeat(token.length) : token.word))
    .join(" ");
}
