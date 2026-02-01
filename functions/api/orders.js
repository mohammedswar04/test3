// Orders API Endpoint
export async function onRequestGet(context) {
    const { request, env } = context;
    
    // Verify admin authentication
    const authResult = await verifyAuth(request, env);
    if (!authResult.valid) {
        return authResult.response;
    }
    
    try {
        // Get all orders with product names
        const orders = await env.DB.prepare(`
            SELECT o.id, o.customer_name, o.email, o.phone, o.message, o.product_id, o.created_at,
                   p.name as product_name
            FROM orders o
            LEFT JOIN products p ON o.product_id = p.id
            ORDER BY o.created_at DESC
        `).all();
        
        return new Response(JSON.stringify({
            success: true,
            orders: orders.results || []
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
        
    } catch (error) {
        console.error('Get orders error:', error);
        return new Response(JSON.stringify({
            success: false,
            message: 'حدث خطأ أثناء جلب الطلبات'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export async function onRequestPost(context) {
    const { request, env } = context;
    
    try {
        const { customer_name, email, phone, message, product_id } = await request.json();
        
        // Validate input
        if (!customer_name || !email) {
            return new Response(JSON.stringify({
                success: false,
                message: 'اسم العميل والبريد الإلكتروني مطلوبان'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return new Response(JSON.stringify({
                success: false,
                message: 'البريد الإلكتروني غير صالح'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        // Insert order
        const result = await env.DB.prepare(`
            INSERT INTO orders (customer_name, email, phone, message, product_id)
            VALUES (?, ?, ?, ?, ?)
        `).bind(
            customer_name,
            email,
            phone || null,
            message || null,
            product_id || null
        ).run();
        
        return new Response(JSON.stringify({
            success: true,
            message: 'تم إرسال الطلب بنجاح',
            orderId: result.meta.last_row_id
        }), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
        });
        
    } catch (error) {
        console.error('Create order error:', error);
        return new Response(JSON.stringify({
            success: false,
            message: 'حدث خطأ أثناء إرسال الطلب'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export async function onRequestDelete(context) {
    const { request, env, params } = context;
    
    // Verify admin authentication
    const authResult = await verifyAuth(request, env);
    if (!authResult.valid) {
        return authResult.response;
    }
    
    try {
        const orderId = params.id;
        
        // Delete order
        const result = await env.DB.prepare(`
            DELETE FROM orders WHERE id = ?
        `).bind(orderId).run();
        
        if (result.changes === 0) {
            return new Response(JSON.stringify({
                success: false,
                message: 'الطلب غير موجود'
            }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        return new Response(JSON.stringify({
            success: true,
            message: 'تم حذف الطلب بنجاح'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
        
    } catch (error) {
        console.error('Delete order error:', error);
        return new Response(JSON.stringify({
            success: false,
            message: 'حدث خطأ أثناء حذف الطلب'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Authentication verification helper
async function verifyAuth(request, env) {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return {
            valid: false,
            response: new Response(JSON.stringify({
                success: false,
                message: 'مطلوب تسجيل الدخول'
            }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            })
        };
    }
    
    const token = authHeader.substring(7);
    const isValid = await verifyJWT(token, env.JWT_SECRET);
    
    if (!isValid) {
        return {
            valid: false,
            response: new Response(JSON.stringify({
                success: false,
                message: 'Token غير صالح'
            }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            })
        };
    }
    
    return { valid: true };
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
