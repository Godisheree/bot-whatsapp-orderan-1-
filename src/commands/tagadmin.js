const config = require('../../config');

module.exports = {
    name: 'tagadmin',
    description: 'Tag semua admin grup',
    permission: 'all',

    async execute(sock, msg, args) {
        const chatId = msg.key.remoteJid;

        // Pastikan dijalankan di dalam grup
        if (!chatId.endsWith('@g.us')) {
            return await sock.sendMessage(chatId, {
                text: '⚠️ Command ini hanya bisa digunakan di dalam grup.',
            });
        }

        try {
            // Ambil metadata grup
            const groupMetadata = await sock.groupMetadata(chatId);
            const participants = groupMetadata.participants || [];

            // Saring admin
            const admins = participants.filter(
                (p) => p.admin === 'admin' || p.admin === 'superadmin'
            );

            if (admins.length === 0) {
                return await sock.sendMessage(chatId, {
                    text: '⚠️ Tidak ditemukan admin di grup ini.',
                });
            }

            // Pesan opsional dari argumen
            const userMessage = args.length > 0 ? args.join(' ') : 'Tidak ada pesan khusus';

            // Siapkan list mention dan teks
            let adminMentionsText = '';
            const mentionJids = [];

            admins.forEach((admin) => {
                const cleanJid = admin.id.replace(/:\d+/, '');
                const number = cleanJid.split('@')[0];
                adminMentionsText += `• @${number}\n`;
                mentionJids.push(cleanJid);
            });

            const text = `📢 *PANGGILAN UNTUK ADMIN* 📢\n\n` +
                `👤 *Pengirim:* @${(msg.key.participant || msg.key.remoteJid).split('@')[0].split(':')[0]}\n` +
                `📝 *Pesan:* ${userMessage}\n\n` +
                `📋 *Daftar Admin:*\n${adminMentionsText}`;

            // Masukkan juga pengirim ke list mention agar namanya ter-tag di Pengirim
            const senderJid = (msg.key.participant || msg.key.remoteJid).replace(/:\d+/, '');
            if (!mentionJids.includes(senderJid)) {
                mentionJids.push(senderJid);
            }

            await sock.sendMessage(chatId, {
                text: text,
                mentions: mentionJids,
            });

        } catch (err) {
            console.error('[TAGADMIN] Error:', err.message);
            await sock.sendMessage(chatId, {
                text: '❌ Gagal melakukan tag admin. Silakan coba lagi nanti.',
            });
        }
    },
};
