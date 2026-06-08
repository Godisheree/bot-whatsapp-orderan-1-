const config = require('../../config');

module.exports = {
    name: 'owner',
    description: 'Menampilkan nomor owner bot',
    permission: 'all',

    async execute(sock, msg, args) {
        const chatId = msg.key.remoteJid;

        // Format nomor owner untuk ditampilkan
        const ownerDisplay = '+' + config.ownerNumber.replace(/(\d{2})(\d{3})(\d{4})(\d+)/, '$1 $2-$3-$4');

        await sock.sendMessage(chatId, {
            text: `👤 Owner Bot\n${ownerDisplay}`,
        });
    },
};
