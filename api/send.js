import axios from 'axios';

// NGL message sender function (REAL IMPLEMENTATION)
async function sendToNGL(username, message, sender = 'Anonymous') {
    const url = 'https://ngl.link/api/submit';
    
    const payload = {
        username: username,
        question: message,
        deviceId: generateDeviceId(),
        gameSlug: "",
        referrer: ""
    };
    
    if (sender !== 'Anonymous') {
        payload.sender = sender;
    }
    
    const headers = {
        'User-Agent': getRandomUserAgent(),
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Origin': 'https://ngl.link',
        'Referer': `https://ngl.link/${username}`
    };
    
    try {
        const response = await axios.post(url, payload, {
            headers: headers,
            timeout: 10000
        });
        
        return {
            success: true,
            status: response.status,
            data: response.data,
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        };
    }
}

// Helper functions
function generateDeviceId() {
    return `web_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`;
}

function getRandomUserAgent() {
    const agents = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
    ];
    
    return agents[Math.floor(Math.random() * agents.length)];
}

// Vercel Serverless Function Handler
export default async function handler(req, res) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    // Handle POST requests
    if (req.method === 'POST') {
        try {
            const { username, message, sender = 'Anonymous' } = req.body;
            
            if (!username || !message) {
                return res.status(400).json({ 
                    error: 'Username and message required' 
                });
            }
            
            // Kirim beneran ke NGL
            const result = await sendToNGL(username, message, sender);
            
            return res.status(200).json({
                success: result.success,
                message: result.success ? 'Message sent successfully' : 'Failed to send message',
                data: result,
                timestamp: new Date().toISOString(),
                warning: '⚠️ FOR EDUCATIONAL PURPOSES ONLY'
            });
            
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: 'Internal server error: ' + error.message
            });
        }
    }
    
    // Handle GET requests (health check)
    if (req.method === 'GET') {
        return res.status(200).json({
            status: 'online',
            service: 'NGL Message API',
            version: '1.0.0',
            endpoint: 'POST /api/send',
            parameters: {
                username: 'string (required)',
                message: 'string (required)',
                sender: 'string (optional, default: Anonymous)'
            },
            warning: '⚠️ EDUCATIONAL USE ONLY - Do not misuse'
        });
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
      }
