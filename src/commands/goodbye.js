const { hasPermission } = require('../utils/permissions');
const { getGroupSetting, setGroupSetting } = require('../utils/database');

module.exports = {
    name: 'goodbye',
    description: 'Toggle goodbye message on/off',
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

        // Toggle goodbye
        const settings = getGroupSetting(chatId);
        const newState = !settings.goodbye;
        setGroupSetting(chatId, 'goodbye', newState);

        const statusText = newState ? '✅ Goodbye message enabled.' : '❌ Goodbye message disabled.';
        await sock.sendMessage(chatId, { text: statusText });
    },
};
