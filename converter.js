// Copyright (C) 2026 Xxqwdi. SPDX-License-Identifier: GPL-3.0-or-later

const LETTERS = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', ж: 'ž',
  з: 'z', и: 'y', і: 'i', ї: 'ï', й: 'j', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'x', ц: 'c', ч: 'č', ш: 'š', щ: 'ş',
};

const SOFT_CONSONANTS = {
  д: 'ď', т: 'ť', з: 'ź', с: 'ś', ц: 'ć', л: 'ľ', н: 'ń', р: 'ŕ',
};

const AFTER_CONSONANT = { я: 'ä', ю: 'ü', є: 'ě' };

const AFTER_SOFT_SIGN = { ...AFTER_CONSONANT, о: 'ö' };

const AFTER_J = { я: 'a', ю: 'u', є: 'e' };

const CONSONANTS = 'бвгґджзклмнпрстфхцчшщ';
const APOSTROPHES = "'’ʼ`′‘´";
const SENTENCE_END = /[.!?…]/;

function isLetter(char) {
  return /[\p{Lu}\p{Ll}]/u.test(char);
}

function isUpper(char) {
  return /\p{Lu}/u.test(char);
}

function isConsonant(char) {
  return char !== '' && CONSONANTS.includes(char.toLowerCase());
}

function findWord(words) {
  return words.find((word) => word.length > 1 || !isUpper(word));
}

function isAllCaps(text, index) {
  const stepBack = APOSTROPHES.includes(text[index - 1]) ? 2 : 1;
  const stepForward = APOSTROPHES.includes(text[index + 1]) ? 2 : 1;
  const previous = text[index - stepBack] ?? '';
  const next = text[index + stepForward] ?? '';

  if (!isUpper(text[index])) return false;
  if (isLetter(next)) return isUpper(next);
  if (isLetter(previous)) return isUpper(previous);

  const before = text.slice(Math.max(0, index - 60), index).split(SENTENCE_END).pop();
  const after = text.slice(index + 1, index + 61).split(SENTENCE_END)[0];
  const neighbours = [
    findWord((before.match(/[\p{Lu}\p{Ll}]+/gu) ?? []).reverse()),
    findWord(after.match(/[\p{Lu}\p{Ll}]+/gu) ?? []),
  ].filter(Boolean);

  return neighbours.length > 0 && neighbours.every((word) => word === word.toUpperCase());
}

function convert(input) {
  const text = input.normalize('NFC');
  let result = '';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const lower = char.toLowerCase();
    const previous = text[i - 1] ?? '';
    const next = text[i + 1] ?? '';
    const matchCase = (letter) => (char === lower ? letter : letter.toUpperCase());

    const canDropApostrophe = isConsonant(previous) || /[ьй]/i.test(previous);

    if (APOSTROPHES.includes(char) && canDropApostrophe && /[яюєїй]/i.test(next)) {
      continue;
    }

    if (lower in SOFT_CONSONANTS && next.toLowerCase() === 'ь') {
      result += matchCase(SOFT_CONSONANTS[lower]);
      i++;
      continue;
    }

    if (lower === 'ь') {
      if (!isConsonant(previous)) continue;

      const vowel = AFTER_SOFT_SIGN[next.toLowerCase()];
      if (vowel) {
        result += isUpper(next) ? vowel.toUpperCase() : vowel;
        i++;
      } else {
        result += matchCase('j');
      }
      continue;
    }

    if (lower in AFTER_CONSONANT) {
      if (isConsonant(previous)) {
        result += matchCase(AFTER_CONSONANT[lower]);
      } else {
        const vowel = AFTER_J[lower];
        result += matchCase('j') + (isAllCaps(text, i) ? vowel.toUpperCase() : vowel);
      }
      continue;
    }

    result += lower in LETTERS ? matchCase(LETTERS[lower]) : char;
  }

  return result;
}

const FROM_LATIN = {
  ...Object.fromEntries(Object.entries(LETTERS).map(([cyrillic, latin]) => [latin, cyrillic])),
  ...Object.fromEntries(Object.entries(AFTER_CONSONANT).map(([cyrillic, latin]) => [latin, cyrillic])),
};

const FROM_SOFT = Object.fromEntries(
  Object.entries(SOFT_CONSONANTS).map(([cyrillic, latin]) => [latin, cyrillic]),
);

const FROM_J = { a: 'я', u: 'ю', e: 'є' };

const ACUTE = '\u0301';

function separateStress(char) {
  const parts = char.normalize('NFD');
  const lower = char.toLowerCase();

  if (!parts.endsWith(ACUTE) || lower in FROM_SOFT) return char;
  return parts.slice(0, -1).normalize('NFC') + ACUTE;
}

function convertBack(input) {
  const text = [...input.normalize('NFC')].map(separateStress).join('');
  const isHard = (char) => isConsonant(FROM_LATIN[char.toLowerCase()] ?? '');
  const hasNoSoftPair = (char) => {
    const cyrillic = FROM_LATIN[char.toLowerCase()] ?? '';
    return isConsonant(cyrillic) && !(cyrillic in SOFT_CONSONANTS);
  };
  let result = '';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const lower = char.toLowerCase();
    const previous = text[i - 1] ?? '';
    const next = text[i + 1] ?? '';
    const matchCase = (letter) => (char === lower ? letter : letter.toUpperCase());

    if (lower in FROM_SOFT) {
      result += matchCase(FROM_SOFT[lower]) + (isAllCaps(text, i) ? 'Ь' : 'ь');
      continue;
    }

    if (lower === 'ö') {
      result += matchCase('ьо');
      continue;
    }

    if (lower === 'j') {
      const isSoftSign = hasNoSoftPair(previous) && !/[aueoiyï]/i.test(next);
      if (isSoftSign) {
        result += matchCase('ь');
        continue;
      }

      const vowel = FROM_J[next.toLowerCase()];
      if (vowel) {
        const afterSoftSign = previous.toLowerCase() === 'j' && hasNoSoftPair(text[i - 2] ?? '');
        if (isHard(previous) || afterSoftSign) result += "'";
        result += matchCase(vowel);
        i++;
        continue;
      }
    }

    if (lower === 'ï' && isHard(previous)) result += "'";

    result += lower in FROM_LATIN ? matchCase(FROM_LATIN[lower]) : char;
  }

  return result;
}
