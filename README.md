# Pay Relay Hub

Pay Relay Hub adalah aplikasi Android berbasis React Native yang dirancang untuk menangkap notifikasi (seperti dari E-Wallet, mutasi bank, atau aplikasi PPOB) dan meneruskannya (relay) secara otomatis ke Webhook server Anda. Aplikasi ini dirancang berjalan di latar belakang (Background Service) menggunakan *Android Notification Listener Service*, sehingga sistem tetap memantau masuknya transaksi walaupun aplikasi tidak sedang dibuka di layar.

## Fitur Utama
- **Keamanan PIN Terintegrasi**: Mengamankan akses menu konfigurasi Webhook menggunakan PIN (Numpad kustom).
- **Persistent Background Listener**: Memanfaatkan *Headless JS* untuk terus mendengarkan notifikasi tanpa dimatikan paksa oleh manajemen baterai Android.
- **Webhook Relay Cerdas**: Meneruskan *payload* notifikasi **hanya** dari aplikasi target (berdasarkan *Package Name*) secara *Real-Time* melalui HTTP POST.
- **Riwayat Log via SQLite**: Semua pencatatan keberhasilan HTTP (200 OK) atau kegagalan (Network Error) dicatat langsung ke dalam database SQLite lokal.
- **Dashboard Statistik**: Memantau status tangkapan dan relay *Webhook* harian dalam desain UI yang estetik.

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

3. **Jalankan Aplikasi ke Emulator / Perangkat Android Asli**
   Pastikan perangkat Anda terhubung (via USB Debugging) atau buka Android Emulator, lalu jalankan:
   ```bash
   npx react-native run-android
   ```
   
4. **Cara Build APK Debug Manual (Opsional)**
   Jika Anda ingin mem-build file mentah `.apk` langsung:
   ```bash
   cd android
   ./gradlew assembleDebug
   ```
   Hasil APK bisa Anda temukan di: `android/app/build/outputs/apk/debug/app-debug.apk`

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
