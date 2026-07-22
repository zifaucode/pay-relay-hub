# Product Requirements Document (PRD)

> Nama Produk: Pay Relay Hub (PayRelayHub)  
> Versi Dokumen: 1.0.0  
> Tanggal: 22 Juli 2026  
> Author: Project Manager / System Architect  
> Status: Approved  

---

# 1. Ringkasan Produk

## Latar Belakang

Dalam ekosistem transaksi digital, banyak aplikasi pihak ketiga (seperti e-wallet atau aplikasi PPOB/QRIS) yang hanya memberikan konfirmasi pembayaran melalui notifikasi push di perangkat lokal (Android), tanpa menyediakan API callback atau webhook langsung ke server backend pemilik bisnis. PayRelayHub dibangun untuk menjembatani celah ini. Aplikasi ini berfungsi sebagai *notification listener* yang berjalan di latar belakang, menangkap notifikasi dari *package name* spesifik, dan meneruskannya (relay) ke endpoint/webhook dinamis yang telah dikonfigurasi.

## Tujuan Produk

- Menyediakan layanan *background service* yang andal untuk membaca notifikasi aplikasi target (misal: `com.aplikasikukeren`).
- Meneruskan data notifikasi tersebut ke URL webhook secara *real-time*.
- Memberikan UI yang ringan, aman (dilengkapi PIN), dan mudah dikonfigurasi langsung dari *smartphone*.

## Problem Statement

Sistem backend (seperti Laravel atau Node.js) tidak dapat mendeteksi status pembayaran secara *real-time* jika penyedia layanan hanya mengirimkan notifikasi ke perangkat Android tanpa fitur *Automated Callback*. Pengguna (developer/pemilik sistem) membutuhkan *bridge* otomatis yang mengubah notifikasi lokal menjadi *HTTP Webhook*.

---

# 2. Objectives & Success Metrics

## Objectives

- Memastikan aplikasi dapat berjalan secara persisten di *background* tanpa dimatikan oleh OS (Doze mode/Battery optimization).
- Menjamin setiap notifikasi target berhasil ditangkap dan dikirim ke webhook tanpa *missed event*.
- Menyediakan riwayat log transaksi di dalam *local storage* untuk keperluan *debugging* atau *resend*.

## Success Metrics / KPI

| Metric | Target |
|---|---|
| Background Service Uptime | > 99% (Persistent) |
| Webhook Delivery Rate | > 99.5% |
| App Size | < 25 MB |
| Battery Consumption | Rendah (< 5% per hari) |

---

# 3. Scope

## In Scope

- Pengembangan Mobile App dengan React Native (Metro).
- Setup 4 layar Onboarding.
- Setup Autentikasi menggunakan 6-digit PIN.
- Integrasi Android Notification Listener Service.
- Integrasi *Background Task / Foreground Service*.
- CRUD Konfigurasi Webhook (URL & Target Package Name).
- Penyimpanan Log lokal menggunakan SQLite.

## Out of Scope

- Pengembangan Backend/Server penerima webhook (ini tanggung jawab sistem klien/Laravel backend).
- Versi iOS (Apple tidak mengizinkan akses notifikasi global dengan cara yang sama).
- Sinkronisasi Cloud untuk konfigurasi aplikasi (semua disimpan lokal).

---

# 4. User Persona

## Persona 1 — Developer / System Integrator

| Attribute | Detail |
|---|---|
| Role | System Owner / Developer |
| Goals | Mengotomatisasi update status pembayaran di database backend berdasarkan notifikasi masuk di HP admin. |
| Pain Points | Harus mengecek HP secara manual setiap ada pembayaran masuk untuk mengupdate sistem. |

---

# 5. User Stories

**Format:**
```text
Sebagai [role]
Saya ingin [action]
Agar [benefit]
```

- **Sebagai pengguna**, saya ingin aplikasi menjelaskan fungsinya melalui Onboarding agar saya paham cara kerjanya.
- **Sebagai pengguna**, saya ingin mengamankan aplikasi dengan 6-digit PIN agar konfigurasi webhook tidak bisa diubah sembarang orang.
- **Sebagai developer**, saya ingin bisa memasukkan Custom Package Name dan Webhook URL agar relay data bersifat dinamis.
- **Sebagai developer**, saya ingin melihat Log SQLite di dalam aplikasi agar saya tahu status pengiriman webhook (Berhasil/Gagal).
- **Sebagai admin**, saya ingin aplikasi berjalan di background agar notifikasi tetap terkirim ke server meskipun aplikasi sedang ditutup.

---

# 6. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-001 | Aplikasi menampilkan 4 slide onboarding pada instalasi pertama. | High |
| FR-002 | Pengguna diwajibkan membuat dan mengonfirmasi 6-digit PIN sebelum masuk ke Dashboard. | High |
| FR-003 | Aplikasi memiliki navigasi 4 menu: Dashboard, Log, Webhook, Pengaturan. | High |
| FR-004 | Sistem dapat mendengarkan notifikasi masuk perangkat (membutuhkan permission Notification Access). | High |
| FR-005 | Sistem dapat memfilter notifikasi berdasarkan Package Name (contoh: `com.aplikasikukeren`). | High |
| FR-006 | Sistem dapat mengirimkan HTTP POST (Webhook) ke URL yang dikonfigurasi saat notifikasi cocok. | High |
| FR-007 | Sistem menyimpan riwayat notifikasi & status pengiriman (HTTP Code) ke SQLite. | High |
| FR-008 | Proses listener dan pengiriman webhook tetap berjalan di background (Foreground Service). | High |

---

# 7. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Performance | Render UI React Native yang ringan; tidak lagging saat load log data ratusan baris. |
| Security | Data PIN di-hash di local storage. Data kredensial aman di perangkat. |
| Architecture | Menggunakan arsitektur modular yang rapi agar mudah di-maintain. |
| Platform | Android Only (Min SDK 24 / Android 7.0). |

---

# 8. Feature Detail

## 8.1 Onboarding & PIN Setup
**Description**
Proses perkenalan dan pengamanan aplikasi saat pertama kali diinstal.

**Flow**
1. App dijalankan -> Cek apakah first install.
2. Menampilkan Carousel Onboarding:
   - **Slide 1**: Menjadi asisten anda dalam melaporkan status pembayaran.
   - **Slide 2**: Sebagai penerus pesan status pembayaran ke aplikasi / website mu.
   - **Slide 3**: Mudah digunakan, aman, dan nyaman dalam satu genggaman.
   - **Slide 4**: Mulai memudahkan pekerjaanmu dengan PayRelayHub.
3. Setelah selesai, masuk ke halaman Setup PIN.
4. Input 6 angka -> Masukkan ulang 6 angka untuk Konfirmasi.
5. Jika cocok, simpan ke Secure Storage / AsyncStorage -> Masuk ke Dashboard.

## 8.2 Dashboard
**Description**
Halaman ringkasan status aplikasi.

**Elements**
- Status Background Service (Aktif / Tidak Aktif) dengan tombol Toggle.
- Statistik hari ini: Jumlah notifikasi ditangkap, Jumlah webhook berhasil, Jumlah gagal.
- Informasi IP lokal/koneksi saat ini.

## 8.3 Webhook Setup
**Description**
Pengaturan dinamis untuk trigger dan destination.

**Elements**
- Form Input Target Package Name (misal: `com.whatsapp`, `com.dana.id`, dll).
- Form Input Webhook URL (misal: `https://api.websekolahan.com/v1/webhook/qris`).
- Form Input Custom Headers (Opsional, JSON format untuk Authorization).
- Tombol Simpan (Simpan ke SQLite/AsyncStorage).

## 8.4 Logs (SQLite)
**Description**
Halaman untuk melihat riwayat aktivitas. Menggunakan SQLite untuk memastikan performa pencarian yang ringan.

**Elements**
- List view log notifikasi yang berhasil ditangkap.
- Menampilkan: Waktu, Judul Notifikasi, Isi Pesan, Status Webhook (200 OK, 500 Error, dll).
- Fitur "Clear Logs".

---

# 9. UI/UX Notes (Design System)

## Color Palette
UI/UX Designer WAJIB menggunakan palet warna berikut sebagai landasan Design System:
- **Primary**: `#0D9488` (Teal gelap, cocok untuk Header, Tombol Utama, Aktif State).
- **Secondary**: `#0F766E` (Variasi Teal yang lebih pekat, cocok untuk border, hover/pressed state, atau elemen aksen).
- **Tertiary**: `#2DD4BF` (Teal terang/Cyan, cocok untuk notifikasi sukses, icon highlight, switch button 'ON').
- **Neutral**: `#1E293B` (Biru dongker/Slate sangat gelap, cocok untuk teks utama, background dark mode, atau elemen card pada dark mode).
- **Tambahan**: Gunakan warna Putih (`#FFFFFF`) untuk background aplikasi dan Abu-abu terang untuk background cards/logs.

## UI Guidelines
- Menggunakan gaya Clean, Minimalist, dan Profesional.
- Interaksi menu bawah (Bottom Navigation Bar) untuk 4 menu utama.
- Input PIN menggunakan gaya Numpad kustom yang besar dan mudah ditekan.

---

# 10. Technical Architecture & Database Design

## Tech Stack
- **Frontend/Mobile**: React Native (Metro Bundler) + React Navigation.
- **Background Tasks**: `react-native-background-actions` atau Headless JS untuk persistent service.
- **Notification Listener**: Library `react-native-android-notification-listener` (atau custom Java/Kotlin native module bridging).
- **Local Database**: `react-native-sqlite-storage` (SQLite).

## SQLite Schema (Logs Table)

| Field | Type | Description |
|---|---|---|
| id | INTEGER | Primary Key, Auto Increment |
| package_name | TEXT | Nama package yang memicu notif |
| title | TEXT | Judul notifikasi |
| body | TEXT | Isi teks notifikasi |
| webhook_url | TEXT | URL tujuan |
| http_status | INTEGER | Kode respons dari server (misal 200) |
| created_at | DATETIME | Waktu kejadian |

---

# 11. Developer Instructions (Eksekusi Agent)

- **Frontend/UI**: Gunakan palet warna yang sudah didefinisikan. Fokus pada smooth transition saat pindah antar 4 layar Onboarding. Pastikan form input PIN memiliki UX yang baik.
- **Backend/Native Android**: Pastikan kalian menulis Native Module atau menggunakan library yang tepat yang meminta `android.permission.BIND_NOTIFICATION_LISTENER_SERVICE`. OS Android sangat ketat mematikan background process, sehingga diwajibkan mengimplementasikan Foreground Service dengan notifikasi "PayRelayHub is running" agar OS tidak mematikan listener.
- **Data Layer**: Inisialisasi SQLite saat aplikasi pertama kali dimuat. Gunakan arsitektur Repository pattern sederhana untuk memisahkan query SQLite dari UI komponen React Native.

---

# 12. Timeline & Milestones

| Phase | Activity |
|---|---|
| Phase 1 | Setup React Native, Navigation, Onboarding UI, PIN UI. |
| Phase 2 | Setup SQLite, CRUD Webhook Config, UI Dashboard & Logs. |
| Phase 3 | Implementasi Native Android Notification Listener + Background Service. |
| Phase 4 | Testing (Trigger notif, cek SQLite, cek request di webhook backend), Polishing. |
