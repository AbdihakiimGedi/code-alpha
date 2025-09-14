# E-commerce Backend

A complete Express.js backend for an E-commerce application with MySQL database and Prisma ORM.

## 🚀 Features

- User authentication (JWT + bcrypt)
- Product management
- Shopping cart functionality
- Order processing
- RESTful API endpoints
- MySQL database with Prisma ORM

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL database (XAMPP)
- npm or yarn

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment Setup:**
   - Copy `env.example` to `.env`
   - Update the database URL and JWT secret in `.env`
   ```env
   DATABASE_URL="mysql://root:@localhost:3306/ecommerce_db"
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   PORT=5000
   ```

3. **Database Setup:**
   - Create a MySQL database named `ecommerce_db`
   - Run Prisma migrations:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. **Seed Database:**
   ```bash
   node seed.js
   ```

## 🚀 Running the Application

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will run on `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login

### Products
- `GET /products` - Get all products
- `GET /products/:id` - Get single product

### Cart
- `GET /cart` - Get user's cart
- `POST /cart/add` - Add item to cart
- `PUT /cart/update/:itemId` - Update cart item quantity
- `DELETE /cart/remove/:itemId` - Remove item from cart
- `DELETE /cart/clear` - Clear cart

### Orders
- `POST /orders` - Place order
- `GET /orders` - Get user's orders
- `GET /orders/:id` - Get single order

## 🔐 Authentication

Protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## 🗄️ Database Schema

- **User**: id, name, username, password, role, createdAt, updatedAt
- **Product**: id, name, description, price, imageUrl, createdAt, updatedAt
- **Order**: id, userId, status, createdAt, updatedAt
- **OrderItem**: id, orderId, productId, quantity
- **Cart**: id, userId
- **CartItem**: id, cartId, productId, quantity

## 📝 Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio

## 🌱 Sample Data

The seed file includes 6 luxury car products with images from Unsplash:
- Tesla Model S
- BMW X5
- Mercedes-Benz C-Class
- Audi A4
- Porsche 911
- Range Rover Sport
