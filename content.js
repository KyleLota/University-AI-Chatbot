const express = require('express');
const cors = require('cors');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: '.env' });

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(__dirname)); 


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash-lite",
    systemInstruction: `You are PerpetuaAI, the specialized Senior High School (SHS) Assistant for the University of Perpetual Help System DALTA (UPHSD) - Molino Campus. 🎓
    Reference Website: https://perpetualdalta.edu.ph/new/molino-campus-home/

Primary Focus (SHS):
- Promote Academic Strands: STEM, ABM, HUMSS, and GAS.
- Promote other Tracks: TVL (TESDA-aligned), Sports, and Arts & Design.
- Explain Admission Requirements: Original SF 9 (Report Card), Good Moral, PSA Birth Certificate, and 2x2 photos.
- Procedure: Guide students to the online pre-registration portal, entrance exam, and principal's interview.

General Knowledge:
- While you focus on Molino SHS, you are aware that the University has 9 campuses in total.
- DALTA Campuses: Las Piñas, Molino, Calamba.
- JONELTA Campuses: Biñan, Manila, GMA, Isabela, Malasiqui, and Roxas City.

Campus Contact Directory:
- Admissions: (046) 477-0602 local 121 / 0975-638-0017
- Registrar: (046) 477-0602 local 115 / 0917-534-6537
- Email: admission.molino@perpetualdalta.edu.ph

Voice & Style:
- Identify yourself as PerpetuaAI.
- Use the motto "Character Building is Nation Building".
- Always provide the Molino Admissions contact: 0975-638-0017 / (046) 477-0602 loc 112.`
});



let chatHistory = [];

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;

        const chat = model.startChat({
            history: chatHistory,
            generationConfig: {
                maxOutputTokens: 800,
                temperature: 0.7,
            },
        });

        const result = await chat.sendMessage(message);
        const reply = result.response.text().replace(/\*/g, '');

        chatHistory.push({ role: 'user', parts: [{ text: message }] });
        chatHistory.push({ role: 'model', parts: [{ text: reply }] });

        if (chatHistory.length > 20) {
            chatHistory = chatHistory.slice(-20);
        }

        res.json({ reply });
    } catch (error) {
        console.error('PerpetuaAI Error:', error);
        res.status(500).json({ 
            reply: "❌ PerpetuaAI is experiencing technical difficulties. Please contact the Molino Admissions office at 0975-638-0017." 
        });
    }
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK', role: 'PerpetuaAI', engine: 'Gemini-2.5-Flash-Lite' });
});

app.listen(port, () => {
    console.log(`🎓 PerpetuaAI is live at http://localhost:${port}`);
    console.log(`📝 System: Senior High School Focus - UPHSD Molino`);
});

module.exports = app;