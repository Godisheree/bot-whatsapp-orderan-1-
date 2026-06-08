# WhatsApp Group Management Bot

Bot WhatsApp berbasis **Node.js** menggunakan **@whiskeysockets/baileys** untuk manajemen grup.
Fokus bot ini hanya untuk kebutuhan manajemen grup — ringan, sederhana, dan mudah digunakan.

---

## 🚀 Fitur

- ✅ Welcome & Goodbye otomatis (dengan custom message)
- ✅ Buka/tutup grup secara langsung
- ✅ Jadwal buka/tutup grup otomatis (timezone WIB)
- ✅ Hapus pesan
- ✅ Informasi user & owner
- ✅ Permission system (Owner / Admin / Member)
- ✅ Support multi-group
- ✅ Anti crash & error handling
- ✅ Data tersimpan di JSON (tanpa database eksternal)

---

## 📁 Struktur Folder

```
Orderan bot wa/
│
├── config.js                    # Konfigurasi bot (prefix, owner, timezone)
├── package.json                 # Dependencies & scripts
├── .gitignore                   # File/folder yang diabaikan git
├── PRD.md                       # Product Requirements Document
├── README.md                    # Dokumentasi project (file ini)
│
├── auth_state/                  # 🔒 Auth session Baileys (auto-generated)
│
└── src/
    │
    ├── index.js                 # Entry point bot utama
    │
    ├── commands/                # Semua command handler
    │   ├── menu.js              # !menu - Tampilkan menu utama
    │   ├── welcome.js           # !welcome - Toggle welcome on/off
    │   ├── setwelcome.js        # !setwelcome - Set custom welcome text
    │   ├── goodbye.js           # !goodbye - Toggle goodbye on/off
    │   ├── setbye.js            # !setbye - Set custom goodbye text
    │   ├── open.js              # !open / !open group HH:MM
    │   ├── close.js             # !close / !close group HH:MM
    │   ├── del.js               # !del - Hapus pesan (reply)
    │   ├── myid.js              # !myid - Tampilkan ID pengguna
    │   └── owner.js             # !owner - Tampilkan nomor owner
    │
    ├── events/                  # Event handler
    │   ├── groupParticipants.js # Welcome/Goodbye saat member join/leave
    │   └── scheduler.js         # Jadwal buka/tutup grup otomatis
    │
    ├── database/                # Penyimpanan data
    │   └── groupSettings.json   # Database grup (JSON)
    │
    └── utils/                   # Utility/helper
        ├── database.js          # CRUD database JSON
        └── permissions.js       # Cek permission (owner/admin)
```

---

## ⚙️ Instalasi

### 1. Clone / Download Project

```bash
git clone <repository-url>
cd "Orderan bot wa"
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Konfigurasi

Edit file `config.js` dan sesuaikan:

```js
module.exports = {
    prefix: '!',                    // Prefix command
    ownerNumber: '6281234567890',   // Ganti dengan nomor WA kamu
    timezone: 'Asia/Jakarta',       // Timezone (WIB)
    botName: 'Group Bot',           // Nama bot
};
```

### 4. Jalankan Bot

```bash
npm start
```

Scan **QR Code** yang muncul di terminal menggunakan WhatsApp kamu.

---

## 📋 Daftar Command

| Command | Deskripsi | Akses |
|---------|-----------|-------|
| `!menu` | Tampilkan menu utama | Semua |
| `!welcome` | Toggle welcome message on/off | Admin / Owner |
| `!setwelcome <teks>` | Set custom welcome message | Admin / Owner |
| `!goodbye` | Toggle goodbye message on/off | Admin / Owner |
| `!setbye <teks>` | Set custom goodbye message | Admin / Owner |
| `!open` | Buka grup langsung | Admin / Owner |
| `!close` | Tutup grup langsung | Admin / Owner |
| `!open group HH:MM` | Jadwalkan buka grup | Admin / Owner |
| `!close group HH:MM` | Jadwalkan tutup grup | Admin / Owner |
| `!del` | Hapus pesan (reply pesan target) | Admin / Owner |
| `!myid` | Tampilkan WhatsApp ID kamu | Semua |
| `!owner` | Tampilkan nomor owner bot | Semua |
| `!tt` / `!tiktok` | Download TikTok tanpa watermark *(Rahasia)* | Semua |

---

## 🏷️ Variabel Custom Message

### Welcome (`!setwelcome`)
| Variabel | Keterangan |
|----------|------------|
| `@user` | Mention member baru |

**Contoh:** `!setwelcome Halo @user selamat datang di grup!`

### Goodbye (`!setbye`)
| Variabel | Keterangan |
|----------|------------|
| `@user` | Mention member yang keluar |
| `@group` | Nama grup |

**Contoh:** `!setbye Goodbye @user dari @group!`

---

## 🗄️ Database Structure

Data tersimpan di `src/database/groupSettings.json`:

```json
{
    "groupId@g.us": {
        "welcome": true,
        "goodbye": true,
        "customWelcome": "Halo @user!",
        "customGoodbye": "Bye @user dari @group",
        "openSchedule": "07:00",
        "closeSchedule": "23:00"
    }
}
```

---

## 🔑 Permission System

| Role | Akses |
|------|-------|
| **Owner Bot** | Semua command |
| **Admin Group** | Welcome, Goodbye, Open, Close, Schedule, Delete |
| **Member** | `!menu`, `!myid`, `!owner` |

---

## 🚀 Deploy ke Pterodactyl

1. Upload semua file ke panel
2. Set startup command: `npm start`
3. Pastikan Node.js tersedia di egg/docker image
4. Bot akan otomatis connect setelah scan QR pertama kali

---

## 📝 Catatan

- Folder `auth_state/` akan dibuat otomatis saat pertama kali scan QR
- Jangan hapus folder `auth_state/` kecuali ingin scan ulang
- Jadwal buka/tutup grup tetap berjalan setelah restart
- Bot harus jadi **admin** di grup untuk bisa buka/tutup grup dan hapus pesan
