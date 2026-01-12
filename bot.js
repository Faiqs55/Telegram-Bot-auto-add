require('dotenv').config();
const { Telegraf } = require('telegraf');
const { HttpsProxyAgent } = require('https-proxy-agent');
const http = require('http');

// Mini server for Render/Cloud Health Checks
http.createServer((req, res) => {
    res.writeHead(200);
    res.end('Bot is running!');
}).listen(process.env.PORT || 3000);

// Proxy settings (needed only if running locally in Pakistan)
const proxy = process.env.PROXY;
let agent;

if (proxy) {
    try {
        console.log(`🌐 Using proxy: ${proxy}`);
        agent = new HttpsProxyAgent(proxy);
    } catch (e) {
        console.error('❌ Invalid Proxy URL in .env file!');
    }
}

const bot = new Telegraf(process.env.BOT_TOKEN, {
    telegram: { agent }
});

// The group ID you want to create an invite link for
const groupId = process.env.GROUP_ID;

console.log('🤖 Bot is starting...');

// Helper to find your Group ID
// Just add your bot to a group and send a message, it will print the ID here!
bot.on('message', (ctx, next) => {
    if (ctx.chat.type !== 'private') {
        console.log(`\n📍 Found Group!`);
        console.log(`Group Name: ${ctx.chat.title}`);
        console.log(`Group ID: ${ctx.chat.id}`);
        console.log(`Copy this ID into your .env file!\n`);
    }
    return next();
});

// Help command
bot.start((ctx) => {
    ctx.reply('Welcome! Use /invite to get the group invite link.');
});

// Command to generate and send invite link
bot.command('invite', async (ctx) => {
    if (!groupId) {
        return ctx.reply('❌ Group ID is not configured in the server .env file.');
    }

    try {
        console.log(`Creating invite link for group: ${groupId}`);

        // Generate a new invite link
        // Note: The bot MUST be an administrator in the group for this to work
        const inviteLink = await ctx.telegram.createChatInviteLink(groupId, {
            name: `Invite for ${ctx.from.first_name}`,
            member_limit: 1, // Optional: limit to 1 use
        });

        ctx.reply(`Here is your invite link: ${inviteLink.invite_link}\n\nThis link is unique and can be used once.`);

    } catch (error) {
        console.error('Error creating invite link:', error);
        if (error.description && error.description.includes('chat not found')) {
            ctx.reply('❌ Error: Group not found. Make sure the BOT_TOKEN and GROUP_ID are correct, and that the bot is a member of the group.');
        } else if (error.description && error.description.includes('not enough rights')) {
            ctx.reply('❌ Error: Bot is not an admin! Please make the bot an administrator in the group.');
        } else {
            ctx.reply('❌ An error occurred while generating the invite link.');
        }
    }
});

// Generic message handler
bot.on('text', (ctx) => {
    ctx.reply('I only understand /invite for now. Try typing /invite!');
});

bot.launch().then(async () => {
    console.log('🔄 Connecting to Telegram...');
    try {
        // Force a connection check
        const me = await bot.telegram.getMe();
        console.log(`✅ Bot is online! Logged in as: @${me.username}`);
        console.log('📢 Waiting for messages in your group to find the ID...');
    } catch (err) {
        console.error('❌ Connection failed. Your proxy might be dead or too slow.');
        console.error('Error details:', err.message);
        process.exit(1);
    }
}).catch((err) => {
    console.error('❌ Failed to launch bot:', err);
});

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
