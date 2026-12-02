import { KIDS_WORDS } from '../data/kidsWords';

export type UppercaseStyle = 'first' | 'title' | 'random' | 'all';
export type ComplexityPreset = 'simple' | 'standard' | 'strong' | 'custom';
export type StrengthLevel = 'weak' | 'fair' | 'good' | 'strong';

export interface PasswordOptions {
  wordCount: number;
  includeUppercase: boolean;
  uppercaseStyle: UppercaseStyle;
  includeNumbers: boolean;
  separator?: string;
}

export interface LeetSubstitution {
  wordIndex: number;
  charIndex: number;
  originalChar: string;
  replacementDigit: string;
  originalWord: string;
  transformedWord: string;
}

export interface GeneratedPassword {
  password: string;
  words: string[];
  rawWords: string[];
  substitution: LeetSubstitution | null;
  entropyBits: number;
  strength: StrengthLevel;
}

export const LEET_MAP: Readonly<Record<string, string>> = {
  o: '0',
  l: '1',
  i: '1',
  e: '3',
  a: '4',
  z: '2',
  s: '5',
  t: '7',
  b: '8',
  g: '9',
};

export const LEET_RULES_DISPLAY: ReadonlyArray<{ letters: string; digit: string }> = [
  { letters: 'o', digit: '0' },
  { letters: 'l / i', digit: '1' },
  { letters: 'z', digit: '2' },
  { letters: 'e', digit: '3' },
  { letters: 'a', digit: '4' },
  { letters: 's', digit: '5' },
  { letters: 't', digit: '7' },
  { letters: 'b', digit: '8' },
  { letters: 'g', digit: '9' },
];

export const COMPLEXITY_PRESETS: Record<
  Exclude<ComplexityPreset, 'custom'>,
  { label: string; description: string; options: PasswordOptions }
> = {
  simple: {
    label: 'Simple',
    description: '3 lowercase words',
    options: {
      wordCount: 3,
      includeUppercase: false,
      uppercaseStyle: 'first',
      includeNumbers: false,
      separator: '-',
    },
  },
  standard: {
    label: 'Standard',
    description: '4 words, uppercase & 1 number',
    options: {
      wordCount: 4,
      includeUppercase: true,
      uppercaseStyle: 'first',
      includeNumbers: true,
      separator: '-',
    },
  },
  strong: {
    label: 'Strong',
    description: '5 words, uppercase & 1 number',
    options: {
      wordCount: 5,
      includeUppercase: true,
      uppercaseStyle: 'first',
      includeNumbers: true,
      separator: '-',
    },
  },
};

export const MIN_WORD_COUNT = 2;
export const MAX_WORD_COUNT = 8;

/**
 * Cryptographically secure uniform random integer in [0, max).
 * Uses rejection sampling to eliminate modulo bias.
 */
export function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0) {
    throw new Error(`max must be a positive integer, received ${max}`);
  }
  if (max === 1) return 0;

  const uint32Max = 0x100000000;
  const limit = uint32Max - (uint32Max % max);
  const buffer = new Uint32Array(1);

  let value: number;
  do {
    globalThis.crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);

  return value % max;
}

function capitalizeWord(word: string): string {
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function hasReplaceableChar(word: string): boolean {
  for (let i = 0; i < word.length; i++) {
    if (word[i].toLowerCase() in LEET_MAP) {
      return true;
    }
  }
  return false;
}

function countUppercaseLetters(words: string[]): number {
  let count = 0;
  for (const word of words) {
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      if (ch >= 'A' && ch <= 'Z') {
        count++;
      }
    }
  }
  return count;
}

function isUppercaseLetter(ch: string): boolean {
  return ch >= 'A' && ch <= 'Z';
}

function pickUniqueWords(
  wordCount: number,
  wordPool: readonly string[],
  requireReplaceable: boolean,
): string[] {
  const pool = [...wordPool];
  const selected: string[] = [];

  for (let i = 0; i < wordCount && pool.length > 0; i++) {
    const idx = secureRandomInt(pool.length);
    selected.push(pool[idx]);
    pool.splice(idx, 1);
  }

  // Ensure at least one word contains a replaceable character when numbers are enabled
  if (requireReplaceable && !selected.some(hasReplaceableChar)) {
    const replaceablePool = pool.filter(hasReplaceableChar);
    if (replaceablePool.length > 0) {
      const replacementWord = replaceablePool[secureRandomInt(replaceablePool.length)];
      const replaceIndex = secureRandomInt(selected.length);
      selected[replaceIndex] = replacementWord;
    }
  }

  return selected;
}

function applyCasing(
  rawWords: string[],
  includeUppercase: boolean,
  uppercaseStyle: UppercaseStyle,
): string[] {
  if (!includeUppercase) {
    return rawWords.map((w) => w.toLowerCase());
  }

  switch (uppercaseStyle) {
    case 'first':
      return rawWords.map((w, idx) => (idx === 0 ? capitalizeWord(w) : w.toLowerCase()));
    case 'title':
      return rawWords.map((w) => capitalizeWord(w));
    case 'random': {
      const targetIdx = secureRandomInt(rawWords.length);
      return rawWords.map((w, idx) => (idx === targetIdx ? capitalizeWord(w) : w.toLowerCase()));
    }
    case 'all':
      return rawWords.map((w) => w.toUpperCase());
  }
}

function applySingleLeetSubstitution(
  words: string[],
  preserveUppercase: boolean,
): { words: string[]; substitution: LeetSubstitution | null } {
  const allCandidates: Array<{ wordIndex: number; charIndex: number }> = [];

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    const word = words[wIdx];
    for (let cIdx = 0; cIdx < word.length; cIdx++) {
      if (word[cIdx].toLowerCase() in LEET_MAP) {
        allCandidates.push({ wordIndex: wIdx, charIndex: cIdx });
      }
    }
  }

  if (allCandidates.length === 0) {
    return { words: [...words], substitution: null };
  }

  let candidates = allCandidates;

  // If uppercase is enabled and there's only 1 uppercase letter in the entire passphrase,
  // avoid replacing that sole uppercase letter so the uppercase requirement stays satisfied.
  if (preserveUppercase && countUppercaseLetters(words) === 1) {
    const safeCandidates = allCandidates.filter(
      ({ wordIndex, charIndex }) => !isUppercaseLetter(words[wordIndex][charIndex]),
    );
    if (safeCandidates.length > 0) {
      candidates = safeCandidates;
    }
  }

  const chosen = candidates[secureRandomInt(candidates.length)];
  const originalWord = words[chosen.wordIndex];
  const originalChar = originalWord[chosen.charIndex];
  const replacementDigit = LEET_MAP[originalChar.toLowerCase()];

  const transformedWord =
    originalWord.slice(0, chosen.charIndex) +
    replacementDigit +
    originalWord.slice(chosen.charIndex + 1);

  const nextWords = [...words];
  nextWords[chosen.wordIndex] = transformedWord;

  return {
    words: nextWords,
    substitution: {
      wordIndex: chosen.wordIndex,
      charIndex: chosen.charIndex,
      originalChar,
      replacementDigit,
      originalWord,
      transformedWord,
    },
  };
}

export function estimateEntropyBits(
  options: PasswordOptions,
  wordPoolSize: number = KIDS_WORDS.length,
  candidateCount: number = 1,
): number {
  const count = Math.max(MIN_WORD_COUNT, Math.min(MAX_WORD_COUNT, Math.round(options.wordCount)));
  // Sampling without replacement: log2(P(N, k))
  let bits = 0;
  for (let i = 0; i < count; i++) {
    bits += Math.log2(Math.max(1, wordPoolSize - i));
  }

  if (options.includeUppercase && options.uppercaseStyle === 'random') {
    bits += Math.log2(count);
  }

  if (options.includeNumbers && candidateCount > 1) {
    bits += Math.log2(candidateCount);
  }

  return Math.round(bits * 10) / 10;
}

export function getStrengthLevel(entropyBits: number): StrengthLevel {
  if (entropyBits < 28) return 'weak';
  if (entropyBits < 38) return 'fair';
  if (entropyBits < 48) return 'good';
  return 'strong';
}

export function generatePassword(
  options: PasswordOptions,
  wordPool: readonly string[] = KIDS_WORDS,
): GeneratedPassword {
  const wordCount = Math.max(
    MIN_WORD_COUNT,
    Math.min(MAX_WORD_COUNT, Math.round(options.wordCount)),
  );
  const separator = options.separator ?? '-';

  const rawWords = pickUniqueWords(wordCount, wordPool, options.includeNumbers);
  const casedWords = applyCasing(rawWords, options.includeUppercase, options.uppercaseStyle);

  let finalWords = casedWords;
  let substitution: LeetSubstitution | null = null;
  let candidateCount = 1;

  if (options.includeNumbers) {
    candidateCount = casedWords.reduce((sum, word) => {
      let c = 0;
      for (const ch of word) {
        if (ch.toLowerCase() in LEET_MAP) c++;
      }
      return sum + c;
    }, 0);

    const result = applySingleLeetSubstitution(casedWords, options.includeUppercase);
    finalWords = result.words;
    substitution = result.substitution;
  }

  const entropyBits = estimateEntropyBits(
    { ...options, wordCount },
    wordPool.length,
    candidateCount,
  );

  return {
    password: finalWords.join(separator),
    words: finalWords,
    rawWords,
    substitution,
    entropyBits,
    strength: getStrengthLevel(entropyBits),
  };
}

export function detectComplexityPreset(options: PasswordOptions): ComplexityPreset {
  for (const [key, preset] of Object.entries(COMPLEXITY_PRESETS) as Array<
    [Exclude<ComplexityPreset, 'custom'>, (typeof COMPLEXITY_PRESETS)['simple']]
  >) {
    const p = preset.options;
    const sameCount = options.wordCount === p.wordCount;
    const sameUpper = options.includeUppercase === p.includeUppercase;
    const sameStyle = !options.includeUppercase || options.uppercaseStyle === p.uppercaseStyle;
    const sameNum = options.includeNumbers === p.includeNumbers;

    if (sameCount && sameUpper && sameStyle && sameNum) {
      return key;
    }
  }
  return 'custom';
}
