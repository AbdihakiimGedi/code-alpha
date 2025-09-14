 🚗 Luxury Car Store - Complete E-commerce Solution

A full-stack E-commerce application built with Express.js, MySQL, Prisma ORM, and modern HTML/CSS/JavaScript.

##  Features

- **Complete E-commerce Platform**: Product catalog, shopping cart, user authentication, and order management
- **Modern Backend**: Express.js with MySQL database and Prisma ORM
- **Beautiful Frontend: Responsive design with modern UI/UX
- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **Shopping Cart**: Full cart management with quantity updates
- **Order Processing**: Complete checkout flow and order history
- **Responsive Design**: Mobile-first approach that works on all devices

## 📁 Project Structure

```
├── backend/                 # Express.js backend
│   ├── routes/             # API route handlers
│   ├── prisma/             # Database schema and migrations
│   ├── package.json        # Backend dependencies
│   ├── server.js           # Main server file
│   ├── seed.js             # Database seeding script
│   └── README.md           # Backend documentation
├── frontend/               # HTML/CSS/JavaScript frontend
│   ├── index.html          # Homepage with product listings
│   ├── product.html        # Product details page
│   ├── cart.html           # Shopping cart
│   ├── order.html          # Checkout page
│   ├── orders.html         # Order history
│   ├── login.html          # User login
│   ├── register.html       # User registration
│   ├── style.css           # Main stylesheet
│   ├── script.js           # JavaScript functionality
│   └── README.md           # Frontend documentation
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v14 or higher)
- **MySQL** (XAMPP or standalone)
- **npm** or **yarn**

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file from example
cp env.example .env

# Update .env with your database credentials
# DATABASE_URL="mysql://root:@localhost:3306/ecommerce_db"
# JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Create MySQL database
# Open phpMyAdmin or MySQL client and create database named 'ecommerce_db'

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database with sample products
node seed.js

# Start development server
npm run dev
```

The backend will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Open index.html in your browser
# Or use a local server (recommended for development)
# VS Code: Install "Live Server" extension and right-click index.html
# Python: python -m http.server 3000
# Node: npx serve .
```

## 🗄️ Database Schema

- **User**: id, name, username, password, role, createdAt, updatedAt
- **Product**: id, name, description, price, imageUrl, createdAt, updatedAt
- **Order**: id, userId, status, createdAt, updatedAt
- **OrderItem**: id, orderId, productId, quantity
- **Cart**: id, userId
- **CartItem**: id, cartId, productId, quantity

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

## 🎨 Frontend Features

### Pages
1. **Homepage** - Product catalog with beautiful cards
2. **Product Details** - Detailed product view with images
3. **Shopping Cart** - Cart management and summary
4. **Checkout** - Order placement and confirmation
5. **Order History** - User's order tracking
6. **Authentication** - Login and registration forms

### Design
- **Modern UI**: Clean, professional design
- **Responsive**: Mobile-first approach
- **Animations**: Smooth hover effects and transitions
- **Icons**: Font Awesome integration
- **Color Scheme**: Beautiful gradients (#667eea to #764ba2)

## 🚗 Sample Products

The application includes 6 luxury car products:
- **Tesla Model S** - Electric luxury sedan ($89,990)
- **BMW X5** - Premium SUV ($65,900)
- **Mercedes-Benz C-Class** - Compact luxury sedan ($44,800)
- **Audi A4** - Sporty luxury sedan ($42,000)
- **Porsche 911** - Iconic sports car ($106,100)
- **Range Rover Sport** - Luxury off-road SUV ($78,900)

## 🔐 Authentication Flow

1. **Registration**: Users create accounts with name, username, and password
2. **Login**: Users authenticate with username and password
3. **JWT Storage**: Tokens stored in localStorage for session management
4. **Protected Routes**: Cart, orders, and checkout require authentication
5. **Auto-redirect**: Unauthenticated users redirected to login

## 🛒 Shopping Flow

1. **Browse**: View all cars on homepage
2. **Details**: Click products for detailed information
3. **Add to Cart**: Add products with selected quantities
4. **Cart Management**: Update quantities, remove items
5. **Checkout**: Fill shipping information and place order
6. **Confirmation**: View order details and confirmation

## 🛠️ Development

### Backend Development
```bash
# Start development server with nodemon
npm run dev

# Generate Prisma client after schema changes
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Open Prisma Studio for database management
npm run prisma:studio
```

### Frontend Development
- Use Live Server extension in VS Code
- Or any local development server
- All files are static HTML/CSS/JS
- No build process required

## 📱 Responsive Design

- **Desktop**: 1200px and above
- **Tablet**: 768px to 1199px
- **Mobile**: 480px to 767px
- **Small Mobile**: Below 480px

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured for frontend communication
- **SQL Injection Protection**: Prisma ORM prevents SQL injection

## 🚀 Deployment

### Backend Deployment
- **Heroku**: Easy deployment with PostgreSQL
- **Railway**: Simple Node.js deployment
- **DigitalOcean**: Droplet with MySQL
- **AWS**: EC2 with RDS

### Frontend Deployment
- **Netlify**: Drag and drop deployment
- **Vercel**: GitHub integration
- **GitHub Pages**: Free static hosting
- **AWS S3**: Static website hosting

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure MySQL is running
   - Check database credentials in `.env`
   - Verify database `ecommerce_db` exists

2. **CORS Errors**
   - Backend CORS is configured for `http://localhost:3000`
   - Update CORS origin in `server.js` if needed

3. **JWT Errors**
   - Check JWT_SECRET in `.env`
   - Ensure token is sent in Authorization header

4. **Frontend Not Loading**
   - Check browser console for errors
   - Ensure backend is running on port 5000
   - Verify all HTML/CSS/JS files are loaded

## 📝 Environment Variables

Create `.env` file in backend directory:

```env
DATABASE_URL="mysql://username:password@localhost:3306/ecommerce_db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=5000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🎉 Features Summary

✅ **Complete E-commerce Solution**
✅ **Express.js Backend with MySQL**
✅ **Prisma ORM Integration**
✅ **JWT Authentication**
✅ **Responsive Frontend**
✅ **Shopping Cart System**
✅ **Order Management**
✅ **Modern UI/UX Design**
✅ **Mobile Optimized**
✅ **Production Ready**

## 🆘 Support

For support and questions:
1. Check the documentation in each folder
2. Review the troubleshooting section
3. Check browser console and server logs
4. Ensure all prerequisites are met

---

**Happy Coding! 🚀**
