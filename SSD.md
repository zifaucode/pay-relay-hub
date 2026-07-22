# System Sequence Document (SSD)
> Nama Produk: Pay Relay Hub (PayRelayHub)
> Terkait: [PRD.md](./PRD.md)

Dokumen ini menjelaskan alur interaksi (Sequence Diagram) antara aktor, sistem aplikasi (PayRelayHub), dan sistem eksternal (Webhook Backend & Android OS).

## 1. Sequence Diagram: Background Listener & Webhook Relay (Main Flow)

Ini adalah *core flow* atau alur utama bagaimana aplikasi beroperasi di latar belakang (Background Service), menangkap notifikasi, dan meneruskannya ke server klien.

```mermaid
sequenceDiagram
    participant OS as Android OS (Notification)
    participant Listener as Background Service (PayRelayHub)
    participant SQLite as Local Database (SQLite)
    participant Backend as Client Backend (Webhook URL)

    OS->>Listener: Menerima Notifikasi Masuk (Semua App)
    Listener->>SQLite: Ambil Config (Target Package Name & Webhook URL)
    SQLite-->>Listener: Return Config
    
    alt Package Name TIDAK COCOK
        Listener-->>Listener: Abaikan Notifikasi (Drop)
    else Package Name COCOK
        Listener->>Backend: HTTP POST Request (Kirim Data Notifikasi)
        
        alt Request Berhasil (HTTP 2xx)
            Backend-->>Listener: Response 200 OK
            Listener->>SQLite: Insert Log (Status: Success)
        else Request Gagal / Timeout (HTTP 4xx / 5xx)
            Backend-->>Listener: Response Error
            Listener->>SQLite: Insert Log (Status: Failed)
        end
    end
```

---

## 2. Sequence Diagram: Setup & Konfigurasi Webhook

Alur ini menjelaskan bagaimana pengguna (Developer/Admin) mengonfigurasi Webhook URL dan Package Name aplikasi Android yang akan dipantau.

```mermaid
sequenceDiagram
    actor Admin
    participant App as PayRelayHub App
    participant Storage as AsyncStorage / SQLite

    Admin->>App: Buka Aplikasi & Masukkan PIN
    App->>Storage: Validasi PIN
    Storage-->>App: PIN Valid
    App-->>Admin: Tampilkan Dashboard
    
    Admin->>App: Navigasi ke menu "Webhook Setup"
    Admin->>App: Input Package Name (ex: com.whatsapp)
    Admin->>App: Input Webhook URL (ex: https://api.websekolahan.com/...)
    Admin->>App: Klik "Simpan"
    App->>Storage: Save Config (Package Name, URL, Headers)
    Storage-->>App: Config Saved
    App-->>Admin: Notifikasi "Pengaturan Berhasil Disimpan"
```

---

## 3. Sequence Diagram: Onboarding & PIN Setup (First Install)

Alur ketika aplikasi pertama kali diinstal dan dibuka oleh pengguna. Aplikasi mewajibkan pembuatan keamanan PIN 6-digit.

```mermaid
sequenceDiagram
    actor User
    participant App as PayRelayHub App
    participant Storage as Secure Storage / AsyncStorage

    User->>App: Buka Aplikasi (First Time)
    App->>Storage: Cek status First Install?
    Storage-->>App: Return Null / True (Belum ada PIN)
    App-->>User: Tampilkan 4 Slide Carousel Onboarding
    
    User->>App: Membaca & Swipe sampai slide terakhir
    App-->>User: Pindah ke Halaman Setup PIN
    
    User->>App: Input 6-digit PIN
    User->>App: Input ulang 6-digit PIN (Konfirmasi)
    
    alt PIN Tidak Cocok
        App-->>User: Tampilkan Error "PIN tidak sama"
    else PIN Cocok
        App->>Storage: Enkripsi/Hash & Simpan PIN
        Storage-->>App: Berhasil Disimpan
        App-->>User: Arahkan ke Halaman Utama (Dashboard)
    end
```

---

## 4. Sequence Diagram: Monitoring & Manajemen Log

Alur interaksi pengguna saat melihat riwayat log (sukses/gagal) dari notifikasi yang telah diteruskan.

```mermaid
sequenceDiagram
    actor Admin
    participant App as PayRelayHub App
    participant SQLite as Local Database (SQLite)

    Admin->>App: Navigasi ke menu "Logs"
    App->>SQLite: SELECT * FROM logs ORDER BY created_at DESC
    SQLite-->>App: Return Data Logs
    App-->>Admin: Tampilkan List View Log Notifikasi
    
    opt Hapus Semua Log
        Admin->>App: Klik tombol "Clear Logs"
        App->>Admin: Tampilkan Konfirmasi "Yakin ingin menghapus?"
        Admin->>App: Konfirmasi (Ya)
        App->>SQLite: DELETE FROM logs
        SQLite-->>App: Data Terhapus
        App-->>Admin: Refresh UI (List Menjadi Kosong)
    end
```
