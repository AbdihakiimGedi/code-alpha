# Social Media Backend

This is the backend API for the Mini Social Media App built with Express.js, MySQL, and Prisma.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   - Copy `env.example` to `.env`
   - Update the database URL if needed (default: `mysql://root:@localhost:3306/social_media_db`)
   - Update the JWT secret

3. **Database Setup**
   - Make sure XAMPP MySQL is running
   - Create a database named `social_media_db` in phpMyAdmin
   - Run Prisma migrations:
     ```bash
     npm run prisma:generate
     npm run prisma:migrate
     ```

4. **Start the Server**
   ```bash
   # Development mode with nodemon
   npm run dev
   
   # Production mode
   npm start
   ```

The server will run on port 5000.

## API Endpoints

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
