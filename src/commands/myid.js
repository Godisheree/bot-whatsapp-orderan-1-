module.exports = {
    name: 'myid',
    description: 'Menampilkan WhatsApp ID pengguna',
    permission: 'all',

    async execute(sock, msg, args) {
        const chatId = msg.key.remoteJid;
        const sender = msg.key.participant || msg.key.remoteJid;

        await sock.sendMessage(chatId, {
            text: `📌 Your ID:\n${sender}`,
        });
    },
};
