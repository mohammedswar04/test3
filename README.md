# Elegance Clothing - Company Profile Website

A lightweight, modern company profile website for Elegance Clothing, built with Cloudflare Pages, Pages Functions, and Cloudflare D1 database.

## Features

### Frontend
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Bilingual Support**: Arabic (RTL) and English (LTR) with language switcher
- **Dark Mode**: Toggle between light and dark themes
- **Modern UI**: Clean, professional design with smooth animations
- **Admin Panel**: Secure admin dashboard for content management

### Backend (Cloudflare Pages Functions)
- **Authentication**: JWT-based admin authentication
- **Product Management**: CRUD operations for products
- **Order Management**: Handle customer inquiries and orders
- **API Endpoints**: RESTful API with proper validation
- **Security**: Input validation and protected routes

### Database (Cloudflare D1)
- **SQLite Database**: Serverless, scalable database
- **Prepared Statements**: SQL injection protection
- **Relational Design**: Products, orders, and admin tables

## Project Structure

```
elegance-clothing/
├── index.html                 # Main website page
├── script.js                  # Frontend JavaScript
├── style.css                  # Frontend CSS
├── admin/                     # Admin section
│   ├── index.html            # Admin login page
│   ├── dashboard.html        # Admin dashboard
│   ├── admin-style.css       # Admin styles
│   ├── admin-login.js        # Login functionality
│   └── admin-dashboard.js    # Dashboard functionality
├── functions/                 # Cloudflare Pages Functions
│   └── api/
│       ├── login.js           # Admin login API
│       ├── verify-token.js    # Token verification
│       ├── products.js        # Products CRUD API
│       ├── products/[id].js   # Product by ID API
│       ├── orders.js          # Orders CRUD API
│       └── orders/[id].js     # Order by ID API
├── schema.sql                 # Database schema
├── wrangler.toml             # Cloudflare configuration
├── package.json              # Node.js dependencies
├── _redirects                # Cloudflare redirects
├── .gitignore                # Git ignore file
└── README.md                 # This file
```

## Database Schema

### Tables

#### `admins`
- `id` (INTEGER PRIMARY KEY)
- `username` (TEXT UNIQUE)
- `password_hash` (TEXT)
- `created_at` (DATETIME)

#### `products`
- `id` (INTEGER PRIMARY KEY)
- `name` (TEXT)
- `description` (TEXT)
- `category` (TEXT) - men, women, kids, underwear
- `image_url` (TEXT)
- `price` (DECIMAL)
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

#### `orders`
- `id` (INTEGER PRIMARY KEY)
- `customer_name` (TEXT)
- `email` (TEXT)
- `phone` (TEXT)
- `message` (TEXT)
- `product_id` (INTEGER, FOREIGN KEY)
- `created_at` (DATETIME)

## API Endpoints

### Authentication
- `POST /api/login` - Admin login
- `POST /api/verify-token` - Verify JWT token

### Products
- `GET /api/products` - Get all products (public)
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Orders
- `GET /api/orders` - Get all orders (admin only)
- `POST /api/orders` - Create order (public)
- `DELETE /api/orders/:id` - Delete order (admin only)

## Setup and Deployment

### Prerequisites
1. **Cloudflare Account**: Create a free Cloudflare account
2. **Wrangler CLI**: Install globally with `npm install -g wrangler`
3. **Node.js**: Version 16 or higher

### Step 1: Clone and Install Dependencies
```bash
git clone <your-repo-url>
cd elegance-clothing
npm install
```

### Step 2: Configure Wrangler
```bash
# Login to Cloudflare
wrangler login

# Create D1 database
wrangler d1 create elegance-clothing-db
```

### Step 3: Update Configuration
1. Open `wrangler.toml`
2. Replace `your-database-id-here` with your actual D1 database ID
3. Update `JWT_SECRET` with a secure random string

### Step 4: Initialize Database
```bash
# Apply the schema to your database
wrangler d1 execute elegance-clothing-db --file=schema.sql
```

### Step 5: Local Development
```bash
# Start local development server
npm run dev
```
The site will be available at `http://localhost:8787`

### Step 6: Deploy to Production
```bash
# Deploy to Cloudflare Pages
npm run deploy
```

## Admin Access

### Default Login
- **Username**: `admin`
- **Password**: `admin123`

⚠️ **Important**: Change the default password immediately after first login!

### How to Change Admin Password
1. Access your D1 database via Cloudflare Dashboard
2. Run: `UPDATE admins SET password_hash = '$2b$10$your-new-hash' WHERE username = 'admin';`
3. Generate a new bcrypt hash for your password

## Environment Variables

Set these in your Cloudflare Pages dashboard or `wrangler.toml`:

- `JWT_SECRET`: Secret key for JWT token signing
- `ENVIRONMENT`: Set to 'production' for production

## Security Features

1. **JWT Authentication**: Secure token-based authentication
2. **Input Validation**: All API endpoints validate input data
3. **SQL Injection Protection**: Prepared statements for all database queries
4. **CORS Ready**: Proper headers for API access
5. **Rate Limiting**: Can be added via Cloudflare rules

## Customization

### Adding New Product Categories
1. Update the `category` options in `admin/dashboard.html`
2. Update the `getCategoryName()` function in `admin-dashboard.js`
3. Add corresponding translations if needed

### Styling
- Main site styles: `style.css`
- Admin panel styles: `admin/admin-style.css`
- CSS variables are defined at the top of each file for easy customization

### Adding New Languages
1. Update the `translations` object in `script.js`
2. Add new language toggle options if needed

## Performance Optimization

- **Cloudflare CDN**: Automatic global distribution
- **Image Optimization**: Use Cloudflare Image Resizing
- **Caching**: Proper cache headers for static assets
- **Minification**: Consider minifying CSS/JS in production

## Support

For issues and questions:
1. Check the Cloudflare Pages documentation
2. Review the D1 database documentation
3. Ensure all environment variables are properly set

## License

MIT License - feel free to use this project for your own company website.

---

**Built with ❤️ using Cloudflare Pages + D1**
