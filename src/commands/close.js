const { hasPermission } = require('../utils/permissions');
const { setGroupSetting } = require('../utils/database');

module.exports = {
    name: 'close',
    description: 'Tutup grup / jadwalkan tutup grup',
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

        // Cek apakah ini jadwal: !close group HH:MM
        if (args.length >= 2 && args[0].toLowerCase() === 'group') {
            const time = args[1];

            // Validasi format waktu HH:MM
            const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
            if (!timeRegex.test(time)) {
                return await sock.sendMessage(chatId, {
                    text: '⚠️ Format waktu salah. Gunakan format HH:MM (contoh: 23:00)',
                });
            }

            // Simpan jadwal ke database
            setGroupSetting(chatId, 'closeSchedule', time);

            return await sock.sendMessage(chatId, {
                text: `✅ Jadwal berhasil diatur, grup akan ditutup pada jam ${time} setiap hari.`,
            });
        }

        // Tutup grup langsung
        try {
            await sock.groupSettingUpdate(chatId, 'announcement');
            await sock.sendMessage(chatId, { text: 'GROUP CLOSED 🔒' });
        } catch (err) {
            console.error('[CLOSE] Error:', err.message);
            await sock.sendMessage(chatId, {
                text: '❌ Gagal menutup grup. Pastikan bot adalah admin.',
            });
        }
    },
};
