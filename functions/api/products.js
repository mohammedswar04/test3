// Products API Endpoint
export async function onRequestGet(context) {
    const { request, env } = context;
    
    try {
        // Get all products
        const products = await env.DB.prepare(`
            SELECT id, name, description, category, image_url, price, created_at, updated_at
            FROM products 
            ORDER BY created_at DESC
        `).all();
        
        return new Response(JSON.stringify({
            success: true,
            products: products.results || []
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
        
    } catch (error) {
        console.error('Get products error:', error);
        return new Response(JSON.stringify({
            success: false,
            message: 'حدث خطأ أثناء جلب المنتجات'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export async function onRequestPost(context) {
    const { request, env } = context;
    
    // Verify admin authentication
    const authResult = await verifyAuth(request, env);
    if (!authResult.valid) {
        return authResult.response;
    }
    
    try {
        const { name, description, category, image_url, price } = await request.json();
        
        // Validate input
        if (!name || !description || !category) {
            return new Response(JSON.stringify({
                success: false,
                message: 'الاسم والوصف والقسم مطلوبون'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        // Insert product
        const result = await env.DB.prepare(`
            INSERT INTO products (name, description, category, image_url, price)
            VALUES (?, ?, ?, ?, ?)
        `).bind(name, description, category, image_url || null, price || null).run();
        
        return new Response(JSON.stringify({
            success: true,
            message: 'تم إضافة المنتج بنجاح',
            productId: result.meta.last_row_id
        }), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
        });
        
    } catch (error) {
        console.error('Add product error:', error);
        return new Response(JSON.stringify({
            success: false,
            message: 'حدث خطأ أثناء إضافة المنتج'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export async function onRequestPut(context) {
    const { request, env, params } = context;
    
    // Verify admin authentication
    const authResult = await verifyAuth(request, env);
    if (!authResult.valid) {
        return authResult.response;
    }
    
    try {
        const productId = params.id;
        const { name, description, category, image_url, price } = await request.json();
        
        // Validate input
        if (!name || !description || !category) {
            return new Response(JSON.stringify({
                success: false,
                message: 'الاسم والوصف والقسم مطلوبون'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        // Update product
        const result = await env.DB.prepare(`
            UPDATE products 
            SET name = ?, description = ?, category = ?, image_url = ?, price = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).bind(name, description, category, image_url || null, price || null, productId).run();
        
        if (result.changes === 0) {
            return new Response(JSON.stringify({
                success: false,
                message: 'المنتج غير موجود'
            }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        return new Response(JSON.stringify({
            success: true,
            message: 'تم تحديث المنتج بنجاح'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
        
    } catch (error) {
        console.error('Update product error:', error);
        return new Response(JSON.stringify({
            success: false,
            message: 'حدث خطأ أثناء تحديث المنتج'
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
        const productId = params.id;
        
        // Delete product
        const result = await env.DB.prepare(`
            DELETE FROM products WHERE id = ?
        `).bind(productId).run();
        
        if (result.changes === 0) {
            return new Response(JSON.stringify({
                success: false,
                message: 'المنتج غير موجود'
            }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        return new Response(JSON.stringify({
            success: true,
            message: 'تم حذف المنتج بنجاح'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
        
    } catch (error) {
        console.error('Delete product error:', error);
        return new Response(JSON.stringify({
            success: false,
            message: 'حدث خطأ أثناء حذف المنتج'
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
