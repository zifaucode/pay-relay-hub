<div align="center">
  <img src="src/assets/images/logo_transparent.png" width="180" alt="Pay Relay Hub Logo">
  
  # Pay Relay Hub
  
  **Aplikasi Android Peringkas Notifikasi & Webhook Relay yang Kuat, Aman, dan Real-Time.**

  [![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
  [![Android](https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://developer.android.com/)
  [![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
  [![Status](https://img.shields.io/badge/Status-Active-success.svg?style=for-the-badge)]()
</div>

---

<p align="center">
  <img src="img-show/showoff.png" width="800" alt="Pay Relay Hub Showcase">
</p>

**Pay Relay Hub** adalah solusi aplikasi Android berbasis React Native yang dirancang secara khusus untuk menangkap notifikasi (seperti dari aplikasi E-Wallet, mutasi bank, atau aplikasi PPOB) dan meneruskannya (relay) secara otomatis ke Webhook server Anda. 

Dibangun dengan arsitektur *Background Service* yang tangguh, sistem akan terus memantau masuknya transaksi walaupun aplikasi tidak sedang dibuka atau ketika layar ponsel mati.

## Daftar Isi
- [Demo Aplikasi](#-demo-aplikasi)
- [Fitur Unggulan](#-fitur-unggulan)
- [Cuplikan Layar (Screenshots)](#-cuplikan-layar-screenshots)
- [Audit Keamanan & Privasi (Security Audit)](#-audit-keamanan--privasi-security-audit)
- [Prasyarat Sistem](#-prasyarat-sistem)
- [Instalasi & Penggunaan](#-instalasi--penggunaan)
- [Format Payload Webhook](#-format-payload-webhook)
- [Kontribusi & Dukungan](#-kontribusi--dukungan)

---

## Demo Aplikasi

Perekaman langsung navigasi fitur aplikasi dalam balutan *Clinical Minimalist UI*:

<div align="center">
  <video src="https://raw.githubusercontent.com/zifaucode/pay-relay-hub/main/img-show/demo.mp4" width="800" controls="controls" muted="muted" loop="loop">
  </video>
  <br/>
  <i>Jika video tidak muncul, <a href="https://github.com/zifaucode/pay-relay-hub/raw/main/img-show/demo.mp4">klik di sini untuk menonton Video Demo</a>.</i>
</div>

---

## Fitur Unggulan

- **Clinical Minimalist UI** - Antarmuka (UI) didesain ulang dengan gaya bersih, modern, elegan, dan sangat ringan, memberikan pengalaman navigasi yang intuitif.
- **Keamanan PIN Terintegrasi** - Mengamankan akses menu konfigurasi Webhook menggunakan sistem PIN dan *Numpad* kustom untuk menghindari modifikasi tidak sah.
- **Persistent Background Listener** - Memanfaatkan *Headless JS* untuk mendengarkan notifikasi secara terus menerus, didukung dengan *Battery Optimization Bypass*.
- **Webhook Relay Cerdas** - Meneruskan payload notifikasi **hanya** dari aplikasi target (berdasarkan *Package Name*) secara otomatis (*Real-Time*) melalui `HTTP POST`.
- **Riwayat Log via SQLite** - Mencatat seluruh log keberhasilan (`HTTP 200 OK`) dan kegagalan (*Network Error*) langsung ke dalam database SQLite internal (*offline*).
- **Dashboard Statistik** - Memantau status tangkapan dan relay *Webhook* harian dalam desain antarmuka yang estetik dan dilengkapi fitur *Pull-to-Refresh*.
- **Do Not Disturb (DND) Access** - Aplikasi tetap mampu membaca dan memproses notifikasi penting bahkan saat ponsel berada dalam mode Jangan Ganggu.

---

## Cuplikan Layar (Screenshots)

<p align="center">
  <img src="img-show/gambar-1.jpeg" width="160" alt="Screenshot 1">
  &nbsp;
  <img src="img-show/gambar-2.jpeg" width="160" alt="Screenshot 2">
  &nbsp;
  <img src="img-show/gambar-3.jpeg" width="160" alt="Screenshot 3">
  &nbsp;
  <img src="img-show/gambar-4.jpeg" width="160" alt="Screenshot 4">
  &nbsp;
  <img src="img-show/gambar-5.jpeg" width="160" alt="Screenshot 5">
  &nbsp;
  <img src="img-show/gambar-6.jpeg" width="160" alt="Screenshot 6">
</p>

---

## Audit Keamanan & Privasi (Security Audit)

Keamanan data finansial dan privasi notifikasi Anda adalah prioritas utama. Pay Relay Hub dibangun dengan prinsip *Privacy by Design*. Berikut adalah hasil audit keamanan dari aplikasi ini:

1. **Penyimpanan Lokal Sepenuhnya (100% Local Storage)**
   Seluruh riwayat notifikasi, kredensial PIN, dan konfigurasi webhook disimpan secara enkripsi/lokal di perangkat menggunakan `AsyncStorage` dan `SQLite`. Tidak ada *cloud sync* dari pihak ketiga.
2. **Tidak Ada Pelacakan (Zero Tracking & Analytics)**
   Aplikasi ini bebas dari SDK pelacakan, iklan, atau *analytics* yang dapat membocorkan kebiasaan pengguna. Kode murni hanya berfokus pada fungsi *relay*.
3. **Autentikasi Lapis Ganda (App-level Security)**
   Untuk mengubah target *package* aplikasi atau URL Webhook, pengguna wajib melewati layar autentikasi PIN yang dikelola secara *in-memory* tanpa celah injeksi.
4. **Isolasi Proses Background**
   Proses *Notification Listener* dan *Headless JS* berjalan dalam *Sandbox* Android OS. Aplikasi hanya mem-parsing *bundle* notifikasi dan langsung mengirimkannya via jalur *HTTPS* (disarankan) menuju server pemilik tanpa ada *middleware/proxy* di tengah-tengah.
5. **Transparansi Akses (Explicit Permissions)**
   Aplikasi meminta izin *Notification Access*, *Ignore Battery Optimizations*, dan *DND Access* secara eksplisit kepada pengguna melalui antarmuka Pengaturan bawaan sistem operasi.

---

## Prasyarat Sistem

Pastikan komputer (*development machine*) Anda memenuhi spesifikasi berikut:
1. **Node.js**: Versi 18 atau lebih baru.
2. **Java Development Kit (JDK)**: Versi 17 (Rekomendasi untuk standar React Native modern).
3. **Android Studio**: Dilengkapi dengan SDK, NDK, dan Emulator ter-install.
4. **Environment Variables**: Path `ANDROID_HOME` yang telah terkonfigurasi.

---

## Instalasi & Penggunaan

### 1. Kloning Repository
```bash
git clone https://github.com/zifaucode/pay-relay-hub.git
cd pay-relay-hub
```

### 2. Install Dependensi
> **Catatan Penting**: Karena aplikasi bergantung pada arsitektur background listener spesifik, Anda **wajib** menggunakan *flag legacy*.
```bash
npm install --legacy-peer-deps
```

### 3. Menjalankan Aplikasi (Debugging)
Pastikan Emulator aktif, atau *Smartphone* Android Anda telah terhubung melalui kabel USB dengan fitur *USB Debugging* menyala.
```bash
npm run android
```

### 4. Build APK Release (Untuk Produksi)
Untuk mendapatkan performa maksimal, stabilitas background, dan ukuran aplikasi teringan:
```bash
cd android
./gradlew assembleRelease
```
**Lokasi File APK**: `android/app/build/outputs/apk/release/app-release.apk`

---

## Format Payload Webhook

Setiap kali aplikasi menangkap notifikasi (dari *Package* yang telah Anda *whitelist*), sistem otomatis meluncurkan `HTTP POST` ke *Webhook URL* dengan *body* JSON mentah sebagai berikut:

```json
{
  "package": "com.nama.aplikasi.ewallet",
  "title": "Transfer Masuk",
  "body": "Anda menerima pembayaran sebesar Rp50.000 dari Budi.",
  "raw": {
     "app": "com.nama.aplikasi.ewallet",
     "title": "Transfer Masuk",
     "text": "Anda menerima pembayaran sebesar Rp50.000 dari Budi.",
     "...": "(Objek ekstra lainnya dari intent notifikasi bawaan Android)"
  }
}
```
*Tips: Pastikan server backend Anda mendukung penerimaan HTTP POST dengan tipe konten `application/json`.*

---

## Kontribusi & Dukungan

Proyek ini dikembangkan dan dirancang oleh **zifaucode**. 

Jika Anda menemukan celah *bug* atau ingin menambah fitur baru, jangan ragu untuk melakukan *Pull Request* atau membuka *Issues*.
Kunjungi profil saya untuk proyek otomasi lainnya!

**GitHub**: [@zifaucode](https://github.com/zifaucode)

<br/>

<div align="center">
  <i>Silakan tekan tombol ⭐ di pojok kanan atas untuk mendukung pengembangan proyek terbuka ini!</i>
</div>
