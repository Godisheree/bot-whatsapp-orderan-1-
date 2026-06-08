const config = require('../../config');

module.exports = {
    name: 'menu',
    description: 'Menampilkan menu utama',
    permission: 'all', // semua member bisa akses

    async execute(sock, msg, args) {
        const sender = msg.key.participant || msg.key.remoteJid;
        const senderNumber = sender.split('@')[0].split(':')[0];
        const isOwner = config.ownerIds.includes(senderNumber) || config.ownerIds.includes(sender);
        const ownerTag = isOwner ? ' 👑 (Owner)' : '';
        const pushName = msg.pushName || 'User';
        const chatId = msg.key.remoteJid;

        // Hitung ping
        const startTime = Date.now();
        const ping = Date.now() - (msg.messageTimestamp * 1000);

        const menuText = `╭─〔 ${config.botName.toUpperCase()} 〕
│
├ User : @${senderNumber}${ownerTag}
├ Ping : ${Math.abs(ping)} ms
│
╰┈➤ ${config.prefix}welcome
    Toggle welcome message on/off
╰┈➤ ${config.prefix}setwelcome
    Set custom welcome message
╰┈➤ ${config.prefix}goodbye
    Toggle goodbye message on/off
╰┈➤ ${config.prefix}setbye
    Set custom goodbye message
│
╰┈➤ ${config.prefix}open
    Buka grup / jadwalkan buka grup
╰┈➤ ${config.prefix}close
    Tutup grup / jadwalkan tutup grup
╰┈➤ ${config.prefix}open group HH:MM
    Jadwalkan buka grup
╰┈➤ ${config.prefix}close group HH:MM
    Jadwalkan tutup grup
│
╰┈➤ ${config.prefix}del
    Hapus pesan yang di-reply
╰┈➤ ${config.prefix}myid
    Menampilkan WhatsApp ID pengguna
╰┈➤ ${config.prefix}owner
    Menampilkan nomor owner bot
╰┈➤ ${config.prefix}tagadmin
    Tag semua admin grup dengan pesan opsional
│
╰────────────`;

        await sock.sendMessage(chatId, {
            text: menuText,
            mentions: [sender],
        });
    },
};
