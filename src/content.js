// ============================================================
// Bus Pintar - konten belajar (angka 1-10 & huruf A-Z bahasa Inggris)
// Setiap soal punya teks English + Indonesia. Bahasa default: English.
// Dua tingkat: 'santai' (3 pilihan, 1 soal/halte) dan 'tantangan'
// (4 pilihan, 2 soal/halte, jenis soal lebih sulit).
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
const SINGLE_WORD_ENTRIES = LETTER_WORDS.filter((w) => !/[\s-]/.test(w.word)); // untuk soal huruf yang hilang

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

export const DIFFS = {
  santai: {
    id: 'santai',
    label: { en: 'Easy', id: 'Santai' },
    desc: { en: '3 choices, 1 question per stop, with hints', id: '3 pilihan, 1 soal per halte, ada petunjuk' },
  },
  tantangan: {
    id: 'tantangan',
    label: { en: 'Challenge', id: 'Tantangan' },
    desc: { en: '4 choices, 2 questions per stop, harder question types, fewer hints', id: '4 pilihan, 2 soal per halte, jenis soal lebih sulit, petunjuk lebih sedikit' },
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
  while (out.length < n && guard++ < 400) {
    const v = pick(pool, rng);
    if (v !== exclude && !out.includes(v)) out.push(v);
  }
  return out;
}

// Pilihan angka: utamakan angka di dekat jawaban, lalu lengkapi bila kurang.
function numberOptions(answer, nearPool, opts, rng) {
  const need = opts - 1;
  const wrong = [];
  const add = (x) => { if (x >= 1 && x <= 10 && x !== answer && !wrong.includes(x) && wrong.length < need) wrong.push(x); };
  shuffle(nearPool, rng).forEach(add);
  shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng).forEach(add);
  return shuffle([answer, ...wrong], rng).map((v) => ({ key: String(v), big: String(v), small: NUMBER_WORDS[v] }));
}

// Pilihan huruf untuk jawaban berupa 1 huruf: utamakan huruf di sekitar jawaban.
function letterOptions(answer, nearPool, opts, rng) {
  const need = opts - 1;
  const wrong = [];
  const add = (x) => { if (x !== answer && !wrong.includes(x) && wrong.length < need) wrong.push(x); };
  shuffle(nearPool, rng).forEach(add);
  shuffle(ALL_LETTERS, rng).forEach(add);
  return shuffle([answer, ...wrong], rng).map((l) => ({ key: l, big: l, small: l.toLowerCase() }));
}

function neighbours(i, span = 3) {
  const out = [];
  for (let k = 1; k <= span; k++) {
    if (ALL_LETTERS[i - k]) out.push(ALL_LETTERS[i - k]);
    if (ALL_LETTERS[i + k]) out.push(ALL_LETTERS[i + k]);
  }
  return out;
}

// ---------- pembuat soal: ANGKA ----------
function makeCountingQuestion(rng, ctx) {
  const items = COUNT_ITEMS.filter((_, i) => !ctx.usedItems.has(i));
  const itemIdx = items.length ? COUNT_ITEMS.indexOf(pick(items, rng)) : Math.floor(rng() * COUNT_ITEMS.length);
  ctx.usedItems.add(itemIdx);
  const item = COUNT_ITEMS[itemIdx];
  const counts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => !ctx.usedCounts.has(n));
  const n = counts.length ? pick(counts, rng) : pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng);
  ctx.usedCounts.add(n);
  const word = NUMBER_WORDS[n];
  const options = numberOptions(n, [n - 1, n + 1, n + 2, n - 2, n + 3, n - 3], ctx.optionCount, rng);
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

function makeCountingSplitQuestion(rng, ctx) {
  const items = COUNT_ITEMS.filter((_, i) => !ctx.usedItems.has(i));
  const itemIdx = items.length ? COUNT_ITEMS.indexOf(pick(items, rng)) : Math.floor(rng() * COUNT_ITEMS.length);
  ctx.usedItems.add(itemIdx);
  const item = COUNT_ITEMS[itemIdx];
  const totals = [3, 4, 5, 6, 7, 8, 9, 10].filter((n) => !ctx.usedCounts.has(n));
  const n = totals.length ? pick(totals, rng) : 3 + Math.floor(rng() * 8);
  ctx.usedCounts.add(n);
  const a = 1 + Math.floor(rng() * (n - 1));
  const b = n - a;
  const word = NUMBER_WORDS[n];
  const options = numberOptions(n, [n - 1, n + 1, n + 2, n - 2, a, b], ctx.optionCount, rng);
  return {
    kind: 'angka', variant: 'countingSplit', n, item, groups: [a, b],
    prompt: { en: 'How many ' + item.plural + '?', id: 'Ada berapa ' + item.id + '?' },
    audio: { en: 'count_' + item.plural, id: 'count_' + item.en },
    visual: { type: 'count', split: true, emoji: item.emoji, groups: [a, b], count: n },
    options, answerKey: String(n),
    explain: { big: String(n), title: n + ' — ' + word, sub: a + ' + ' + b + ' = ' + n + ' · ' + word + ' ' + item.plural },
    praise: { en: cap(word) + '! ' + a + ' and ' + b + ' make ' + word + '!', id: cap(word) + '! ' + a + ' tambah ' + b + ' jadi ' + n + '!' },
    hint: {
      mode: 'count',
      text: { en: 'Count them all: ' + a + ' + ' + b + ' = ' + n + '!', id: 'Ayo hitung semua: ' + a + ' + ' + b + ' = ' + n + '!' },
    },
    review: { emoji: item.emoji, main: a + ' + ' + b + ' = ' + n, sub: word + ' ' + item.plural },
  };
}

function makeFindNumberQuestion(rng, ctx) {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => !ctx.usedCounts.has(n));
  const n = pool.length ? pick(pool, rng) : 1 + Math.floor(rng() * 10);
  ctx.usedCounts.add(n);
  const word = NUMBER_WORDS[n];
  const idWord = NUMBER_WORDS_ID[n];
  const options = numberOptions(n, [n - 1, n + 1, n + 2, n - 2, n + 3], ctx.optionCount, rng);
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

function makeNumberAfterQuestion(rng, ctx) {
  const cand = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !ctx.usedCounts.has(n + 1));
  const n = cand.length ? pick(cand, rng) : 1 + Math.floor(rng() * 9);
  const ans = n + 1;
  ctx.usedCounts.add(ans);
  const word = NUMBER_WORDS[n];
  const ansWord = NUMBER_WORDS[ans];
  const idWord = NUMBER_WORDS_ID[n];
  const idAns = NUMBER_WORDS_ID[ans];
  const options = numberOptions(ans, [n, n + 2, n - 1, n + 3], ctx.optionCount, rng);
  return {
    kind: 'angka', variant: 'numberAfter', n, answer: ans,
    prompt: { en: 'Which number comes after ' + word + '?', id: 'Angka berapa sesudah ' + idWord + '?' },
    audio: { en: 'after_num_' + word, id: 'after_num_' + word },
    visual: { type: 'seq', dir: 'after', num: n },
    options, answerKey: String(ans),
    explain: { big: String(ans), title: 'After ' + word + ': ' + ansWord + ' (' + ans + ')', sub: word + ' → ' + ansWord + ' · ' + idWord + ' → ' + idAns },
    praise: { en: 'Yes! After ' + word + ' comes ' + ansWord + '!', id: 'Benar! Sesudah ' + idWord + ' adalah ' + idAns + '!' },
    hint: {
      mode: 'say',
      text: { en: 'After ' + word + ' comes ' + ans + '!', id: 'Sesudah ' + idWord + ' adalah ' + ans + '!' },
      audio: { en: 'number_' + ansWord, id: 'number_' + ansWord },
      say: { en: ansWord + '.', id: idAns + '.' },
    },
    review: { emoji: '🔢', main: word + ' → ' + ansWord, sub: 'angka ' + ans },
  };
}

function makeNumberBeforeQuestion(rng, ctx) {
  const cand = [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => !ctx.usedCounts.has(n - 1));
  const n = cand.length ? pick(cand, rng) : 2 + Math.floor(rng() * 9);
  const ans = n - 1;
  ctx.usedCounts.add(ans);
  const word = NUMBER_WORDS[n];
  const ansWord = NUMBER_WORDS[ans];
  const idWord = NUMBER_WORDS_ID[n];
  const idAns = NUMBER_WORDS_ID[ans];
  const options = numberOptions(ans, [n, n - 2, n + 1, n - 3], ctx.optionCount, rng);
  return {
    kind: 'angka', variant: 'numberBefore', n, answer: ans,
    prompt: { en: 'Which number comes before ' + word + '?', id: 'Angka berapa sebelum ' + idWord + '?' },
    audio: { en: 'before_num_' + word, id: 'before_num_' + word },
    visual: { type: 'seq', dir: 'before', num: n },
    options, answerKey: String(ans),
    explain: { big: String(ans), title: 'Before ' + word + ': ' + ansWord + ' (' + ans + ')', sub: ansWord + ' ← ' + word + ' · ' + idAns + ' ← ' + idWord },
    praise: { en: 'Yes! Before ' + word + ' comes ' + ansWord + '!', id: 'Benar! Sebelum ' + idWord + ' adalah ' + idAns + '!' },
    hint: {
      mode: 'say',
      text: { en: 'Before ' + word + ' comes ' + ans + '!', id: 'Sebelum ' + idWord + ' adalah ' + ans + '!' },
      audio: { en: 'number_' + ansWord, id: 'number_' + ansWord },
      say: { en: ansWord + '.', id: idAns + '.' },
    },
    review: { emoji: '🔢', main: ansWord + ' ← ' + word, sub: 'angka ' + ans },
  };
}

// ---------- pembuat soal: HURUF ----------
function makeLetterStartQuestion(rng, ctx) {
  const pool = LETTER_WORDS.filter((w) => !ctx.usedLetters.has(w.letter));
  const entry = pool.length ? pick(pool, rng) : pick(LETTER_WORDS, rng);
  ctx.usedLetters.add(entry.letter);
  const L = entry.letter;
  const options = letterOptions(L, neighbours(ALL_LETTERS.indexOf(L)), ctx.optionCount, rng);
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
  const wordEntry = WORD_BY_LETTER[entry.letter];
  const L = entry.letter;
  const options = letterOptions(L, neighbours(ALL_LETTERS.indexOf(L)), ctx.optionCount, rng);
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

function makeLetterAfterQuestion(rng, ctx) {
  let cand = [];
  for (let i = 0; i < 25; i++) if (!ctx.usedLetters.has(ALL_LETTERS[i + 1])) cand.push(i);
  const i = cand.length ? pick(cand, rng) : Math.floor(rng() * 25);
  const L = ALL_LETTERS[i];
  const A = ALL_LETTERS[i + 1];
  ctx.usedLetters.add(A);
  const wordA = WORD_BY_LETTER[A].word;
  const idA = WORD_BY_LETTER[A].id;
  const options = letterOptions(A, neighbours(i + 1).concat([L]), ctx.optionCount, rng);
  return {
    kind: 'huruf', variant: 'letterAfter', letter: L, answer: A,
    prompt: { en: 'Which letter comes after ' + L + '?', id: 'Huruf apa sesudah ' + L + '?' },
    // EN: klip prompt + nama huruf; ID: satu klip kalimat penuh
    audio: { id: 'after_letter_' + L },
    audioSeq: { en: ['letter_after_prompt', 'letter_name_' + L] },
    visual: { type: 'seq', dir: 'after', letter: L },
    options, answerKey: A,
    explain: { big: A + ' ' + A.toLowerCase(), title: 'After ' + L + ': ' + A, sub: L + ' → ' + A + ' · ' + A + ' is for ' + wordA + ' (' + idA + ')' },
    praise: { en: 'Yes! After ' + L + ' comes ' + A + '! ' + A + ' is for ' + wordA + '!', id: 'Benar! Sesudah ' + L + ' adalah ' + A + '! ' + A + ' untuk ' + wordA + '!' },
    hint: {
      mode: 'say',
      text: { en: 'After ' + L + ' comes ' + A + '! ' + A + ' is for ' + wordA + '.', id: 'Sesudah ' + L + ' adalah ' + A + '! ' + A + ' untuk ' + wordA + '.' },
      audio: { en: 'hint_letter_' + A, id: 'hint_letter_' + A },
      say: { en: A + ' is for ' + wordA + '.', id: A + ' untuk ' + wordA + '.' },
    },
    review: { emoji: '🔤', main: L + ' → ' + A, sub: 'huruf ' + A },
  };
}

function makeLetterBeforeQuestion(rng, ctx) {
  let cand = [];
  for (let i = 1; i < 26; i++) if (!ctx.usedLetters.has(ALL_LETTERS[i - 1])) cand.push(i);
  const i = cand.length ? pick(cand, rng) : 1 + Math.floor(rng() * 25);
  const L = ALL_LETTERS[i];
  const A = ALL_LETTERS[i - 1];
  ctx.usedLetters.add(A);
  const wordA = WORD_BY_LETTER[A].word;
  const idA = WORD_BY_LETTER[A].id;
  const options = letterOptions(A, neighbours(i - 1).concat([L]), ctx.optionCount, rng);
  return {
    kind: 'huruf', variant: 'letterBefore', letter: L, answer: A,
    prompt: { en: 'Which letter comes before ' + L + '?', id: 'Huruf apa sebelum ' + L + '?' },
    audio: { id: 'before_letter_' + L },
    audioSeq: { en: ['letter_before_prompt', 'letter_name_' + L] },
    visual: { type: 'seq', dir: 'before', letter: L },
    options, answerKey: A,
    explain: { big: A + ' ' + A.toLowerCase(), title: 'Before ' + L + ': ' + A, sub: A + ' ← ' + L + ' · ' + A + ' is for ' + wordA + ' (' + idA + ')' },
    praise: { en: 'Yes! Before ' + L + ' comes ' + A + '! ' + A + ' is for ' + wordA + '!', id: 'Benar! Sebelum ' + L + ' adalah ' + A + '! ' + A + ' untuk ' + wordA + '!' },
    hint: {
      mode: 'say',
      text: { en: 'Before ' + L + ' comes ' + A + '! ' + A + ' is for ' + wordA + '.', id: 'Sebelum ' + L + ' adalah ' + A + '! ' + A + ' untuk ' + wordA + '.' },
      audio: { en: 'hint_letter_' + A, id: 'hint_letter_' + A },
      say: { en: A + ' is for ' + wordA + '.', id: A + ' untuk ' + wordA + '.' },
    },
    review: { emoji: '🔤', main: A + ' ← ' + L, sub: 'huruf ' + A },
  };
}

function makeMissingLetterQuestion(rng, ctx) {
  const pool = SINGLE_WORD_ENTRIES.filter((w) => !ctx.usedLetters.has(w.letter));
  const entry = pool.length ? pick(pool, rng) : pick(SINGLE_WORD_ENTRIES, rng);
  ctx.usedLetters.add(entry.letter);
  const upper = entry.word.toUpperCase();
  const idx = Math.floor(rng() * upper.length);
  const L = upper[idx];
  const display = upper.slice(0, idx) + '_' + upper.slice(idx + 1);
  const wrong = pickDistinct(ALL_LETTERS, L, ctx.optionCount - 1, rng);
  const options = shuffle([L, ...wrong], rng).map((l) => ({ key: l, big: l, small: l.toLowerCase() }));
  return {
    kind: 'huruf', variant: 'missingLetter', letter: L, entry,
    prompt: { en: 'Which letter is missing?', id: 'Huruf apa yang hilang?' },
    audio: { en: 'missing_letter_prompt', id: 'missing_letter_prompt' },
    visual: { type: 'missing', emoji: entry.emoji, display },
    options, answerKey: L,
    explain: { big: upper, title: L + ' is for ' + entry.word, sub: 'Missing letter: ' + L + ' · ' + upper + ' (' + entry.id + ')' },
    praise: { en: 'Yes! ' + L + ' is for ' + entry.word + '!', id: 'Benar! ' + L + ' untuk ' + entry.word + '!' },
    hint: {
      mode: 'none',
      text: { en: 'The missing letter is ' + L + '!', id: 'Huruf yang hilang adalah ' + L + '!' },
    },
    review: { emoji: entry.emoji, main: upper + ' · ' + L, sub: 'huruf ' + L },
  };
}

function makeNumberQuestion(rng, ctx) {
  if (!ctx.challenge) return rng() < 0.68 ? makeCountingQuestion(rng, ctx) : makeFindNumberQuestion(rng, ctx);
  const r = rng();
  if (r < 0.18) return makeCountingQuestion(rng, ctx);
  if (r < 0.42) return makeCountingSplitQuestion(rng, ctx);
  if (r < 0.58) return makeFindNumberQuestion(rng, ctx);
  if (r < 0.79) return makeNumberAfterQuestion(rng, ctx);
  return makeNumberBeforeQuestion(rng, ctx);
}

function makeLetterQuestion(rng, ctx) {
  if (!ctx.challenge) return rng() < 0.65 ? makeLetterStartQuestion(rng, ctx) : makeFindLetterQuestion(rng, ctx);
  const r = rng();
  if (r < 0.16) return makeLetterStartQuestion(rng, ctx);
  if (r < 0.32) return makeFindLetterQuestion(rng, ctx);
  if (r < 0.5) return makeLetterAfterQuestion(rng, ctx);
  if (r < 0.68) return makeLetterBeforeQuestion(rng, ctx);
  return makeMissingLetterQuestion(rng, ctx);
}

export function generateTrip(rng, mode = 'campur', totalStops = 5, options = {}) {
  const challenge = options.diff === 'tantangan';
  const perStop = challenge ? 2 : 1;
  const ctx = {
    usedItems: new Set(), usedCounts: new Set(), usedLetters: new Set(),
    optionCount: challenge ? 4 : 3, challenge,
  };
  const questions = [];
  const passengers = shuffle(PASSENGERS, rng);
  const stopKinds = mode === 'campur'
    ? shuffle(['angka', 'angka', 'huruf', 'huruf', pick(['angka', 'huruf'], rng)], rng)
    : null;
  for (let s = 0; s < totalStops; s++) {
    let kinds;
    if (mode === 'campur') {
      if (challenge) {
        // Mode campur tingkat tantangan: tiap halte dapat 1 soal angka + 1 soal huruf
        kinds = rng() < 0.5 ? ['angka', 'huruf'] : ['huruf', 'angka'];
      } else {
        const k = stopKinds[s % stopKinds.length];
        kinds = [k];
      }
    } else {
      kinds = Array.from({ length: perStop }, () => mode);
    }
    for (let p = 0; p < perStop; p++) {
      const kind = kinds[p] || mode;
      const q = kind === 'angka' ? makeNumberQuestion(rng, ctx) : makeLetterQuestion(rng, ctx);
      q.stopIndex = s;
      q.partIndex = p;
      q.partTotal = perStop;
      q.passenger = passengers[s % passengers.length];
      questions.push(q);
    }
  }
  return questions;
}
