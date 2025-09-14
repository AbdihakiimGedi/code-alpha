# Mini Social Media App

A complete full-stack social media application built with Express.js, MySQL, Prisma, and vanilla JavaScript.

## 🚀 Features

- **User Authentication**: Register, login, and JWT-based authentication
- **Posts**: Create, view, like, and delete posts with text and images
- **Comments**: Add and delete comments on posts
- **User Profiles**: View profiles, edit bio, and manage posts
- **Follow System**: Follow/unfollow other users
- **Real-time Updates**: Dynamic like counts and follower counts
- **Responsive Design**: Modern UI that works on all devices

## 📁 Project Structure

```
├── backend/                 # Backend API (Express.js + MySQL)
│   ├── routes/             # API route handlers
│   ├── prisma/             # Database schema and migrations
│   ├── package.json        # Backend dependencies
│   ├── server.js           # Main server file
│   ├── env.example         # Environment variables template
│   └── README.md           # Backend setup instructions
├── frontend/               # Frontend (HTML + CSS + JavaScript)
│   ├── index.html          # Homepage with posts feed
│   ├── login.html          # Login page
│   ├── register.html       # Registration page
│   ├── profile.html        # User profile page
│   ├── post.html           # Single post detail page
│   ├── style.css           # Main stylesheet
│   ├── script.js           # Homepage functionality
│   ├── auth.js             # Authentication functionality
│   ├── profile.js          # Profile page functionality
│   └── post.js             # Post detail functionality
└── README.md               # This file
```

## 🛠️ Prerequisites

- **Node.js** (v14 or higher)
- **MySQL** (running on XAMPP)
- **npm** or **yarn**

## 🚀 Quick Start

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file from template
cp env.example .env

# Edit .env file with your database credentials
# DATABASE_URL="mysql://root:@localhost:3306/social_media_db"
# JWT_SECRET="your-super-secret-jwt-key"

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Start the server
npm run dev
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Open index.html in your browser
# Or serve with a local server:
python -m http.server 8000
# Then visit http://localhost:8000
```

### 3. Database Setup

1. Start XAMPP and ensure MySQL is running
2. Open phpMyAdmin (http://localhost/phpmyadmin)
3. Create a new database named `social_media_db`
4. The Prisma migrations will automatically create all tables

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
DATABASE_URL="mysql://root:@localhost:3306/social_media_db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=5000
```

### Database Connection

The app is configured to connect to XAMPP's MySQL server:
- Host: `localhost`
- Port: `3306`
- User: `root`
- Password: `` (empty)
- Database: `social_media_db`

## 📱 Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Create Posts**: Write posts with optional images
3. **Interact**: Like posts, add comments, and follow other users
4. **Manage Profile**: Edit your bio and profile image
5. **Explore**: View other users' profiles and posts

## 🗄️ Database Schema

The app uses Prisma with the following models:

- **User**: id, name, email, password, bio, profileImage, createdAt, updatedAt
- **Post**: id, userId, content, imageUrl, createdAt, updatedAt
- **Comment**: id, postId, userId, content, createdAt, updatedAt
- **Like**: id, postId, userId
- **Follower**: id, followerId, followingId

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login

### Users
- `GET /users/:id` - Get user profile
- `PUT /users/:id` - Update user profile

### Posts
- `GET /posts` - Get all posts
- `POST /posts` - Create new post
- `GET /posts/:id` - Get single post
- `DELETE /posts/:id` - Delete post

### Comments
- `POST /comments` - Add comment
- `GET /comments/post/:postId` - Get comments for post
- `DELETE /comments/:id` - Delete comment

### Likes
- `POST /likes` - Toggle like on post
- `GET /likes/check/:postId/:userId` - Check if user liked post
- `GET /likes/count/:postId` - Get like count

### Follow
- `POST /follow` - Follow/unfollow user
- `GET /follow/check/:followerId/:followingId` - Check follow status
- `GET /follow/followers/:userId` - Get user's followers
- `GET /follow/following/:userId` - Get users user is following

## 🎨 Frontend Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern UI**: Clean, intuitive interface with smooth animations
- **Real-time Updates**: Dynamic content updates without page refresh
- **Image Support**: Upload and display images in posts
- **User Experience**: Smooth navigation and interactive elements

## 🔒 Security Features

- **Password Hashing**: Bcrypt for secure password storage
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured for frontend-backend communication

## 🚀 Development

### Backend Development
```bash
cd backend
npm run dev  # Start with nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
# Use any local server or open HTML files directly
python -m http.server 8000
```

### Database Management
```bash
cd backend
npm run prisma:studio  # Open Prisma Studio for database management
npm run prisma:migrate # Run new migrations
npm run prisma:generate # Generate Prisma client after schema changes
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure XAMPP MySQL is running
   - Check database name in `.env` file
   - Verify MySQL credentials

2. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill process using port 5000

3. **Prisma Migration Issues**
   - Delete `node_modules` and reinstall
   - Reset database and run migrations again

4. **Frontend Not Loading**
   - Check if backend is running on correct port
   - Verify API_BASE_URL in JavaScript files
   - Check browser console for errors

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you encounter any issues or have questions, please open an issue on the project repository.
