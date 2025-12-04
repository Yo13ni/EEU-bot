// bot.js - UPDATED WITH MENU & BETTER HANDLING
const TelegramBot = require('node-telegram-bot-api');
require('dotenv').config();

// Get tokens from .env
const token = process.env.BOT_TOKEN || 'YOUR_BOT_TOKEN_HERE';
const FORWARD_TO_ID = process.env.FORWARD_TO_ID || 'YOUR_CHAT_ID_HERE';

// Initialize bot
const bot = new TelegramBot(token, { polling: true });

console.log('⚡ Complaint Bot Started!');
console.log(`📤 Forwarding to: ${FORWARD_TO_ID}`);

// Store user states
const userStates = {};

// =====================
// COMMAND: /start
// =====================
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    
    // Reset any previous state
    userStates[chatId] = {
        step: 'waitingForCustomerId',
        complaint: {}
    };
    
    const welcomeMessage = `
⚡ *ELECTRIC AGENCY COMPLAINTS*

*How to submit complaint:*
1️⃣ Send your *Customer ID* (numbers only)
2️⃣ Send *photo* of meter reading
3️⃣ Briefly describe the problem

*Example:* "My bill shows 500 units but meter shows 300"

📋 *Menu Commands:*
/restart - Start new complaint
/home   - Back to main menu  
/about  - About this bot
/help   - Show help guide
/cancel - Cancel current complaint

⚠️ *Please send your CUSTOMER ID now:*
    `;
    
    bot.sendMessage(chatId, welcomeMessage, { 
        parse_mode: 'Markdown',
        reply_markup: {
            keyboard: [
                ['📝 Submit New Complaint'],
                ['ℹ️ About Bot', '❓ Help']
            ],
            resize_keyboard: true,
            one_time_keyboard: false
        }
    });
});

// =====================
// COMMAND: /restart
// =====================
bot.onText(/\/restart/, (msg) => {
    const chatId = msg.chat.id;
    userStates[chatId] = {
        step: 'waitingForCustomerId',
        complaint: {}
    };
    
    bot.sendMessage(chatId, '🔄 *Starting new complaint...*\n\nPlease send your *Customer ID* (numbers only):', {
        parse_mode: 'Markdown'
    });
});

// =====================
// COMMAND: /home
// =====================
bot.onText(/\/home/, (msg) => {
    const chatId = msg.chat.id;
    delete userStates[chatId];
    
    const homeMessage = `
🏠 *Main Menu*

Welcome to Electric Agency Complaints Bot!

Choose an option:
• /start - Submit a new complaint
• /about - About this bot
• /help  - Help guide

Or tap the buttons below!
    `;
    
    bot.sendMessage(chatId, homeMessage, {
        parse_mode: 'Markdown',
        reply_markup: {
            keyboard: [
                ['📝 Submit New Complaint'],
                ['ℹ️ About Bot', '❓ Help']
            ],
            resize_keyboard: true,
            one_time_keyboard: false
        }
    });
});

// =====================
// COMMAND: /about
// =====================
bot.onText(/\/about/, (msg) => {
    const aboutText = `
🤖 *ABOUT THIS BOT*

*Electric Agency Complaint System*
Version 1.0

*Purpose:*
This bot helps customers submit complaints about:
• Wrong meter readings
• Overcharged bills  
• Missing bills
• Billing disputes

*How it works:*
1. You submit complaint with meter photo
2. Complaint goes directly to Head Office
3. We review within 48 hours
4. You get updates

*Office Contact:*
📞 Phone: 123-456-7890
📍 Address: Main Office, City
⏰ Hours: 9AM-5PM (Mon-Fri)

*Developed for:* Electric Agency Customers
    `;
    
    bot.sendMessage(msg.chat.id, aboutText, { 
        parse_mode: 'Markdown',
        reply_markup: {
            inline_keyboard: [[
                { text: '📝 Submit Complaint', callback_data: 'start_complaint' },
                { text: '🏠 Main Menu', callback_data: 'main_menu' }
            ]]
        }
    });
});

// Handle inline keyboard callbacks
bot.on('callback_query', (callbackQuery) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    
    if (callbackQuery.data === 'start_complaint') {
        userStates[chatId] = {
            step: 'waitingForCustomerId',
            complaint: {}
        };
        bot.sendMessage(chatId, 'Please send your *Customer ID* (numbers only):', {
            parse_mode: 'Markdown'
        });
    } else if (callbackQuery.data === 'main_menu') {
        delete userStates[chatId];
        bot.sendMessage(chatId, '🏠 Back to main menu. Send /start to begin.');
    }
});

// =====================
// COMMAND: /help
// =====================
bot.onText(/\/help/, (msg) => {
    const helpText = `
📋 *HELP GUIDE*

*How to Submit Complaint:*
1. Send /start
2. Enter Customer ID (numbers only)
3. Send clear photo of meter reading
4. Describe the problem briefly

*Common Issues:*
• *Photo not sending?* Make sure it's a photo (not file/document)
• *Wrong Customer ID?* Send /restart to start over
• *Need to cancel?* Send /cancel anytime

*Available Commands:*
/start   - Begin complaint process
/restart - Start new complaint
/home    - Return to main menu
/about   - About this bot
/help    - This help guide
/cancel  - Cancel current complaint

*Contact Support:*
📞 Call: 123-456-7890
⏰ Hours: 9AM-5PM
    `;
    
    bot.sendMessage(msg.chat.id, helpText, { parse_mode: 'Markdown' });
});

// =====================
// COMMAND: /cancel
// =====================
bot.onText(/\/cancel/, (msg) => {
    const chatId = msg.chat.id;
    delete userStates[chatId];
    bot.sendMessage(chatId, '❌ Complaint cancelled. Send /start to begin again.');
});

// =====================
// HANDLE BUTTON TAPS
// =====================
bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    
    if (text === '📝 Submit New Complaint') {
        userStates[chatId] = {
            step: 'waitingForCustomerId',
            complaint: {}
        };
        bot.sendMessage(chatId, 'Please send your *Customer ID* (numbers only):', {
            parse_mode: 'Markdown'
        });
    } else if (text === 'ℹ️ About Bot') {
        // Trigger about command
        bot.onText(/\/about/, { chatId: chatId });
        // Send about message directly
        const aboutText = `🤖 *ABOUT THIS BOT*\n\nThis bot helps submit complaints to Head Office.\n\nSend /start to begin complaint.`;
        bot.sendMessage(chatId, aboutText, { parse_mode: 'Markdown' });
    } else if (text === '❓ Help') {
        // Send help message
        bot.sendMessage(chatId, 'Need help? Send /help for detailed guide.');
    }
});

// =====================
// HANDLE TEXT MESSAGES
// =====================
bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    
    // Skip if it's a command, button, or not text
    if (!text || text.startsWith('/')) return;
    if (text === '📝 Submit New Complaint' || text === 'ℹ️ About Bot' || text === '❓ Help') return;
    
    const state = userStates[chatId];
    if (!state) {
        bot.sendMessage(chatId, 'Please send /start to begin a complaint.');
        return;
    }
    
    switch (state.step) {
        case 'waitingForCustomerId':
            if (!/^\d+$/.test(text)) {
                bot.sendMessage(chatId, '❌ Please enter numbers only for Customer ID\n\nExample: 123456');
                return;
            }
            
            state.complaint.customerId = text;
            state.step = 'waitingForPhoto';
            
            bot.sendMessage(chatId, 
                `✅ Customer ID: *${text}*\n\n📸 Now send a *CLEAR PHOTO* of your meter reading.\n\n⚠️ *Please send as PHOTO (not file/document)*\nMake sure the meter number and digits are visible.`,
                { parse_mode: 'Markdown' }
            );
            break;
            
        case 'waitingForDescription':
            state.complaint.description = text;
            state.complaint.timestamp = new Date().toLocaleString();
            
            // FORWARD COMPLAINT TO ADMIN
            forwardComplaintToAdmin(chatId, state.complaint);
            
            // Send ticket to user
            const ticketNumber = 'TKT-' + Date.now().toString().slice(-6);
            bot.sendMessage(chatId, 
                `✅ *COMPLAINT SUBMITTED!*\n\n` +
                `🎫 Ticket: *${ticketNumber}*\n` +
                `👤 Customer ID: *${state.complaint.customerId}*\n` +
                `📅 Date: *${state.complaint.timestamp}*\n\n` +
                `📞 We will review within 48 hours.\n` +
                `Keep this ticket number for reference.\n\n` +
                `Send /start for new complaint or /home for menu.`,
                { 
                    parse_mode: 'Markdown',
                    reply_markup: { remove_keyboard: true }
                }
            );
            
            // Clear user state
            delete userStates[chatId];
            break;
    }
});

// =====================
// HANDLE PHOTOS
// =====================
bot.on('photo', async (msg) => {
    const chatId = msg.chat.id;
    const state = userStates[chatId];
    
    if (!state) {
        bot.sendMessage(chatId, 'Please send /start to begin a complaint.');
        return;
    }
    
    if (state.step !== 'waitingForPhoto') {
        // User sent photo when we expected text
        if (state.step === 'waitingForCustomerId') {
            bot.sendMessage(chatId, '❌ Please send your *Customer ID* (numbers only), not a photo.', {
                parse_mode: 'Markdown'
            });
        } else if (state.step === 'waitingForDescription') {
            bot.sendMessage(chatId, '❌ Please *describe the problem* in text, not a photo.', {
                parse_mode: 'Markdown'
            });
        }
        return;
    }
    
    // Get the best quality photo
    const photoId = msg.photo[msg.photo.length - 1].file_id;
    state.complaint.photoId = photoId;
    state.step = 'waitingForDescription';
    
    // Send confirmation
    await bot.sendMessage(chatId, '✅ Photo received!');
    await bot.sendMessage(chatId, 
        '📝 Now please briefly *describe the problem*:\n\n' +
        '*Examples:*\n' +
        '• "Bill shows 500 units but meter shows 300"\n' +
        '• "I was charged double this month"\n' +
        '• "I didn\'t receive my bill"',
        { parse_mode: 'Markdown' }
    );
});

// =====================
// HANDLE DOCUMENTS/FILES (when user sends file instead of photo)
// =====================
bot.on('document', (msg) => {
    const chatId = msg.chat.id;
    const state = userStates[chatId];
    
    if (!state) return;
    
    if (state.step === 'waitingForPhoto') {
        bot.sendMessage(chatId, 
            '❌ Please send a *PHOTO* (not a file/document).\n\n' +
            '📱 *On mobile:* Use camera or gallery to send as photo\n' +
            '💻 *On desktop:* Drag and drop the image\n\n' +
            'Try again with a photo of the meter:',
            { parse_mode: 'Markdown' }
        );
    } else if (state.step === 'waitingForCustomerId') {
        bot.sendMessage(chatId, 'Please send your *Customer ID* as text (numbers only).');
    } else if (state.step === 'waitingForDescription') {
        bot.sendMessage(chatId, 'Please *describe the problem* in text.');
    }
});

// =====================
// HANDLE OTHER MEDIA TYPES
// =====================
bot.on('video', (msg) => {
    const chatId = msg.chat.id;
    const state = userStates[chatId];
    
    if (state && state.step === 'waitingForPhoto') {
        bot.sendMessage(chatId, 'Please send a *PHOTO* of the meter, not a video.');
    }
});

bot.on('audio', (msg) => {
    const chatId = msg.chat.id;
    const state = userStates[chatId];
    
    if (state) {
        bot.sendMessage(chatId, 'Please use text or photo as requested.');
    }
});

// =====================
// FORWARD TO ADMIN FUNCTION
// =====================
async function forwardComplaintToAdmin(userChatId, complaint) {
    try {
        console.log(`📤 Forwarding complaint from Customer ${complaint.customerId}...`);
        
        // 1. Send complaint details
        const complaintText = `
🚨 *NEW COMPLAINT RECEIVED*

🎫 *Ticket:* TKT-${Date.now().toString().slice(-6)}
👤 *Customer ID:* ${complaint.customerId}
📅 *Time:* ${complaint.timestamp}
📝 *Description:* ${complaint.description}

💬 *User Chat ID:* ${userChatId}
        `;
        
        await bot.sendMessage(FORWARD_TO_ID, complaintText, { 
            parse_mode: 'Markdown' 
        });
        
        console.log('✅ Complaint details forwarded');
        
        // 2. Forward photo if exists
        if (complaint.photoId) {
            try {
                await bot.sendPhoto(FORWARD_TO_ID, complaint.photoId, {
                    caption: `📸 Meter Photo - Customer ${complaint.customerId}`
                });
                console.log('✅ Photo forwarded');
            } catch (photoError) {
                console.log('⚠️ Could not forward photo:', photoError.message);
                await bot.sendMessage(FORWARD_TO_ID, 
                    `📸 Photo available but could not send. File ID: ${complaint.photoId}`
                );
            }
        }
        
        console.log(`🎉 Complaint from ${complaint.customerId} successfully forwarded!`);
        
    } catch (error) {
        console.error('❌ Error forwarding complaint:', error.message);
        
        // Detailed error logging
        if (error.response && error.response.body) {
            console.error('Telegram API Error:', JSON.stringify(error.response.body));
        }
    }
}

// =====================
// ERROR HANDLING
// =====================
bot.on('polling_error', (error) => {
    console.error('📡 Polling error:', error.message);
    console.log('⚠️ Bot will try to reconnect in 5 seconds...');
    setTimeout(() => {
        console.log('🔄 Attempting to restart polling...');
    }, 5000);
});

// =====================
// BOT STARTUP MESSAGE
// =====================
console.log('🤖 Bot is running...');
console.log(`📤 Complaints will be forwarded to: ${FORWARD_TO_ID}`);
console.log('\n📋 Available Commands:');
console.log('  /start   - Start complaint');
console.log('  /restart - Restart process');
console.log('  /home    - Main menu');
console.log('  /about   - About bot');
console.log('  /help    - Help guide');
console.log('  /cancel  - Cancel complaint\n');