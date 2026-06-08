const { hasPermission } = require('../utils/permissions');
const { setGroupSetting } = require('../utils/database');

module.exports = {
    name: 'open',
    description: 'Buka grup / jadwalkan buka grup',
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

        // Cek apakah ini jadwal: !open group HH:MM
        if (args.length >= 2 && args[0].toLowerCase() === 'group') {
            const time = args[1];

            // Validasi format waktu HH:MM
            const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
            if (!timeRegex.test(time)) {
                return await sock.sendMessage(chatId, {
                    text: '⚠️ Format waktu salah. Gunakan format HH:MM (contoh: 07:00)',
                });
            }

            // Simpan jadwal ke database
            setGroupSetting(chatId, 'openSchedule', time);

            return await sock.sendMessage(chatId, {
                text: `✅ Jadwal berhasil diatur, grup akan dibuka pada jam ${time} setiap hari.`,
            });
        }

        // Buka grup langsung
        try {
            await sock.groupSettingUpdate(chatId, 'not_announcement');
            await sock.sendMessage(chatId, { text: 'GROUP OPENED 🔓' });
        } catch (err) {
            console.error('[OPEN] Error:', err.message);
            await sock.sendMessage(chatId, {
                text: '❌ Gagal membuka grup. Pastikan bot adalah admin.',
            });
        }
    },
};
