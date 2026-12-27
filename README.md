# AroundPWT V3

Panduan independen Purwokerto dan sekitarnya. Edisi 27 Desember 2026.

## Buka tanpa instalasi

Ekstrak seluruh ZIP lalu buka `dist/index.html`. Pertahankan folder foto di sebelah file tersebut. Versi satu berkas bernama `AroundPWT-v3.html` sudah menyertakan semua foto. Keduanya bisa dijelajahi tanpa internet. Font web, sumber luar, peta jalan dan petunjuk arah menggunakan koneksi internet.

## Jalankan secara lokal

Gunakan Node.js 24 atau lebih baru. Perintah berikut tidak memerlukan paket npm tambahan.

```sh
node build.mjs
node preview.mjs
```

Buka http://127.0.0.1:4327/ untuk memuat peta jalan dari OpenStreetMap melalui Leaflet. Saat dibuka langsung dari berkas atau saat layanan peta tidak tersedia, situs menampilkan diagram titik. Lokasi pengguna memerlukan izin browser dan localhost atau HTTPS. Jarak dihitung garis lurus.

## Perbarui isi

- Data awal berada di `src/original.js`. Direktori tambahan menggunakan `src/cafes.json`, `stays.json`, `sights.json` dan `food2.json`. Pertahankan ID unik dan URL sumber yang bisa diperiksa.
- Berita, acara, panduan transportasi dan ide perjalanan ada di `src/content.js`. Lihat juga `src/refs.json` untuk rute, halte, kredit dan URL. Harga dan koordinat tambahan ada di `src/prices.json` dan `src/coords.json`.
- Data V3 ada di `src/around.json`. Urutan ID di `src/gallery.json` menentukan pemetaan foto ap500 dan seterusnya. Pertahankan urutannya.
- Ubah antarmuka di `src/guide.ts`, `src/features.ts`, `src/motion.css`, `src/guide.css` dan `src/template.html`. Jalankan `node build.mjs` untuk membuat ulang `dist`. Build pertama menyalin foto dari `dist/foto` ke `public/foto` jika folder tersebut belum ada. Setelah itu tambahkan foto baru di `public/foto`.
- Jalankan `node build.mjs --offline` untuk menghasilkan HTML mandiri di `outputs/`. Salin isi `dist` ke server statis untuk versi web.
- Untuk opsi Next.js dengan TypeScript dan Tailwind, gunakan `npm install` lalu `npm run dev` atau `npm run build` untuk ekspor ke `out`. Halaman awal Next.js memuat direktori yang sama melalui `public/guide.js`. Proses build statis menghapus anotasi TypeScript melalui Node. Pemeriksaan tipe Next.js mencakup folder app. Jalur Next.js belum teruji karena akses registry npm gagal.

## Batas penggunaan

Data diperbarui secara manual. Kabar Kota menyertakan tautan ke laporan asli, termasuk @sscpurwokerto dan @referensicafepwt. Cek ulang tarif, jam, status proyek dan acara ke pengelola. Daftar halte K3B hanya mencakup segmen yang tercantum pada sumber. Peta menampilkan 169 titik dari direktori dan fasilitas tambahan. Harga hanya tersedia untuk sebagian entri.

Favorit, anggaran, rencana perjalanan dan suntingan dari Kelola direktori disimpan di browser setempat melalui localStorage. Ekspor data JSON untuk mencadangkan hasil suntingan. Data lokal bisa hilang jika browser dibersihkan. Belum ada akun, sinkronisasi Supabase, atau panel admin bersama. Pilihan bahasa Inggris mencakup navigasi dan sebagian antarmuka. Artikel dan deskripsi lokal tetap berbahasa Indonesia.

Foto V2 berasal dari sumber yang dicantumkan pada detail tempat dan halaman Sumber dan kredit. Hak masing-masing foto tetap pada pemiliknya. Periksa lisensi, izin dan atribusi sebelum publikasi. Ganti aset yang belum diizinkan dengan foto milik sendiri atau berlisensi sesuai penggunaan.

## Catatan V3

Foto tambahan berawalan ap berasal dari pratinjau pencarian gambar sesi sebelumnya. Periksa kecocokan, kredit dan hak penggunaan sebelum publikasi. Data berupa arsip. Filter buka sekarang memakai WIB dan hanya membaca jadwal yang dapat diurai. Pencarian bus memakai nama halte yang sama persis dan mendukung maksimal satu transit. Diagram koridor menunjukkan urutan halte tanpa skala geografis.
