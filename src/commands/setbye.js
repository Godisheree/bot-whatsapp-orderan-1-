const { hasPermission } = require('../utils/permissions');
const { setGroupSetting } = require('../utils/database');

module.exports = {
    name: 'setbye',
    description: 'Set custom goodbye message',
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

        // Cek apakah ada teks setelah command
        if (args.length === 0) {
            return await sock.sendMessage(chatId, {
                text: '⚠️ Format: !setbye <pesan>\n\nVariabel:\n@user = mention member keluar\n@group = nama grup\n\nContoh: !setbye Goodbye @user dari @group!',
            });
        }

        const config = require('../../config');
        const messageText =
            msg.message?.conversation ||
            msg.message?.extendedTextMessage?.text ||
            msg.message?.imageMessage?.caption ||
            msg.message?.videoMessage?.caption ||
            '';

        const commandLength = config.prefix.length + 'setbye'.length;
        const customText = messageText.slice(messageText.toLowerCase().indexOf(config.prefix + 'setbye') + commandLength).trim();
        
        setGroupSetting(chatId, 'customGoodbye', customText);

        await sock.sendMessage(chatId, {
            text: `✅ Custom goodbye message berhasil diset:\n\n${customText}`,
        });
    },
};
