# Panduan Edit Website Portofolio

Semua isi website ada di folder **`konten`**. File lain (`index.html`, `assets/...`) adalah tampilan dan tidak perlu disentuh.

| Yang mau diubah | File yang diedit |
|---|---|
| Nama, email, LinkedIn, teks di Beranda, halaman Tentang | `konten/profil.md` |
| Urutan proyek di Beranda, atau menyembunyikan proyek | `konten/daftar-proyek.md` |
| Isi satu proyek | `konten/proyek/<nama-proyek>.md` |
| Galeri render | `konten/galeri.md` |
| Foto dan render | folder `gambar/` |

## Cara edit di GitHub (lewat browser)

1. Buka repositori website-mu di github.com, lalu masuk ke file yang mau diubah.
2. Klik ikon pensil (**Edit this file**).
3. Ubah teksnya, lalu klik **Commit changes** dan **Commit changes** lagi.
4. Tunggu sekitar 1–2 menit, lalu muat ulang website-nya.

Kalau ada yang salah, buka tab **History** di file tersebut untuk melihat atau mengembalikan versi sebelumnya.

## Bagian atas file proyek

Setiap file proyek diawali blok di antara dua garis `---`:

```
---
judul: Nama proyek
ringkasan: Satu kalimat tentang proyek ini.
tahun: 2026
lokasi: Nama tempat
untuk: Klien atau pemberi tugas
program: Nama program (kalau ada)
peran: Peranmu
tim: Jumlah anggota tim
alat: Software yang dipakai
status: Status proyek
tag: Kata kunci 1, Kata kunci 2
sampul: gambar/nama-folder/nama-gambar.jpg
---
```

- Satu baris untuk satu keterangan, formatnya `nama: isi`.
- Baris yang tidak dipakai boleh dihapus.
- `sampul` adalah gambar yang tampil di kartu Beranda dan di bagian atas halaman proyek.

## Menulis isi

| Ditulis seperti ini | Hasilnya |
|---|---|
| `## Judul bagian` | Judul bagian |
| `**teks**` | **teks tebal** |
| `*teks*` | *teks miring* |
| `- poin` | Daftar berpoin |
| `[teks link](https://alamat.com)` | Link |
| `> kutipan` | Kotak kutipan |
| Baris kosong | Paragraf baru |

## Menambah gambar atau video

```
![Keterangan gambar](gambar/nama-folder/nama-file.jpg)
```

- Beberapa baris gambar yang **berurutan tanpa baris kosong** otomatis tampil sebagai grid.
- Gambar yang berdiri sendiri (diapit baris kosong) tampil lebar.
- Video pendek (.mp4) memakai cara yang sama dan diputar otomatis tanpa suara secara berulang. Usahakan ukurannya di bawah 10 MB.
- Untuk video panjang, unggah ke YouTube sebagai *Unlisted*, lalu tulis link YouTube-nya di baris tersendiri.

**Ukuran gambar:** sebelum diunggah, kecilkan dulu ke lebar sekitar 1920 px dan ukuran di bawah 1 MB. Bisa lewat situs seperti squoosh.app. Gambar besar membuat website lambat dibuka di HP.

**Nama file:** pakai huruf kecil dan tanda hubung, tanpa spasi. Contoh: `taman-desa-1.jpg`.

## Menambah proyek baru

1. Di folder `konten/proyek`, salin salah satu file proyek dan beri nama baru, misalnya `taman-kota.md`.
2. Ganti isinya.
3. Buat folder gambar baru, misalnya `gambar/taman-kota/`, lalu unggah gambarnya.
4. Di `konten/daftar-proyek.md`, tambahkan baris `- taman-kota` di urutan yang diinginkan.

## Melihat website di laptop sebelum diunggah

Jalankan perintah ini di PowerShell dari folder `website`, lalu buka `http://localhost:8123` di browser:

```
python -m http.server 8123
```

File `index.html` tidak bisa dibuka langsung dengan klik dua kali, karena browser memblokir pemuatan file konten.
