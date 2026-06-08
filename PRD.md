PRD - WhatsApp Group Management Bot (Baileys + Node.js)

Project Overview

Bot WhatsApp berbasis Node.js menggunakan @whiskeysockets/baileys terbaru.

Fokus bot ini hanya untuk kebutuhan manajemen grup dengan tampilan sederhana, ringan, dan mudah digunakan.

Tidak ada fitur game, AI chat, downloader, sticker, atau fitur tambahan lainnya.

Tujuan utama:

* Welcome & Goodbye otomatis
* Manajemen grup buka/tutup
* Jadwal buka/tutup grup otomatis
* Informasi user dan owner
* UI menu minimalis

Tech Stack

* Runtime: Node.js
* Library WhatsApp: @whiskeysockets/baileys
* Database: JSON File
* Deployment Target: Pterodactyl Panel
* Command Prefix: !

Command List

1. !menu

Menampilkan menu utama.

Isi menu:

╭─〔 GROUP BOT 〕
│
├ User : @user
├ Ping : xx ms
│
├ !welcome
├ !setwelcome
├ !goodbye
│
├ !open
├ !close
├ !open group HH:MM
├ !close group HH:MM
│
├ !del
├ !myid
├ !owner
│
╰────────────

Keterangan:

* User menampilkan nama pengirim.
* Ping menampilkan latency bot saat ini.

2. !welcome

Fungsi:

* Mengaktifkan welcome message.

Akses:

* Admin Group
* Owner Bot

Response:
✅ Welcome message enabled.

3. !goodbye

Fungsi:

* Mengaktifkan goodbye message.

Akses:

* Admin Group
* Owner Bot

Response:
✅ Goodbye message enabled.

4. !setwelcome

Fungsi:

* Mengubah teks welcome khusus grup.

Akses:

* Admin Group
* Owner Bot

Format:

!setwelcome isi pesan

Variabel tersedia:

@user = mention member baru

Contoh:

!setwelcome Halo @user selamat datang

5. Welcome Event

Trigger:

* Saat member baru masuk grup.

Bot mengirim:

*hi,* @user

"*welcome to the group! hope you enjoy being here and feel free to join the conversation anytime*"

*ᴋᴀʀᴛᴜ ɪɴᴛʀᴏ (ᴡᴀᴊɪʙ ᴅɪ ɪsɪ) !!*

╰┈➤ ɴᴀᴍᴇ        ⨾
╰┈➤ ʟɪɴᴇ          ⨾
╰┈➤ ɢᴇɴᴅᴇʀ     ⨾
╰┈➤ ᴄɪᴛʏ          ⨾
╰┈➤ ʙɪᴀs          ⨾
╰┈➤ ᴄᴘ ғᴀᴠ       ⨾

*ᴡᴇʟᴄᴏᴍᴇ, ᴇɴᴊᴏʏ ʏᴏᴜʀ ɢʀᴏᴜᴘ 🇹🇭*

Requirements:

* Member baru wajib di-mention.
* Menggunakan mentions Baileys.

6. Goodbye Event

Trigger:

* Saat member keluar grup.

Bot mengirim:

*goodbye‼️ @user thank you for being part of our group @group*

Variabel:

@user = member keluar
@group = nama grup

Requirements:

* Mention user yang keluar.

7. !open

Fungsi:

* Membuka grup secara langsung.

Akses:

* Admin Group
* Owner Bot

Action:
announcement = false

Response:
✅ Group opened.

8. !close

Fungsi:

* Menutup grup secara langsung.

Akses:

* Admin Group
* Owner Bot

Action:
announcement = true

Response:
🔒 Group closed.

9. !open group HH:MM

Fungsi:

* Menjadwalkan grup dibuka otomatis.

Contoh:

!open group 07:00

Response:

✅ Group will open at 07:00

Requirements:

* Simpan jadwal ke database.
* Gunakan timezone Asia/Jakarta.
* Tetap berjalan setelah restart.

10. !close group HH:MM

Fungsi:

* Menjadwalkan grup ditutup otomatis.

Contoh:

!close group 23:00

Response:

✅ Group will close at 23:00

Requirements:

* Simpan jadwal ke database.
* Gunakan timezone Asia/Jakarta.
* Tetap berjalan setelah restart.

11. !del

Fungsi:

* Menghapus pesan yang mereply command.

Akses:

* Admin Group
* Owner Bot

Requirements:

* Harus reply target message.
* Menggunakan delete message Baileys.

Response:

✅ Message deleted.

12. !myid

Fungsi:

* Menampilkan WhatsApp ID pengguna.

Response:

📌 Your ID:
[628xxxxxxxxxx@s.whatsapp.net](mailto:628xxxxxxxxxx@s.whatsapp.net)

13. !owner

Fungsi:

* Menampilkan nomor owner bot.

Response:

👤 Owner Bot
+62xxxxxxxxxxx

Permission System

Owner Bot:

* Semua akses

Admin Group:

* Welcome
* Goodbye
* Open
* Close
* Schedule Open
* Schedule Close
* Delete Message

Member Biasa:

* !menu
* !myid
* !owner

Database Structure

groupSettings.json

{
"groupId": {
"welcome": true,
"goodbye": true,
"customWelcome": "",
"openSchedule": "07:00",
"closeSchedule": "23:00"
}
}

Non Functional Requirements

* Prefix tetap "!"
* Menggunakan command handler modular
* Support multi-group
* Error handling wajib
* Anti crash untuk command invalid
* Startup cepat
* Cocok untuk deploy Pterodactyl
* Tidak menggunakan database eksternal
* Semua data tersimpan di JSON

Folder Structure

src/
│
├── commands/
│   ├── menu.js
│   ├── open.js
│   ├── close.js
│   ├── del.js
│   ├── myid.js
│   ├── owner.js
│   ├── welcome.js
│   ├── goodbye.js
│   └── setwelcome.js
│
├── events/
│   ├── groupParticipants.js
│   └── scheduler.js
│
├── database/
│   └── groupSettings.json
│
├── utils/
│   ├── permissions.js
│   └── database.js
│
└── index.js
