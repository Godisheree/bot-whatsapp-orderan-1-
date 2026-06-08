const { getGroupSetting } = require('../utils/database');

/**
 * Handle group participants update (member join/leave)
 * @param {Object} sock - Baileys socket instance
 * @param {Object} update - group participants update event
 */
async function handleGroupParticipants(sock, update) {
    const { id: groupId, participants, action } = update;

    try {
        const settings = getGroupSetting(groupId);

        if (action === 'add' && settings.welcome) {
            // Member baru masuk
            for (const participant of participants) {
                await sendWelcome(sock, groupId, participant, settings);
            }
        }

        if (action === 'remove' && settings.goodbye) {
            // Member keluar
            for (const participant of participants) {
                await sendGoodbye(sock, groupId, participant, settings);
            }
        }
    } catch (err) {
        console.error('[EVENT] Error handling group participants:', err.message);
    }
}

/**
 * Kirim welcome message
 */
async function sendWelcome(sock, groupId, participant, settings) {
    let welcomeText;

    if (settings.customWelcome) {
        // Pakai custom welcome
        welcomeText = settings.customWelcome.replace(/@user/g, `@${participant.split('@')[0]}`);
    } else {
        // Pakai default welcome dari PRD
        welcomeText = `*hi,* @${participant.split('@')[0]}

"*welcome to the group! hope you enjoy being here and feel free to join the conversation anytime*"

*ᴋᴀʀᴛᴜ ɪɴᴛʀᴏ (ᴡᴀᴊɪʙ ᴅɪ ɪsɪ) !!*

╰┈➤ ɴᴀᴍᴇ        ⨾
╰┈➤ ʟɪɴᴇ          ⨾
╰┈➤ ɢᴇɴᴅᴇʀ     ⨾
╰┈➤ ᴄɪᴛʏ          ⨾
╰┈➤ ʙɪᴀs          ⨾
╰┈➤ ᴄᴘ ғᴀᴠ       ⨾

*ᴡᴇʟᴄᴏᴍᴇ, ᴇɴᴊᴏʏ ʏᴏᴜʀ ɢʀᴏᴜᴘ 🇹🇭*`;
    }

    await sock.sendMessage(groupId, {
        text: welcomeText,
        mentions: [participant],
    });
}

/**
 * Kirim goodbye message
 */
async function sendGoodbye(sock, groupId, participant, settings) {
    let goodbyeText;

    if (settings.customGoodbye) {
        // Pakai custom goodbye
        let groupName = 'Group';
        try {
            const metadata = await sock.groupMetadata(groupId);
            groupName = metadata.subject;
        } catch (_) {}

        goodbyeText = settings.customGoodbye
            .replace(/@user/g, `@${participant.split('@')[0]}`)
            .replace(/@group/g, groupName);
    } else {
        // Pakai default goodbye dari PRD
        let groupName = 'Group';
        try {
            const metadata = await sock.groupMetadata(groupId);
            groupName = metadata.subject;
        } catch (_) {}

        goodbyeText = `*goodbye‼️ @${participant.split('@')[0]} thank you for being part of our group ${groupName}*`;
    }

    await sock.sendMessage(groupId, {
        text: goodbyeText,
        mentions: [participant],
    });
}

module.exports = { handleGroupParticipants };
