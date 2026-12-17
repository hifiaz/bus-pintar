// ============================================================
// Bus Pintar - konten belajar (angka 1-10 & huruf A-Z bahasa Inggris)
// Setiap soal punya teks English + Indonesia. Bahasa default: English.
// ============================================================

export const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const NUMBER_WORDS_ID = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];

export const COUNT_ITEMS = [
  { emoji: '🍎', en: 'apple', plural: 'apples', id: 'apel' },
  { emoji: '⭐', en: 'star', plural: 'stars', id: 'bintang' },
  { emoji: '🎈', en: 'balloon', plural: 'balloons', id: 'balon' },
  { emoji: '🍪', en: 'cookie', plural: 'cookies', id: 'kue' },
  { emoji: '🍊', en: 'orange', plural: 'oranges', id: 'jeruk' },
  { emoji: '🚗', en: 'car', plural: 'cars', id: 'mobil' },
  { emoji: '⚽', en: 'ball', plural: 'balls', id: 'bola' },
  { emoji: '🦆', en: 'duck', plural: 'ducks', id: 'bebek' },
  { emoji: '🌸', en: 'flower', plural: 'flowers', id: 'bunga' },
  { emoji: '🐟', en: 'fish', plural: 'fish', id: 'ikan' },
  { emoji: '🧁', en: 'cupcake', plural: 'cupcakes', id: 'kue mangkuk' },
  { emoji: '🐸', en: 'frog', plural: 'frogs', id: 'katak' },
];

export const LETTER_WORDS = [
  { letter: 'A', word: 'Apple', emoji: '🍎', id: 'apel' },
  { letter: 'B', word: 'Ball', emoji: '⚽', id: 'bola' },
  { letter: 'C', word: 'Cat', emoji: '🐱', id: 'kucing' },
  { letter: 'D', word: 'Dog', emoji: '🐶', id: 'anjing' },
  { letter: 'E', word: 'Elephant', emoji: '🐘', id: 'gajah' },
  { letter: 'F', word: 'Fish', emoji: '🐟', id: 'ikan' },
  { letter: 'G', word: 'Grapes', emoji: '🍇', id: 'anggur' },
  { letter: 'H', word: 'House', emoji: '🏠', id: 'rumah' },
  { letter: 'I', word: 'Ice cream', emoji: '🍦', id: 'es krim' },
  { letter: 'J', word: 'Juice', emoji: '🧃', id: 'jus' },
  { letter: 'K', word: 'Key', emoji: '🔑', id: 'kunci' },
  { letter: 'L', word: 'Lion', emoji: '🦁', id: 'singa' },
  { letter: 'M', word: 'Moon', emoji: '🌙', id: 'bulan' },
  { letter: 'N', word: 'Nose', emoji: '👃', id: 'hidung' },
  { letter: 'O', word: 'Orange', emoji: '🍊', id: 'jeruk' },
  { letter: 'P', word: 'Pencil', emoji: '✏️', id: 'pensil' },
  { letter: 'Q', word: 'Queen', emoji: '👑', id: 'ratu' },
  { letter: 'R', word: 'Rainbow', emoji: '🌈', id: 'pelangi' },
  { letter: 'S', word: 'Sun', emoji: '☀️', id: 'matahari' },
  { letter: 'T', word: 'Tree', emoji: '🌳', id: 'pohon' },
  { letter: 'U', word: 'Umbrella', emoji: '☂️', id: 'payung' },
  { letter: 'V', word: 'Van', emoji: '🚐', id: 'van' },
  { letter: 'W', word: 'Watermelon', emoji: '🍉', id: 'semangka' },
  { letter: 'X', word: 'Xylophone', emoji: '🎵', id: 'xilofon' },
  { letter: 'Y', word: 'Yo-yo', emoji: '🪀', id: 'yoyo' },
  { letter: 'Z', word: 'Zebra', emoji: '🦓', id: 'zebra' },
];

const WORD_BY_LETTER = Object.fromEntries(LETTER_WORDS.map((w) => [w.letter, w]));
const ALL_LETTERS = LETTER_WORDS.map((w) => w.letter);

export const MODES = {
  angka: {
    id: 'angka', icon: '🔢',
    label: { en: 'Numbers', id: 'Angka' },
    sub: { en: '1 – 10', id: '1 – 10' },
    desc: { en: 'Learn numbers & counting in English', id: 'Belajar angka & berhitung dalam bahasa Inggris' },
  },
  huruf: {
    id: 'huruf', icon: '🔤',
    label: { en: 'Letters', id: 'Huruf' },
    sub: { en: 'A – Z', id: 'A – Z' },
    desc: { en: 'Learn letters & English words', id: 'Belajar huruf awal & kosakata bahasa Inggris' },
  },
  campur: {
    id: 'campur', icon: '🎲',
    label: { en: 'Mixed', id: 'Campur' },
    sub: { en: 'Numbers + Letters', id: 'Angka + Huruf' },
    desc: { en: 'A mix of numbers and letters', id: 'Campuran angka dan huruf' },
  },
};

export const PASSENGERS = [
  { emoji: '👧', name: { en: 'Sari', id: 'Sari' } },
  { emoji: '👦', name: { en: 'Budi', id: 'Budi' } },
  { emoji: '🧒', name: { en: 'Dito', id: 'Dito' } },
  { emoji: '👶', name: { en: 'Little One', id: 'Adik' } },
  { emoji: '👵', name: { en: 'Grandma', id: 'Nenek' } },
  { emoji: '👴', name: { en: 'Grandpa', id: 'Kakek' } },
  { emoji: '🧑', name: { en: 'Big Kid', id: 'Kakak' } },
  { emoji: '👩', name: { en: 'Mom', id: 'Ibu' } },
];

// Klip pujian (public/audio/<lang>/praise_1..6.mp3)
export const PRAISE = {
  en: ['Great job!', 'Awesome!', 'Well done!', 'You did it!', 'Super!', 'Excellent!'],
  id: ['Hebat!', 'Keren!', 'Bagus sekali!', 'Kamu berhasil!', 'Mantap!', 'Luar biasa!'],
};

// ---------- util ----------
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length) % arr.length];

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickDistinct(pool, exclude, n, rng) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const v = pick(pool, rng);
    if (v !== exclude && !out.includes(v)) out.push(v);
  }
  return out;
}

// ---------- pembuat soal ----------
function makeCountingQuestion(rng, ctx) {
  const items = COUNT_ITEMS.filter((_, i) => !ctx.usedItems.has(i));
  const itemIdx = items.length ? COUNT_ITEMS.indexOf(pick(items, rng)) : Math.floor(rng() * COUNT_ITEMS.length);
  ctx.usedItems.add(itemIdx);
  const item = COUNT_ITEMS[itemIdx];
  const counts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => !ctx.usedCounts.has(n));
  const n = counts.length ? pick(counts, rng) : pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng);
  ctx.usedCounts.add(n);
  const word = NUMBER_WORDS[n];
  const near = shuffle([n - 1, n + 1, n + 2, n - 2].filter((x) => x >= 1 && x <= 10), rng).slice(0, 2);
  while (near.length < 2) {
    const r = 1 + Math.floor(rng() * 10);
    if (r !== n && !near.includes(r)) near.push(r);
  }
  const options = shuffle([n, ...near], rng).map((v) => ({ key: String(v), big: String(v), small: NUMBER_WORDS[v] }));
  return {
    kind: 'angka', variant: 'counting', n, item,
    prompt: { en: 'How many ' + item.plural + '?', id: 'Ada berapa ' + item.id + '?' },
    audio: { en: 'count_' + item.plural, id: 'count_' + item.en },
    visual: { type: 'count', emoji: item.emoji, count: n },
    options, answerKey: String(n),
    explain: { big: String(n), title: n + ' — ' + word, sub: word + ' ' + item.plural + ' = ' + n + ' ' + item.id },
    praise: { en: cap(word) + '! Great job!', id: cap(word) + '! Hebat!' },
    hint: {
      mode: 'count',
      text: { en: 'Let’s count together: 1 to ' + n + '!', id: 'Ayo hitung bersama: 1 sampai ' + n + '!' },
    },
    review: { emoji: item.emoji, main: n + ' · ' + word, sub: word + ' ' + item.plural },
  };
}

function makeFindNumberQuestion(rng, ctx) {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => !ctx.usedCounts.has(n));
  const n = pool.length ? pick(pool, rng) : 1 + Math.floor(rng() * 10);
  ctx.usedCounts.add(n);
  const word = NUMBER_WORDS[n];
  const idWord = NUMBER_WORDS_ID[n];
  const wrong = pickDistinct([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], n, 2, rng);
  const options = shuffle([n, ...wrong], rng).map((v) => ({ key: String(v), big: String(v), small: '' }));
  return {
    kind: 'angka', variant: 'findNumber', n,
    prompt: { en: 'Find number ' + word + '.', id: 'Pilih angka ' + idWord + '!' },
    audio: { en: 'find_number_' + word, id: 'find_number_' + word },
    visual: { type: 'listen', emoji: '👂' },
    options, answerKey: String(n),
    explain: { big: String(n), title: cap(word) + ' = ' + n, sub: '"' + word + '" artinya ' + idWord + ' (' + n + ')' },
    praise: { en: 'Yes! ' + cap(word) + ' is ' + n + '. Great job!', id: 'Benar! ' + cap(word) + ' artinya ' + idWord + '!' },
    hint: {
      mode: 'none',
      text: { en: '"' + word + '" artinya ' + idWord + ' (' + n + ')', id: '"' + word + '" artinya ' + idWord + ' (' + n + ')' },
    },
    review: { emoji: '🔢', main: word + ' = ' + n, sub: 'angka ' + n },
  };
}

function makeLetterStartQuestion(rng, ctx) {
  const pool = LETTER_WORDS.filter((w) => !ctx.usedLetters.has(w.letter));
  const entry = pool.length ? pick(pool, rng) : pick(LETTER_WORDS, rng);
  ctx.usedLetters.add(entry.letter);
  const wrong = pickDistinct(ALL_LETTERS, entry.letter, 2, rng);
  const options = shuffle([entry.letter, ...wrong], rng).map((l) => ({ key: l, big: l, small: l.toLowerCase() }));
  const L = entry.letter;
  return {
    kind: 'huruf', variant: 'letterStart', letter: L, entry,
    prompt: {
      en: 'Which letter does "' + entry.word.toUpperCase() + '" start with?',
      id: 'Kata "' + entry.word + '" dimulai dengan huruf apa?',
    },
    audio: { en: 'letter_start_' + L, id: 'letter_start_' + L },
    speakText: 'Which letter does ' + entry.word + ' start with?',
    visual: { type: 'word', emoji: entry.emoji, word: entry.word },
    options, answerKey: L,
    explain: { big: L + ' ' + L.toLowerCase(), title: L + ' is for ' + entry.word, sub: L + ' untuk ' + entry.word + ' (' + entry.id + ')' },
    praise: { en: L + ' is for ' + entry.word + '! Great job!', id: 'Benar! ' + L + ' untuk ' + entry.word + ' (' + entry.id + ')!' },
    hint: {
      mode: 'say',
      text: { en: 'Listen again: ' + entry.word + '... ' + L + ' is for ' + entry.word + '!', id: 'Dengarkan lagi: ' + entry.word + '... ' + L + ' untuk ' + entry.word + '!' },
      audio: { en: 'hint_letter_' + L, id: 'hint_letter_' + L },
      say: { en: entry.word + '... ' + entry.word + '. ' + L + ' is for ' + entry.word + '.', id: entry.word + '... ' + L + ' untuk ' + entry.word + '.' },
    },
    review: { emoji: entry.emoji, main: L + ' is for ' + entry.word, sub: 'huruf ' + L },
  };
}

function makeFindLetterQuestion(rng, ctx) {
  const pool = LETTER_WORDS.filter((w) => !ctx.usedLetters.has(w.letter));
  const entry = pool.length ? pick(pool, rng) : pick(LETTER_WORDS, rng);
  ctx.usedLetters.add(entry.letter);
  const wrong = pickDistinct(ALL_LETTERS, entry.letter, 2, rng);
  const options = shuffle([entry.letter, ...wrong], rng).map((l) => ({ key: l, big: l, small: l.toLowerCase() }));
  const wordEntry = WORD_BY_LETTER[entry.letter];
  const L = entry.letter;
  return {
    kind: 'huruf', variant: 'findLetter', letter: L, entry: wordEntry,
    prompt: { en: 'Find the letter ' + L + '.', id: 'Pilih huruf ' + L + '!' },
    audio: { en: 'find_letter_' + L, id: 'find_letter_' + L },
    speakText: 'Find the letter ' + L + '.',
    visual: { type: 'listen', emoji: '👂' },
    options, answerKey: L,
    explain: { big: L + ' ' + L.toLowerCase(), title: L + ' is for ' + wordEntry.word, sub: L + ' untuk ' + wordEntry.word + ' (' + wordEntry.id + ')' },
    praise: { en: 'Yes! That’s ' + L + '! ' + L + ' is for ' + wordEntry.word + '!', id: 'Benar! Itu huruf ' + L + '. ' + L + ' untuk ' + wordEntry.word + '!' },
    hint: {
      mode: 'say',
      text: { en: 'The letter "' + L + '" is in ' + wordEntry.word + '! ' + L + ' is for ' + wordEntry.word + '.', id: 'Huruf "' + L + '" ada di kata ' + wordEntry.word + '! ' + L + ' untuk ' + wordEntry.word + '.' },
      audio: { en: 'hint_letter_' + L, id: 'hint_letter_' + L },
      say: { en: L + '. ' + L + ' is for ' + wordEntry.word + '.', id: L + '. ' + L + ' untuk ' + wordEntry.word + '.' },
    },
    review: { emoji: wordEntry.emoji, main: L + ' is for ' + wordEntry.word, sub: 'huruf ' + L },
  };
}

function makeNumberQuestion(rng, ctx) {
  return rng() < 0.68 ? makeCountingQuestion(rng, ctx) : makeFindNumberQuestion(rng, ctx);
}

function makeLetterQuestion(rng, ctx) {
  return rng() < 0.65 ? makeLetterStartQuestion(rng, ctx) : makeFindLetterQuestion(rng, ctx);
}

export function generateTrip(rng, mode = 'campur', totalStops = 5) {
  const ctx = { usedItems: new Set(), usedCounts: new Set(), usedLetters: new Set() };
  const questions = [];
  let kind = mode === 'campur' ? (rng() < 0.5 ? 'angka' : 'huruf') : mode;
  if (mode === 'campur') {
    // pastikan selalu ada minimal 2 angka & 2 huruf dalam 5 halte
    const pattern = shuffle(['angka', 'angka', 'huruf', 'huruf', pick(['angka', 'huruf'], rng)], rng);
    for (let i = 0; i < totalStops; i++) {
      const k = pattern[i % pattern.length];
      questions.push(k === 'angka' ? makeNumberQuestion(rng, ctx) : makeLetterQuestion(rng, ctx));
    }
  } else {
    for (let i = 0; i < totalStops; i++) {
      questions.push(kind === 'angka' ? makeNumberQuestion(rng, ctx) : makeLetterQuestion(rng, ctx));
    }
  }
  const passengers = shuffle(PASSENGERS, rng);
  questions.forEach((q, i) => { q.passenger = passengers[i % passengers.length]; });
  return questions;
}
