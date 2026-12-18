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

const AFTER_J = { я: 'a', ю: 'u', є: 'e' };

const CONSONANTS = 'бвгґджзклмнпрстфхцчшщ';
const APOSTROPHES = "'’ʼ`′‘";
const COMBINING_ACUTE = '\u0301';

function isLetter(char) {
  return /\p{L}/u.test(char);
}

function isUpper(char) {
  return /\p{Lu}/u.test(char);
}

function isConsonant(char) {
  return char !== '' && CONSONANTS.includes(char.toLowerCase());
}

function isAllCaps(text, index) {
  const previous = text[index - 1] ?? '';
  const next = text[index + 1] ?? '';

  if (!isUpper(text[index])) return false;
  if (isLetter(next)) return isUpper(next);
  if (isLetter(previous)) return isUpper(previous);

  const following = text.slice(index + 1, index + 12);
  return /^[\s,–—-]+\p{Lu}{2}/u.test(following);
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

    if (APOSTROPHES.includes(char) && isConsonant(previous) && /[яюєї]/i.test(next)) {
      continue;
    }

    if (lower in SOFT_CONSONANTS && next.toLowerCase() === 'ь') {
      result += matchCase(SOFT_CONSONANTS[lower]);
      i++;
      continue;
    }

    if (lower === 'ь') {
      result += COMBINING_ACUTE;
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
