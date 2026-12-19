// Copyright (C) 2026 Xxqwdi. SPDX-License-Identifier: GPL-3.0-or-later

const source = document.getElementById('source');
const result = document.getElementById('result');
const sourceLabel = document.getElementById('source-label');
const resultLabel = document.getElementById('result-label');
const statusLine = document.getElementById('status');

const CYRILLIC = {
  name: 'Кирилиця',
  lang: 'uk',
  convert,
  foreignLetters: /[ыэёъ]/i,
  warning: 'У тексті є російські літери (ы, э, ё, ъ). Вони лишилися без змін.',
};

const LATIN = {
  name: 'Latynycä',
  lang: 'uk-Latn',
  convert: convertBack,
  foreignLetters: /[qw]/i,
  warning: 'У тексті є літери q або w, яких немає в українській латиниці. Вони лишилися без змін.',
};

let from = CYRILLIC;
let to = LATIN;

function update() {
  result.value = from.convert(source.value);
  statusLine.textContent = from.foreignLetters.test(source.value) ? from.warning : '';
}

function swapDirection() {
  const text = result.value;
  [from, to] = [to, from];

  sourceLabel.textContent = from.name;
  resultLabel.textContent = to.name;
  source.lang = from.lang;
  result.lang = to.lang;

  source.value = text;
  source.scrollTop = 0;
  update();
  result.scrollTop = 0;
}

async function copyResult() {
  try {
    await navigator.clipboard.writeText(result.value);
    statusLine.textContent = 'Скопійовано.';
  } catch {
    result.focus();
    result.select();
    statusLine.textContent = 'Браузер не дав скопіювати. Текст виділено, скопіюй вручну.';
  }
}

function clearSource() {
  source.value = '';
  update();
  source.focus();
}

source.addEventListener('input', update);
document.getElementById('swap').addEventListener('click', swapDirection);
document.getElementById('copy').addEventListener('click', copyResult);
document.getElementById('clear').addEventListener('click', clearSource);

const ALPHABET = [
  ['a', 'а'], ['ä', 'я'], ['b', 'б'], ['c', 'ц'], ['ć', 'ць'],
  ['č', 'ч'], ['d', 'д'], ['ď', 'дь'], ['e', 'е'], ['ě', 'є'],
  ['f', 'ф'], ['g', 'ґ'], ['h', 'г'], ['i', 'і'], ['ï', 'ї'],
  ['j', 'й'], ['k', 'к'], ['l', 'л'], ['ľ', 'ль'], ['m', 'м'],
  ['n', 'н'], ['ń', 'нь'], ['o', 'о'], ['p', 'п'], ['r', 'р'],
  ['ŕ', 'рь'], ['s', 'с'], ['ś', 'сь'], ['š', 'ш'], ['ş', 'щ'],
  ['t', 'т'], ['ť', 'ть'], ['u', 'у'], ['ü', 'ю'], ['v', 'в'],
  ['x', 'х'], ['y', 'и'], ['z', 'з'], ['ź', 'зь'], ['ž', 'ж'],
];

function showAlphabet() {
  const table = document.getElementById('alphabet');

  for (const [latin, cyrillic] of ALPHABET) {
    const cell = document.createElement('div');
    const letter = document.createElement('b');
    letter.textContent = latin;
    cell.append(letter, cyrillic);
    table.append(cell);
  }
}

const REPOSITORY = '';
const LAYOUT_FILE = 'ua-latin.zip';

function findRepository() {
  if (REPOSITORY) return REPOSITORY;

  const { hostname, pathname } = location;
  if (!hostname.endsWith('.github.io')) return null;

  const owner = hostname.split('.')[0];
  const folder = pathname.split('/')[1];
  const isFolder = folder && !folder.includes('.');
  return `${owner}/${isFolder ? folder : hostname}`;
}

function showLayoutLink(repository) {
  const link = document.getElementById('layout-download');
  link.href = `https://github.com/${repository}/releases/latest/download/${LAYOUT_FILE}`;
  document.getElementById('layout').hidden = false;
}

async function checkLayoutRelease() {
  const repository = findRepository();
  if (!repository) return;

  try {
    const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`);
    if (response.status === 404) return;

    if (response.ok) {
      const release = await response.json();
      const hasLayout = release.assets.some((asset) => asset.name === LAYOUT_FILE);
      if (!hasLayout) return;
    }
  } catch {
  }

  showLayoutLink(repository);
}

update();
showAlphabet();
checkLayoutRelease();
