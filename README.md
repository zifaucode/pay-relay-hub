<p align="center">
  <img src="src/assets/images/logo_transparent.png" width="200" alt="Pay Relay Hub Logo">
</p>

# Pay Relay Hub

<p align="center">
  <img src="img-show/showoff.png" width="800" alt="Pay Relay Hub Showcase">
</p>

Pay Relay Hub adalah aplikasi Android berbasis React Native yang dirancang untuk menangkap notifikasi (seperti dari E-Wallet, mutasi bank, atau aplikasi PPOB) dan meneruskannya (relay) secara otomatis ke Webhook server Anda. Aplikasi ini dirancang berjalan di latar belakang (Background Service) menggunakan *Android Notification Listener Service*, sehingga sistem tetap memantau masuknya transaksi walaupun aplikasi tidak sedang dibuka di layar.

## Fitur Utama
- **Keamanan PIN Terintegrasi**: Mengamankan akses menu konfigurasi Webhook menggunakan PIN (Numpad kustom).
- **Persistent Background Listener**: Memanfaatkan *Headless JS* untuk terus mendengarkan notifikasi tanpa dimatikan paksa oleh manajemen baterai Android.
- **Webhook Relay Cerdas**: Meneruskan *payload* notifikasi **hanya** dari aplikasi target (berdasarkan *Package Name*) secara *Real-Time* melalui HTTP POST.
- **Riwayat Log via SQLite**: Semua pencatatan keberhasilan HTTP (200 OK) atau kegagalan (Network Error) dicatat langsung ke dalam database SQLite lokal.
- **Dashboard Statistik**: Memantau status tangkapan dan relay *Webhook* harian dalam desain UI yang estetik.

## Tampilan Aplikasi (Screenshots)

<p align="center">
  <img src="img-show/gambar-1.jpeg" width="180" alt="Screenshot 1">
  &nbsp;
  <img src="img-show/gambar-2.jpeg" width="180" alt="Screenshot 2">
  &nbsp;
  <img src="img-show/gambar-3.jpeg" width="180" alt="Screenshot 3">
  &nbsp;
  <img src="img-show/gambar-4.jpeg" width="180" alt="Screenshot 4">
  &nbsp;
  <img src="img-show/gambar-5.jpeg" width="180" alt="Screenshot 5">
</p>

## Prasyarat (Dev Requirements)
Pastikan komputer (PC/Laptop) Anda sudah memiliki komponen *development* berikut:
1. [Node.js](https://nodejs.org/) (Versi 18 atau lebih direkomendasikan).
2. [Java Development Kit (JDK)](https://www.oracle.com/java/technologies/downloads/) (Disarankan versi 17 untuk React Native modern).
3. [Android Studio](https://developer.android.com/studio) dengan Android SDK yang telah ter-install (serta Emulator).
4. Variabel *Environment* `ANDROID_HOME` yang telah diatur sesuai dokumentasi resmi React Native.

## Proses Instalasi & Menjalankan Aplikasi (Dev)

1. **Kloning Repository**
   ```bash
   git clone https://github.com/zifaucode/pay-relay-hub.git
   cd pay-relay-hub
   ```

2. **Install Dependensi (NPM)**
   *Catatan penting: Karena penggunaan beberapa modul spesifik terkait background listener, wajib menggunakan bendera legacy.*
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Proses Debugging (Menjalankan Aplikasi)**
   
   **Opsi A: Menggunakan Emulator Android**
   - Buka **Android Studio**.
   - Buka menu **Device Manager** dan jalankan (Start) salah satu *Virtual Device* (Emulator) Anda.
   - Setelah emulator menyala dan tampil di layar, jalankan perintah berikut di terminal:
     ```bash
     npm run android
     ```

   **Opsi B: Menggunakan Perangkat Asli (USB Debugging)**
   - Aktifkan **Developer Options** di pengaturan HP Android Anda.
   - Aktifkan **USB Debugging**.
   - Sambungkan HP ke PC/Laptop menggunakan kabel USB (dan izinkan akses *RSA key* di layar HP).
   - Pastikan perangkat terdeteksi dengan mengetikkan `adb devices` di terminal.
   - Setelah statusnya *device*, jalankan perintah:
     ```bash
     npm run android
     ```
   
4. **Cara Build APK Debug Manual (Opsional)**
   Jika Anda ingin mem-build file mentah `.apk` langsung:
   ```bash
   cd android
   ./gradlew assembleDebug
   ```
   Hasil APK bisa Anda temukan di: `android/app/build/outputs/apk/debug/app-debug.apk`

5. **Cara Build APK Release (Untuk Produksi)**
   Untuk menghasilkan file APK yang jauh lebih cepat, stabil, dan siap digunakan sehari-hari:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   Hasil APK Release bisa Anda temukan di: `android/app/build/outputs/apk/release/app-release.apk`

## Format Payload Webhook
Setiap kali aplikasi berhasil menangkap notifikasi, sistem akan meluncurkan `HTTP POST` ke URL yang Anda tentukan di menu "Webhook Setup" dengan *body* (JSON) format berikut:

```json
{
  "package": "com.nama.aplikasi.ewallet",
  "title": "Transfer Masuk",
  "body": "Anda menerima pembayaran sebesar Rp50.000 dari Budi.",
  "raw": {
     "app": "com.nama.aplikasi.ewallet",
     "title": "Transfer Masuk",
     "text": "Anda menerima pembayaran sebesar Rp50.000 dari Budi.",
     "...": "(Dan seluruh objek mentah lain dari notifikasi OS)"
  }
}
```

## Author

Aplikasi ini dikembangkan dan dirancang oleh **zifaucode**. 

Kunjungi profil dan portofolio saya untuk proyek keren lainnya!
**GitHub**: [github.com/zifaucode](https://github.com/zifaucode)

---
*Silakan fork, kembangkan lebih lanjut, dan jangan lupa berikan ⭐ jika proyek ini bermanfaat untuk ekosistem otomasi pembayaran Anda!*
