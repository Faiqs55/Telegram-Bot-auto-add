const express = require('express');
const { TelegramClient } = require('telegram');
const { StringSession } = require('telegram/sessions');
const db = require('../db');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

// Helper to get client for a user
async function getTelegramClient(userId) {
    const result = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
    const user = result.rows[0];
    const client = new TelegramClient(new StringSession(user.telegram_session || ''), parseInt(user.api_id), user.api_hash, {
        connectionRetries: 5,
    });
    return { client, user };
}

// Connect Telegram (Send Code)
router.post('/connect', authenticateToken, async (req, res) => {
    const { client, user } = await getTelegramClient(req.user.id);
    try {
        await client.connect();
        const result = await client.sendCode(
            { apiId: parseInt(user.api_id), apiHash: user.api_hash },
            user.phone_number
        );
        // Store phoneCodeHash temporarily in session or memory if needed
        // For simplicity, we'll assume the client state is managed by the user
        res.json({ success: true, phoneCodeHash: result.phoneCodeHash });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Verify Code and Save Session
router.post('/verify', authenticateToken, async (req, res) => {
    const { code, phoneCodeHash } = req.body;
    const { client, user } = await getTelegramClient(req.user.id);
    try {
        await client.connect();
        await client.signIn({
            phoneNumber: user.phone_number,
            phoneCodeHash: phoneCodeHash,
            phoneCode: async () => code,
        });
        const sessionString = client.session.save();
        await db.query('UPDATE users SET telegram_session = $1 WHERE id = $2', [sessionString, req.user.id]);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Add User to Group
router.post('/add-user', authenticateToken, async (req, res) => {
    const { targetUser, groupUsername } = req.body;
    const { client } = await getTelegramClient(req.user.id);
    try {
        await client.connect();
        // Using Api.channels.InviteToChannel or similar
        // Note: GramJS Api objects need to be imported if used directly
        const { Api } = require('telegram');
        await client.invoke(
            new Api.channels.InviteToChannel({
                channel: groupUsername,
                users: [targetUser],
            })
        );
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
