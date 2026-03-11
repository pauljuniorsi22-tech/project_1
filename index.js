const qrcode = require('qrcode-terminal');
const express = require('express');
const { LocalAuth, Client } = require('whatsapp-web.js');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();


const genAI = new GoogleGenerativeAI(process.env.api_key_gemini);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }, {apiVersion:'v1'});

const app = express();
const port = 3000;


const client = new Client({
    authStrategy: new LocalAuth({ clientId: "bot-1" }),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});


client.on('message', async (msg) => {
   
    if (msg.from === 'status@broadcast' || msg.from.includes('@g.us')) {
        return; 
    }

    console.log(`Pesan masuk dari ${msg.from}: ${msg.body}`);

    try {
        
        if (!msg.body) return;

        const chat = await msg.getChat();
        await chat.sendStateTyping();

        
        const result = await model.generateContent(msg.body);
        const response = await result.response;
        await msg.reply(response.text());

    } catch (error) {
        console.error('Bentar bro lagi error nih: ', error);
       
        if (msg.from !== 'status@broadcast') {
            await msg.reply('Maaf, saya lagi pening nih.');
        }
    }
});


client.on('qr', (qr) => {
    console.log('SCAN QR INI:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('Bot sudah siap dan terhubung!');
});


app.listen(port, () => {
    console.log(`Server monitoring jalan di port ${port}`);
});


client.initialize();