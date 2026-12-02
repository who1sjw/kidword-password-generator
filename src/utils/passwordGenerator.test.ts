import { describe, it, expect } from 'vitest';
import {
  generatePassword,
  LEET_MAP,
  COMPLEXITY_PRESETS,
  detectComplexityPreset,
} from './passwordGenerator';
import { KIDS_WORDS } from '../data/kidsWords';

describe('passwordGenerator', () => {
  it('uses a rich kid-friendly word list with unique lowercase words', () => {
    expect(KIDS_WORDS.length).toBeGreaterThanOrEqual(250);
    const unique = new Set(KIDS_WORDS);
    expect(unique.size).toBe(KIDS_WORDS.length);
    for (const word of KIDS_WORDS) {
      expect(word).toBe(word.toLowerCase());
      expect(/^[a-z]+$/.test(word)).toBe(true);
    }
  });

  it('connects the selected number of words with "-"', () => {
    for (let count = 2; count <= 8; count++) {
      const result = generatePassword({
        wordCount: count,
        includeUppercase: false,
        uppercaseStyle: 'first',
        includeNumbers: false,
      });
      expect(result.words).toHaveLength(count);
      expect(result.password.split('-')).toHaveLength(count);
      expect(result.password).toBe(result.password.toLowerCase());
      expect(/\d/.test(result.password)).toBe(false);
    }
  });

  it('replaces EXACTLY ONE character with a mapped digit when includeNumbers is true', () => {
    for (let i = 0; i < 500; i++) {
      const result = generatePassword({
        wordCount: 5,
        includeUppercase: true,
        uppercaseStyle: 'first',
        includeNumbers: true,
      });

      const digits = result.password.match(/\d/g) ?? [];
      expect(digits).toHaveLength(1);
      expect(result.substitution).not.toBeNull();

      if (result.substitution) {
        const { originalChar, replacementDigit, wordIndex, charIndex } = result.substitution;
        expect(LEET_MAP[originalChar.toLowerCase()]).toBe(replacementDigit);
        expect(result.words[wordIndex][charIndex]).toBe(replacementDigit);
      }
    }
  });

  it('preserves at least one uppercase letter when both uppercase and numbers are enabled', () => {
    for (let i = 0; i < 300; i++) {
      const result = generatePassword({
        wordCount: 4,
        includeUppercase: true,
        uppercaseStyle: 'first',
        includeNumbers: true,
      });

      expect(/[A-Z]/.test(result.password)).toBe(true);
      expect((result.password.match(/\d/g) ?? []).length).toBe(1);
    }
  });

  it('supports all uppercase styles', () => {
    const title = generatePassword({
      wordCount: 4,
      includeUppercase: true,
      uppercaseStyle: 'title',
      includeNumbers: false,
    });
    for (const w of title.words) {
      expect(w[0]).toBe(w[0].toUpperCase());
      expect(w.slice(1)).toBe(w.slice(1).toLowerCase());
    }

    const allUpper = generatePassword({
      wordCount: 4,
      includeUppercase: true,
      uppercaseStyle: 'all',
      includeNumbers: false,
    });
    expect(allUpper.password).toBe(allUpper.password.toUpperCase());

    const randomUpper = generatePassword({
      wordCount: 4,
      includeUppercase: true,
      uppercaseStyle: 'random',
      includeNumbers: false,
    });
    const capitalizedCount = randomUpper.words.filter((w) => /^[A-Z][a-z]*$/.test(w)).length;
    expect(capitalizedCount).toBe(1);
  });

  it('detects complexity presets accurately', () => {
    expect(detectComplexityPreset(COMPLEXITY_PRESETS.simple.options)).toBe('simple');
    expect(detectComplexityPreset(COMPLEXITY_PRESETS.standard.options)).toBe('standard');
    expect(detectComplexityPreset(COMPLEXITY_PRESETS.strong.options)).toBe('strong');
    expect(
      detectComplexityPreset({
        wordCount: 7,
        includeUppercase: true,
        uppercaseStyle: 'title',
        includeNumbers: true,
      }),
    ).toBe('custom');
  });
});
