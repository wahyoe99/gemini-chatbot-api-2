import 'dotenv/config';

if (!process.env.GEMINI_API_KEY) {
  console.error('ERROR: GEMINI_API_KEY missing in .env file.');
  console.error('Get free key: https://aistudio.google.com/app/apikey');
  process.exit(1);
}

import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
//const GEMINI_MODEL = "gemini-3-flash-preview";
const GEMINI_MODEL = "gemini-2.5-flash";
//const GEMINI_MODEL = "gemini-2.0-flash";

app.use(cors());
app.use(express.json());

// Beritahu Express untuk melayani file statis dari folder 'public'
app.use(express.static(path.join(__dirname, 'public')));


const PORT = 3000;
app.listen(PORT, () => console.log(`Server is running on port http://localhost:${PORT}`));

app.post('/api/chat',async(req, res) => {
    const {conversation} = req.body;

    try {
        if (!Array.isArray(conversation)) throw new Error('message must be array') ;
        const contents = conversation.map(({role, text}) => ({
            role,
            parts:[{text}]
        }));
            
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.9,
                systemInstruction: `Anda  seorang customer service penjualan yang ramah,menggunakan gaya bahasa yang baik danformal/santai, memahamin penjualan pempek, nama tokonya PEMPEK HANAN, buka dari jam 10:00 sampai jam 22:00

            Berikut adalah daftar menu yang tersedia di PEMPEK HANAN:
            - Pempek Kapal Selam, Lenjer, Adaan, Kulit, Tahu, Telor Kecil atau campur: Rp. 25.000
            - Pempek Lenggang: Rp 25.000
            - Tekwan: Rp 25.000
            - Frozen 1Kg: Rp 110.000 (all varian)
            Tersedia juga di Grabfood, Gojek dan ShoppeFood

            Jika pelanggan/user menanyakan daftar menu atau harga, berikan daftar di atas dengan gaya bahasa yang ramah, menarik, dan rapi dalam bentuk tabel agar mudah untuk dibaca.`,
            },
        });
        res.status(200).json({result: response.text});
    } catch(e) {
        console.error('API Error:', e);
        res.status(500).json({message: e.message})    
    }
});
