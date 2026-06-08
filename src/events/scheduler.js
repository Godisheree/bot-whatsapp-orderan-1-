const { getAllGroups, setGroupSetting } = require('../utils/database');
const config = require('../../config');

// Track menit terakhir yang sudah dieksekusi agar tidak double execute
let lastExecuted = {};
let schedulerInterval = null;

/**
 * Dapatkan waktu sekarang dalam timezone Asia/Jakarta
 * @returns {string} waktu format HH:MM
 */
function getCurrentTimeWIB() {
    const now = new Date();
    // Gunakan en-GB untuk memastikan format 24 jam tanpa AM/PM
    const options = { timeZone: config.timezone, hour: '2-digit', minute: '2-digit', hour12: false };
    return now.toLocaleTimeString('en-GB', options);
}

/**
 * Start scheduler — cek jadwal buka/tutup grup setiap 30 detik
 * @param {Object} sock - Baileys socket instance
 */
function startScheduler(sock) {
    if (schedulerInterval) {
        clearInterval(schedulerInterval);
        console.log('[SCHEDULER] Stopping previous scheduler instance...');
    }

    console.log('[SCHEDULER] Scheduler started.');

    schedulerInterval = setInterval(async () => {
        const currentTime = getCurrentTimeWIB();
        const groups = getAllGroups();

        for (const [groupId, settings] of Object.entries(groups)) {
            const openKey = `open_${groupId}_${currentTime}`;
            const closeKey = `close_${groupId}_${currentTime}`;

            // Cek jadwal buka grup
            if (settings.openSchedule === currentTime && !lastExecuted[openKey]) {
                lastExecuted[openKey] = true;
                try {
                    await sock.groupSettingUpdate(groupId, 'not_announcement');
                    await sock.sendMessage(groupId, { text: 'GROUP OPENED 🔓' });
                    console.log(`[SCHEDULER] Group ${groupId} opened at ${currentTime} based on recurring schedule.`);
                } catch (err) {
                    console.error(`[SCHEDULER] Error opening group ${groupId}:`, err.message);
                    // Hapus tanda eksekusi jika gagal agar bisa dicoba lagi
                    delete lastExecuted[openKey];
                }
            }

            // Cek jadwal tutup grup
            if (settings.closeSchedule === currentTime && !lastExecuted[closeKey]) {
                lastExecuted[closeKey] = true;
                try {
                    await sock.groupSettingUpdate(groupId, 'announcement');
                    await sock.sendMessage(groupId, { text: 'GROUP CLOSED 🔒' });
                    console.log(`[SCHEDULER] Group ${groupId} closed at ${currentTime} based on recurring schedule.`);
                } catch (err) {
                    console.error(`[SCHEDULER] Error closing group ${groupId}:`, err.message);
                    // Hapus tanda eksekusi jika gagal agar bisa dicoba lagi
                    delete lastExecuted[closeKey];
                }
            }
        }

        // Bersihkan lastExecuted setiap pergantian menit
        // Ini untuk mencegah eksekusi berulang jika cron job berjalan lebih dari sekali dalam menit yang sama
        const currentMinuteKeys = Object.keys(lastExecuted).filter(key => key.endsWith(`_${currentTime}`));
        const newLastExecuted = {};
        currentMinuteKeys.forEach(key => {
            newLastExecuted[key] = true;
        });
        lastExecuted = newLastExecuted;

    }, 30000); // Cek setiap 30 detik
}

module.exports = { startScheduler };

