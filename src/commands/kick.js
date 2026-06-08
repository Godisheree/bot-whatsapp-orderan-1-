const { hasPermission, isBotAdmin, isOwner } = require('../utils/permissions');

module.exports = {
    name: 'kick',
    description: 'Mengeluarkan anggota dari grup',
    permission: 'admin',

    async execute(sock, msg, args) {
        const chatId = msg.key.remoteJid;
        const sender = msg.key.participant || msg.key.remoteJid;

        console.log(`[KICK] ChatID: ${chatId}`);
        console.log(`[KICK] Sender: ${sender}`);
        
        // Pastikan dijalankan di dalam grup
        if (!chatId.endsWith('@g.us') && !chatId.endsWith('@lid')) {
            return await sock.sendMessage(chatId, {
                text: '⚠️ Command ini hanya bisa digunakan di dalam grup.',
            });
        }

        // Cek permission pengirim (harus admin/owner)
        if (!(await hasPermission(sock, chatId, sender))) {
            return await sock.sendMessage(chatId, {
                text: '❌ Kamu tidak punya akses untuk command ini (Hanya Admin/Owner).',
            });
        }

        // Cek apakah bot adalah admin
        if (!(await isBotAdmin(sock, chatId))) {
            return await sock.sendMessage(chatId, {
                text: '❌ Bot harus menjadi admin grup untuk menggunakan command ini.',
            });
        }

        let targetJid = null;

        // 1. Ambil dari reply pesan
        const quotedParticipant = msg.message?.extendedTextMessage?.contextInfo?.participant;
        if (quotedParticipant) {
            targetJid = quotedParticipant;
        }

        // 2. Ambil dari tag/mention
        const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        if (!targetJid && mentions.length > 0) {
            targetJid = mentions[0];
        }

        // 3. Ambil dari argumen (nomor HP manual)
        if (!targetJid && args.length > 0) {
            const rawNum = args[0].replace(/[^0-9]/g, '');
            if (rawNum.length >= 9) {
                targetJid = `${rawNum}@s.whatsapp.net`;
            }
        }

        // Cek jika target valid
        if (!targetJid) {
            return await sock.sendMessage(chatId, {
                text: '⚠️ Silakan tag/mention orangnya, reply pesannya, atau tulis nomornya. Contoh: `!kick @nama` atau reply pesannya dengan ketik `!kick`.',
            });
        }

        // Bersihkan formatting JID (kadang ada port/suffix tambahan dari Baileys)
        const botJid = sock.user.id.replace(/:\d+/, '');
        const cleanTargetJid = targetJid.replace(/:\d+/, '');

        // Cegah kick bot sendiri
        if (cleanTargetJid === botJid) {
            return await sock.sendMessage(chatId, {
                text: '❌ Tidak bisa mengeluarkan bot itu sendiri.',
            });
        }

        // Cegah kick owner
        if (isOwner(cleanTargetJid)) {
            return await sock.sendMessage(chatId, {
                text: '❌ Tidak bisa mengeluarkan owner bot.',
            });
        }

        try {
            await sock.groupParticipantsUpdate(chatId, [cleanTargetJid], 'remove');
            const targetNumber = cleanTargetJid.split('@')[0];
            await sock.sendMessage(chatId, {
                text: `✅ Berhasil mengeluarkan @${targetNumber} dari grup.`,
                mentions: [cleanTargetJid],
            });
        } catch (err) {
            console.error('[KICK] Error:', err.message);
            await sock.sendMessage(chatId, {
                text: '❌ Gagal mengeluarkan anggota. Silakan coba lagi nanti.',
            });
        }
    },
};
