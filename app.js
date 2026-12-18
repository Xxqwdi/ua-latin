const source = document.getElementById('source');
const result = document.getElementById('result');
const statusLine = document.getElementById('status');

function update() {
  result.value = convert(source.value);

  const hasRussianLetters = /[ыэёъ]/i.test(source.value);
  statusLine.textContent = hasRussianLetters
    ? 'У тексті є російські літери (ы, э, ё, ъ). Вони лишилися без змін.'
    : '';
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
