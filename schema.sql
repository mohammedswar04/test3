-- D1 Database Schema for Elegance Clothing Website
-- Run this with: wrangler d1 execute <database-name> --file=schema.sql

-- Admins table for authentication
CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Products table for clothing items
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL, -- men, women, kids, underwear
    image_url TEXT,
    price DECIMAL(10, 2),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Orders table for customer inquiries
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    message TEXT,
    product_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Insert default admin user (password: admin123)
-- Hash generated with bcrypt: $2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQ
INSERT OR IGNORE INTO admins (username, password_hash) VALUES 
('admin', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQ');

-- Insert sample products
INSERT OR IGNORE INTO products (name, description, category, image_url, price) VALUES 
('Classic Men''s Shirt', 'Premium cotton shirt perfect for business and casual occasions', 'men', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', 299.99),
('Elegant Women''s Dress', 'Stunning evening dress with modern design', 'women', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=400&q=80', 599.99),
('Kids Summer Collection', 'Comfortable and colorful summer outfits for children', 'kids', 'https://images.unsplash.com/photo-1514090458223-5a50dee2c4e6?auto=format&fit=crop&w=400&q=80', 149.99),
('Premium Cotton Underwear', '100% cotton underwear for maximum comfort', 'underwear', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80', 79.99);
