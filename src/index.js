const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');
const path = require('path');
const qrcodeTerminal = require('qrcode-terminal');
const config = require('../config');
const { handleGroupParticipants } = require('./events/groupParticipants');
const { startScheduler } = require('./events/scheduler');

// Load semua commands secara dinamis
const commands = new Map();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    commands.set(command.name, command);
    if (command.alias && Array.isArray(command.alias)) {
        for (const alias of command.alias) {
            commands.set(alias, command);
        }
    }
}
console.log(`[COMMANDS] Loaded total cmd = ${commandFiles.length}`);

// Reconnect/backoff config
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 6;
const BASE_RECONNECT_DELAY = 5000; // ms

/**
 * Start bot WhatsApp
 */
async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('./auth_state');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: ['Group Bot', 'Chrome', '1.0.0'],
    });

    // Event: connection update
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        // Handle QR code — tampilkan instruksi dan render QR di terminal
        if (qr) {
            console.log('\n[BOT] ========================================');
            console.log('[BOT]  Scan QR Code dengan WhatsApp kamu!');
            console.log('[BOT]  Buka WhatsApp > Linked Devices > Link a Device');
            console.log('[BOT] ========================================');
            qrcodeTerminal.generate(qr, { small: true });
            console.log('');
        }

        if (connection === 'close') {
            const reason = lastDisconnect?.error?.output?.statusCode;
            const shouldReconnect = reason !== DisconnectReason.loggedOut;

            console.log(`[BOT] Connection closed. Reason: ${reason}`);

            if (shouldReconnect) {
                // Exponential backoff with capped attempts
                if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
                    reconnectAttempts++;
                    const delay = BASE_RECONNECT_DELAY * Math.pow(2, reconnectAttempts - 1);
                    console.log(`[BOT] Reconnecting in ${delay}ms... (Attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);
                    setTimeout(() => {
                        startBot().catch((err) => {
                            console.error('[BOT] Reconnection attempt failed:', err?.message || err);
                        });
                    }, delay);
                } else {
                    console.error('[BOT] Max reconnection attempts reached. Exiting process to avoid loops.');
                    process.exit(1);
                }
            } else {
                console.log('[BOT] Logged out. Silahkan hapus folder auth_state dan scan ulang.');
            }
        }

        if (connection === 'open') {
            console.log('[BOT] ✅ Connected to WhatsApp!');
            // Reset reconnect attempts on successful connection
            reconnectAttempts = 0;

            // Start scheduler dengan instance socket terbaru
            try {
                startScheduler(sock);
            } catch (err) {
                console.error('[BOT] Gagal memulai scheduler:', err?.message || err);
            }
        }
    });

    // Event: save credentials
    sock.ev.on('creds.update', saveCreds);

    // Event: pesan masuk
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const msg of messages) {
            try {
                // Skip pesan dari bot sendiri (di-disable agar bot bisa merespon chat dari nomornya sendiri)
                // if (msg.key.fromMe) continue;

                const chatId = msg.key.remoteJid;

                // Skip jika bukan dari grup, kecuali chat pribadi dari owner / bot sendiri
                const isGroup = chatId && chatId.endsWith && chatId.endsWith('@g.us');
                if (!isGroup) {
                    const sender = msg.key.participant || chatId;
                    const senderNumber = sender.split('@')[0].split(':')[0];
                    const isOwner = msg.key.fromMe || (Array.isArray(config.ownerIds) && (config.ownerIds.includes(senderNumber) || config.ownerIds.includes(sender)));
                    if (!isOwner) continue;
                }

                // Ambil teks pesan
                const messageText =
                    msg.message?.conversation ||
                    msg.message?.extendedTextMessage?.text ||
                    msg.message?.imageMessage?.caption ||
                    msg.message?.videoMessage?.caption ||
                    '';

                if (!messageText) continue;

                // Cek apakah pesan diawali prefix
                if (!messageText.startsWith(config.prefix)) continue;

                // Parse command dan arguments
                const fullArgs = messageText.slice(config.prefix.length).trim().split(/\s+/);
                const commandName = fullArgs.shift().toLowerCase();
                const args = fullArgs;

                console.log(`[CMD] ${commandName} from ${msg.key.participant || chatId}`);

                // Cari dan jalankan command
                const command = commands.get(commandName);
                if (command) {
                    try {
                        await command.execute(sock, msg, args);
                    } catch (err) {
                        console.error(`[BOT] Error executing command ${commandName}:`, err?.message || err);
                        // Kirimkan pemberitahuan ke chat (jika memungkinkan)
                        try {
                            await sock.sendMessage(chatId, { text: '❌ Terjadi error saat menjalankan command. Coba lagi nanti.' });
                        } catch (_) {}
                    }
                } else {
                    // Optional: ignore unknown commands to avoid spam
                    // await sock.sendMessage(chatId, { text: `❓ Command tidak dikenal: ${commandName}` });
                }
            } catch (err) {
                console.error('[BOT] Error handling message:', err?.message || err);
            }
        }
    });

    // Event: group participants update (welcome/goodbye)
    sock.ev.on('group-participants.update', async (update) => {
        try {
            await handleGroupParticipants(sock, update);
        } catch (err) {
            console.error('[BOT] Error handling group participants:', err?.message || err);
        }
    });
}

// Start!
console.log('[BOT] Starting WhatsApp Group Bot...');
startBot().catch((err) => {
    console.error('[BOT] Fatal error:', err);
    process.exit(1);
});
