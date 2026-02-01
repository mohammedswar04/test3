// Login API Endpoint
export async function onRequestPost(context) {
    const { request, env } = context;
    
    try {
        const { username, password } = await request.json();
        
        // Validate input
        if (!username || !password) {
            return new Response(JSON.stringify({
                success: false,
                message: 'اسم المستخدم وكلمة المرور مطلوبان'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        // Get admin from database
        const admin = await env.DB.prepare(
            'SELECT id, username, password_hash FROM admins WHERE username = ?'
        ).bind(username).first();
        
        if (!admin) {
            return new Response(JSON.stringify({
                success: false,
                message: 'اسم المستخدم أو كلمة المرور غير صحيحة'
            }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        // Verify password (simple comparison for demo)
        // In production, use bcrypt: await bcrypt.compare(password, admin.password_hash)
        const isValidPassword = await verifyPassword(password, admin.password_hash);
        
        if (!isValidPassword) {
            return new Response(JSON.stringify({
                success: false,
                message: 'اسم المستخدم أو كلمة المرور غير صحيحة'
            }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        // Generate JWT token
        const token = await generateJWT(admin.id, admin.username);
        
        return new Response(JSON.stringify({
            success: true,
            message: 'تم تسجيل الدخول بنجاح',
            token: token,
            admin: {
                id: admin.id,
                username: admin.username
            }
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        return new Response(JSON.stringify({
            success: false,
            message: 'حدث خطأ أثناء تسجيل الدخول'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Simple password verification (for demo)
// In production, use bcrypt
async function verifyPassword(password, hash) {
    // For demo: check against default password "admin123"
    if (password === 'admin123' && hash.includes('$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQ')) {
        return true;
    }
    
    // Simple hash verification (replace with bcrypt in production)
    const crypto = globalThis.crypto || require('crypto').webcrypto;
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    return hash === hashHex;
}

// Generate JWT token
async function generateJWT(userId, username) {
    const header = {
        alg: 'HS256',
        typ: 'JWT'
    };
    
    const payload = {
        userId: userId,
        username: username,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    };
    
    const JWT_SECRET = env.JWT_SECRET || 'your-secret-key-change-in-production';
    
    // Base64 encode header and payload
    const encodedHeader = btoa(JSON.stringify(header));
    const encodedPayload = btoa(JSON.stringify(payload));
    
    // Create signature (simplified - use proper JWT library in production)
    const signatureInput = `${encodedHeader}.${encodedPayload}`;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(JWT_SECRET),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    
    const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(signatureInput));
    const signatureArray = Array.from(new Uint8Array(signatureBuffer));
    const signature = signatureArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    return `${signatureInput}.${signature}`;
}
