// Token Verification Middleware
export async function onRequestPost(context) {
    const { request, env } = context;
    
    try {
        const authHeader = request.headers.get('Authorization');
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return new Response(JSON.stringify({
                valid: false,
                message: 'Token مطلوب'
            }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        const token = authHeader.substring(7);
        const isValid = await verifyJWT(token, env.JWT_SECRET);
        
        return new Response(JSON.stringify({
            valid: isValid,
            message: isValid ? 'Token صالح' : 'Token غير صالح'
        }), {
            status: isValid ? 200 : 401,
            headers: { 'Content-Type': 'application/json' }
        });
        
    } catch (error) {
        console.error('Token verification error:', error);
        return new Response(JSON.stringify({
            valid: false,
            message: 'حدث خطأ أثناء التحقق من Token'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Verify JWT token
async function verifyJWT(token, secret) {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) {
            return false;
        }
        
        const [header, payload, signature] = parts;
        
        // Verify signature (simplified - use proper JWT library in production)
        const signatureInput = `${header}.${payload}`;
        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey(
            'raw',
            encoder.encode(secret || 'your-secret-key-change-in-production'),
            { name: 'HMAC', hash: 'SHA-256' },
            false,
            ['verify']
        );
        
        const signatureBuffer = new Uint8Array(signature.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
        const isValid = await crypto.subtle.verify('HMAC', key, signatureBuffer, encoder.encode(signatureInput));
        
        if (!isValid) {
            return false;
        }
        
        // Check expiration
        const decodedPayload = JSON.parse(atob(payload));
        const now = Math.floor(Date.now() / 1000);
        
        return decodedPayload.exp > now;
        
    } catch (error) {
        console.error('JWT verification error:', error);
        return false;
    }
}
