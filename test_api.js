
import fs from 'fs';
import https from 'https';
import path from 'path';

const envPath = path.resolve(process.cwd(), '.env');
let apiKey = '';
try {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/VITE_GEMINI_API_KEY=(.*)/);
    if (match && match[1]) apiKey = match[1].trim();
} catch (e) { }

if (!apiKey) {
    console.error('API Key not found');
    process.exit(1);
}

async function testModel(modelName) {
    console.log(`\nTesting ${modelName}...`);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    // Simple prompt to save tokens
    const data = JSON.stringify({
        contents: [{ parts: [{ text: "Hi" }] }]
    });

    return new Promise((resolve) => {
        const req = https.request(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    try {
                        const parsed = JSON.parse(body);
                        const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
                        if (text) {
                            console.log(`✅ ${modelName} WORKS! Response: ${text.substring(0, 40)}...`);
                        } else {
                            console.log(`⚠️ ${modelName} returned 200 but NO TEXT. FinishReason: ${parsed.candidates?.[0]?.finishReason}`);
                        }
                    } catch (e) { console.log(`⚠️ ${modelName} JSON Parse Error`); }
                } else {
                    console.log(`❌ ${modelName} Failed: ${res.statusCode}`);
                }
                resolve();
            });
        });
        req.on('error', (e) => { console.error(e); resolve(); });
        req.write(data);
        req.end();
    });
}

async function run() {
    await testModel('gemini-1.5-flash');
    await testModel('gemini-1.5-flash-001');
    await testModel('gemini-1.5-flash-002');
    await testModel('gemini-2.0-flash-exp');
}

run();
