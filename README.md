# 🚌 Bus Pintar

Game simulator bus 3D yang ramah anak untuk belajar **angka (1–10)** dan **huruf (A–Z)** bahasa Inggris, dengan teks bantuan bahasa Indonesia di setiap pertanyaan. Aplikasi **dua bahasa (English & Indonesia)** dengan **bahasa default English**.

Dibuat untuk Android memakai **Capacitor**, **Three.js**, dan **Sculta** (semua model 3D dibuat secara parametrik lewat Sculta). Suara pertanyaan, angka, huruf, dan pujian direkam dengan **Gemini Live 1 (Fola)** dan disertakan langsung di dalam aplikasi (offline).

---

## Cara main

1. Di menu utama pilih bahasa (**EN / ID**; default **EN**) dan mode belajar: **Numbers (1–10)**, **Letters (A–Z)**, atau **Mixed**.
2. Tekan **▶ Start Driving**. Bus berjalan otomatis di jalan 3 lajur.
3. Tekan tombol bulat **◀ / ▶** di kiri–kanan bawah (atau geser layar / tombol panah keyboard) untuk pindah lajur dan mengumpulkan ⭐ di jalan.
4. Saat mendekati halte, bus **parkir dan mengerem otomatis** di lajur kiri.
5. Seorang penumpang bertanya lewat suara dalam bahasa yang dipilih (baris utama = bahasa pilihan, baris bantuan = bahasa lainnya). Pilih jawaban yang benar dari 3 kartu:
   - **Benar** → konfeti, pujian, penumpang naik, dan +1 ⭐.
   - **Salah** → kartu bergetar dan diberi petunjuk (di soal menghitung, angka 1…n diputar berurutan sambil item menyala). Salah 2× akan memunculkan jawaban yang benar. Tidak pernah ada *game over*.
6. Setelah 5 halte, muncul ringkasan perjalanan: bintang yang didapat, jawaban benar, dan daftar materi yang dipelajari.
7. Kumpulkan ⭐ untuk membuka bus baru di menu **Choose Bus / Pilih Bus** (Si Ceria, Si Matahari 15 ⭐, Si Pelangi 40 ⭐).

Tombol **⏸** (atau tombol Esc / P di browser) untuk jeda, mengganti suara, atau kembali ke menu. Semua progres (bintang, bus, mode, suara, bahasa) tersimpan otomatis di perangkat.

### Jenis pertanyaan
| Mode | Contoh pertanyaan | Yang dilatih |
|---|---|---|
| Numbers / Angka | *How many apples?* / *Ada berapa apel?* (menghitung gambar), *Find number three.* / *Pilih angka tiga!* | berhitung & mendengar nama angka 1–10 |
| Letters / Huruf | *Which letter does "FISH" start with?*, *Find the letter B.* | bunyi awal kata & nama huruf A–Z |
| Mixed / Campur | gabungan keduanya (min. 2 angka + 2 huruf) | keduanya |

### Bahasa & suara
- **Default English**; tombol **EN / ID** di menu utama mengganti seluruh teks antarmuka, pilihan bahasa suara, dan bahasa pertanyaan utama. Pilihan bahasa disimpan di perangkat.
- **234 klip suara bawaan** di `public/audio/en/` (117) dan `public/audio/id/` (117) — MP3 mono 24 kHz, total ±3,3 MB, diputar lewat Web Audio API (`fetch` + `decodeAudioData`, tetap jalan offline di Android WebView). Semua suara pertanyaan, petunjuk huruf, hitungan angka, pujian, dan penutup perjalanan memakai klip Gemini Live — tidak ada lagi bagian yang bergantung pada TTS perangkat.
  - Daftar frasa tiap klip ada di `scripts/voice-lines.json`.
  - Jika klip tidak ditemukan, game otomatis memakai Text-to-Speech (plugin native Android / Web Speech API di browser) sebagai cadangan.
- Efek suara & musik latar disintesis dengan WebAudio (`src/sfx.js`), tanpa file audio.

---

## Isi folder

```
bus-pintar/
├─ index.html, src/           Aplikasi web (Three.js + UI)
│  ├─ content.js              Data & generator soal dua bahasa (angka, huruf, penumpang, pujian)
│  ├─ i18n.js                 Kamus teks antarmuka EN + ID
│  ├─ world.js                Dunia 3D: langit, jalan, bus, halte, bintang, pemandangan
│  ├─ main.js                 Alur permainan: nyetir, kuis, HUD, modal, simpan progres
│  ├─ sfx.js                  Efek suara & musik (disintesis WebAudio)
│  ├─ tts.js                  Pemutar klip suara bawaan + TTS native/browser (cadangan)
│  └─ style.css               Tampilan ramah anak
├─ public/audio/{en,id}/*.mp3 234 klip suara (Gemini Live 1, suara "Fola")
├─ public/models/*.glb        Hasil ekspor Sculta (dimuat saat game jalan)
├─ sculta/*.sculta            Sumber model 3D berparametrik (Sculta)
├─ preview/*.png              Pratinjau render tiap model
├─ scripts/build-assets.sh    Ekspor ulang semua model Sculta → GLB + pratinjau
├─ scripts/voice-lines.json   Manifest frasa untuk 234 klip suara
├─ docs/privacy.html          Kebijakan privasi (untuk Google Play)
├─ android/                   Proyek Android (Capacitor)
├─ capacitor.config.json
└─ README.md
```

### Model 3D (Sculta)
Semua aset 3D dibuat dengan [Sculta](https://github.com/) CLI (`sculta` 0.4.x) dari file `sculta/*.sculta`:

| Model | Isi |
|---|---|
| `bus.sculta` | Bus kota (23 bagian): badan, atap, kaca, roda, lampu, tulisan "BUS" timbul di depan, pintu di sisi kiri |
| `busstop.sculta` | Halte: atap, tiang, bangku, papan "BUS" |
| `tree / bush / house (3 varian) / building_a / building_b` | Pemandangan sekitar jalan |
| `star.sculta`, `cloud.sculta` | Bintang koleksi & awan |

Ekspor ulang semua aset (butuh `sculta` di `PATH`):

```bash
npm run assets:build
# atau: bash scripts/build-assets.sh
```

Perintah per model:
```bash
sculta eval --strict --scene --out public/models/bus.glb \
  --render preview/bus.png --size 480 --view iso sculta/bus.sculta
```

---

## Menjalankan di browser (pengembangan)

```bash
npm install
npm run dev        # buka http://localhost:5173
npm run build      # hasil produksi ke dist/
npm run preview    # pratinjau hasil build
```

---

## Membangun Android

Prasyarat: Node.js, Android SDK (platform 37, build-tools), Java 21 (Android Studio JBR).

```bash
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export ANDROID_HOME="$HOME/Library/Android/sdk"

npm run android:apk     # build web → cap sync → ./gradlew assembleDebug
# hasil: android/app/build/outputs/apk/debug/app-debug.apk
```

### Debug APK siap pasang
1. Aktifkan **Opsi Pengembang → Debugging USB** di HP, sambungkan via USB.
2. `adb install -r BusPintar-debug.apk`
3. Atau kirim file `BusPintar-debug.apk` ke HP lalu buka dari File Manager (izinkan "Instal aplikasi tidak dikenal").

### Rilis (AAB untuk Google Play)
Signing release memakai `android/key.properties` (tidak di-commit) dan keystore di luar repo:

```properties
# android/key.properties
storeFile=/path/ke/maybe/bus-pintar-release.jks
storePassword=...
keyAlias=bus-pintar
keyPassword=...
```

```bash
npm run android:sync
cd android && ./gradlew bundleRelease
# hasil: android/app/build/outputs/bundle/release/app-release.aab
```

Aplikasi berjalan **landscape**, **tanpa iklan**, **tanpa internet** (semua aset & suara lokal di dalam paket), tanpa akun, dan tidak meminta izin sensitif apa pun.

---

## Catatan teknis

- **Trik dunia:** bus selalu berada di dekat `z = 0` dan kamera; jalan, marka, pohon, rumah, bintang, dan halte yang "bergerak" berdasarkan jarak tempuh (`traveled`). Ini membuat dunia terasa panjang tanpa risiko bus keluar jalur.
- **Lajur:** 3 lajur di `x = -2.6, 0, +2.6`; halte di sisi kiri (`x = -5.9`), bus parkir di `x = -2.95` (lalu lintas kiri, pintu bus di kiri).
- **Perjalanan:** 5 halte di `p = 96, 188, 280, 372, 464` m; kecepatan jelajah 12,5 m/s; bus mengerem otomatis 26 m sebelum halte.
- **Penyimpanan:** `localStorage` kunci `buspintar_save_v1` → `{ stars, best, bus, mode, sound, trips, correctTotal, lang }` (`lang`: `'en'` default / `'id'`).
- **Bintang:** bintang di tengah jalan langsung masuk ke tabungan; +1 bintang setiap jawaban benar di halte.
- **Tes/debug:** di browser, `window.__busPintar` membuka `{ game, save, world, sfx, tts, ui }`.
- **Kunci klip suara:** `count_<plural>` (EN) / `count_<item>` (ID), `find_number_<one..ten>`, `letter_start_<A..Z>`, `find_letter_<A..Z>`, `hint_letter_<A..Z>`, `number_<one..ten>` (ID: satu..sepuluh), `praise_1..6`, `finish`.
