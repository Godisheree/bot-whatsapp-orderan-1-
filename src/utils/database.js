const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'database', 'groupSettings.json');

/**
 * Baca seluruh data dari database JSON
 * @returns {Object} data database
 */
function readDB() {
    try {
        if (!fs.existsSync(DB_PATH)) {
            fs.writeFileSync(DB_PATH, '{}', 'utf-8');
            return {};
        }
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        return JSON.parse(raw || '{}');
    } catch (err) {
        console.error('[DATABASE] Error reading database:', err.message);
        return {};
    }
}

/**
 * Tulis data ke database JSON
 * @param {Object} data - data yang akan ditulis
 */
function writeDB(data) {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
        console.error('[DATABASE] Error writing database:', err.message);
    }
}

/**
 * Ambil setting untuk grup tertentu
 * @param {string} groupId - ID grup
 * @returns {Object} setting grup
 */
function getGroupSetting(groupId) {
    const db = readDB();
    if (!db[groupId]) {
        db[groupId] = {
            welcome: false,
            goodbye: false,
            customWelcome: '',
            customGoodbye: '',
            openSchedule: '',
            closeSchedule: '',
        };
        writeDB(db);
    }
    return db[groupId];
}

/**
 * Update setting tertentu untuk grup
 * @param {string} groupId - ID grup
 * @param {string} key - key yang akan diupdate
 * @param {*} value - value baru
 */
function setGroupSetting(groupId, key, value) {
    const db = readDB();
    if (!db[groupId]) {
        db[groupId] = {
            welcome: false,
            goodbye: false,
            customWelcome: '',
            customGoodbye: '',
            openSchedule: '',
            closeSchedule: '',
        };
    }
    db[groupId][key] = value;
    writeDB(db);
}

/**
 * Ambil semua data grup (untuk scheduler)
 * @returns {Object} semua data grup
 */
function getAllGroups() {
    return readDB();
}

module.exports = {
    getGroupSetting,
    setGroupSetting,
    getAllGroups,
};
