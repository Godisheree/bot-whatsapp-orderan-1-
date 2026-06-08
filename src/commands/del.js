const { hasPermission } = require('../utils/permissions');

module.exports = {
    name: 'del',
    description: 'Hapus pesan yang di-reply',
    permission: 'admin',

    async execute(sock, msg, args) {
        const chatId = msg.key.remoteJid;
        const sender = msg.key.participant || msg.key.remoteJid;

        // Cek permission
        if (!(await hasPermission(sock, chatId, sender))) {
            return await sock.sendMessage(chatId, {
                text: '❌ Kamu tidak punya akses untuk command ini.',
            });
        }

        // Cek apakah ada pesan yang di-reply
        const quotedMsg = msg.message?.extendedTextMessage?.contextInfo?.stanzaId;
        const quotedParticipant = msg.message?.extendedTextMessage?.contextInfo?.participant;

        if (!quotedMsg) {
            return await sock.sendMessage(chatId, {
                text: '⚠️ Reply pesan yang ingin dihapus.',
            });
        }

        try {
            await sock.sendMessage(chatId, {
                delete: {
                    remoteJid: chatId,
                    fromMe: false,
                    id: quotedMsg,
                    participant: quotedParticipant,
                },
            });

            await sock.sendMessage(chatId, { text: '✅ Message deleted.' });
        } catch (err) {
            console.error('[DEL] Error:', err.message);
            await sock.sendMessage(chatId, {
                text: '❌ Gagal menghapus pesan. Pastikan bot adalah admin.',
            });
        }
    },
};
