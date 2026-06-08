const config = require('../../config');

/**
 * Cek apakah sender adalah owner bot
 * @param {string} sender - JID pengirim
 * @returns {boolean}
 */
function isOwner(sender) {
    // Ambil nomor murni / ID tanpa domain dan suffix
    const senderNumber = sender.split('@')[0].split(':')[0];
    return config.ownerIds.includes(senderNumber) || config.ownerIds.includes(sender);
}

/**
 * Cek apakah sender adalah admin grup
 * @param {Object} sock - Baileys socket instance
 * @param {string} groupId - ID grup
 * @param {string} sender - JID pengirim
 * @returns {Promise<boolean>}
 */
async function isAdmin(sock, groupId, sender) {
    try {
        const groupMetadata = await sock.groupMetadata(groupId);
        const admins = groupMetadata.participants
            .filter((p) => p.admin === 'admin' || p.admin === 'superadmin')
            .map((p) => p.id.replace(/:\\d+/, ''));
        
        const cleanSender = sender.replace(/:\\d+/, '');
        const isUserAdmin = admins.includes(cleanSender);
        
        if (!isUserAdmin) {
            console.log(`[PERMISSIONS] User ${cleanSender} is not an admin. Admins:`, admins);
        }
        
        return isUserAdmin;
    } catch (err) {
        console.error('[PERMISSIONS] Error checking admin:', err.message);
        return false;
    }
}

/**
 * Cek apakah bot adalah admin di grup
 * @param {Object} sock - Baileys socket instance
 * @param {string} groupId - ID grup
 * @returns {Promise<boolean>}
 */
async function isBotAdmin(sock, groupId) {
    try {
        const groupMetadata = await sock.groupMetadata(groupId);
        console.log(`[PERMISSIONS - BOT ADMIN CHECK] Full Group Metadata:`, groupMetadata);
        // Normalisasi JID bot ke nomor murni
        const botNumber = sock.user.id.split('@')[0].split(':')[0];
        const admins = groupMetadata.participants
            .filter((p) => p.admin === 'admin' || p.admin === 'superadmin')

                        // Normalisasi JID admin ke nomor murni
            .map((p) => p.jid.split('@')[0].split(':')[0]); 

        console.log(`[PERMISSIONS - BOT ADMIN CHECK] Bot Number: ${botNumber}`);
        console.log(`[PERMISSIONS - BOT ADMIN CHECK] Group Admins:`, admins);

        return admins.includes(botNumber);
    } catch (err) {
        console.error('[PERMISSIONS] Error checking bot admin:', err.message);
        return false;
    }
}

/**
 * Cek apakah sender punya permission (admin ATAU owner)
 * @param {Object} sock - Baileys socket instance
 * @param {string} groupId - ID grup
 * @param {string} sender - JID pengirim
 * @returns {Promise<boolean>}
 */
async function hasPermission(sock, groupId, sender) {
    if (isOwner(sender)) return true;
    return await isAdmin(sock, groupId, sender);
}

module.exports = {
    isOwner,
    isAdmin,
    isBotAdmin,
    hasPermission,
};
