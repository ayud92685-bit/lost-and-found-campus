# 🔎 Lost & Found Campus

Aplikasi web untuk melaporkan barang hilang dan barang temuan di lingkungan kampus.

## Fitur
- Form laporan barang hilang / temuan
- Foto barang dari kamera langsung atau galeri
- Panel admin: cari, filter, tandai selesai, hapus laporan
- Statistik laporan dan unduh data JSON

## Teknologi
HTML, CSS, dan JavaScript murni. Data disimpan di `localStorage` browser.

## Konsep OOP: Inheritance
`BarangHilang` dan `BarangTemuan` mewarisi class induk `LaporanBarang`, lalu masing-masing menimpa (override) method `getBadgeClass()` dan `getBadgeText()`.

## Cara Menjalankan
Buka `index.html` di browser.

## Akun Admin (demo)
Username `admin`, password `admin123`.

## Keterbatasan
Ini proyek demo tanpa server. Laporan hanya tersimpan di browser yang dipakai untuk mengirimnya, dan login admin hanya simulasi di sisi klien.
