const { hasPermission } = require('../utils/permissions');
const { getGroupSetting, setGroupSetting } = require('../utils/database');

module.exports = {
    name: 'welcome',
    description: 'Toggle welcome message on/off',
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

        // Toggle welcome
        const settings = getGroupSetting(chatId);
        const newState = !settings.welcome;
        setGroupSetting(chatId, 'welcome', newState);

        const statusText = newState ? '✅ Welcome message enabled.' : '❌ Welcome message disabled.';
        await sock.sendMessage(chatId, { text: statusText });
    },
};
