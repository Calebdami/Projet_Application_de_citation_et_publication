# Quote Sharing App

A modern, responsive quote-sharing application built with Node.js, Express, MongoDB, and Vue.js. Users can post quotes, like, comment, bookmark, and discover inspiring content from the community.

![Texte alternatif](./frontend/src/assets/C1.png)
![Texte alternatif](./frontend/src/assets/C2.png)
![Texte alternatif](./frontend/src/assets/C3.png)

## Features

### 🚀 Core Features
- **User Authentication**: Register, login, and profile management with JWT
- **Quote Management**: Create, read, update, and delete quotes
- **Social Interactions**: Like quotes, add comments, bookmark favorites
- **Search & Filter**: Search quotes by text, tags, or authors
- **Responsive Design**: Mobile-first design that works on all devices
- **Modern UI**: Clean, intuitive interface with Tailwind CSS

### 🛠 Technical Features
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Frontend**: Vue.js 3, Vue Router, Pinia, Tailwind CSS
- **Authentication**: JWT tokens with secure middleware
- **API**: RESTful API with proper validation
- **Real-time Updates**: Reactive state management with Pinia
- **File Upload**: Support for quote images
- **Pagination**: Efficient data loading for large datasets
- **Separated Architecture**: Clean separation between backend and frontend

## Project Structure

```
quote-sharing-app/
├── backend/                   # Node.js API server
│   ├── src/
│   │   ├── controllers/      # Route controllers
│   │   │   ├── authController.js
│   │   │   ├── quoteController.js
│   │   │   ├── commentController.js
│   │   │   ├── likeController.js
│   │   │   └── bookmarkController.js
│   │   ├── middleware/        # Custom middleware
│   │   │   └── auth.js
│   │   ├── models/           # Mongoose models
│   │   │   ├── User.js
│   │   │   ├── Quote.js
│   │   │   ├── Comment.js
│   │   │   ├── Like.js
│   │   │   └── Bookmark.js
│   │   ├── routes/           # API routes
│   │   │   ├── auth.js
│   │   │   ├── quotes.js
│   │   │   ├── comments.js
│   │   │   ├── likes.js
│   │   │   └── bookmarks.js
│   │   ├── utils/            # Utility functions
│   │   │   └── generateToken.js
│   │   └── server.js         # Main server file
│   ├── package.json          # Backend dependencies
│   └── .env.example          # Environment variables template
├── frontend/                 # Vue.js application
│   ├── src/
│   │   ├── components/       # Vue components
│   │   │   ├── Navbar.vue
│   │   │   └── QuoteCard.vue
│   │   ├── views/           # Page components
│   │   │   ├── Home.vue
│   │   │   ├── Login.vue
│   │   │   ├── Register.vue
│   │   │   ├── Profile.vue
│   │   │   ├── QuoteDetails.vue
│   │   │   └── CreateQuote.vue
│   │   ├── router/          # Vue Router configuration
│   │   │   └── index.js
│   │   ├── stores/          # Pinia state management
│   │   │   └── auth.js
│   │   ├── services/        # API services
│   │   │   └── api.js
│   │   ├── App.vue          # Root component
│   │   ├── main.js          # Application entry
│   │   └── style.css        # Global styles
│   ├── public/              # Static assets
│   ├── index.html           # HTML template
│   ├── package.json         # Frontend dependencies
│   ├── vite.config.js       # Vite configuration
│   ├── tailwind.config.js   # Tailwind CSS configuration
│   └── postcss.config.js    # PostCSS configuration
├── package.json             # Root package.json with scripts
└── README.md               # This file
```

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd quote-sharing-app
   ```

2. **Install all dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB**
   - For local MongoDB: `mongod`
   - Or use MongoDB Atlas and update the MONGODB_URI

5. **Start the development servers**
   ```bash
   cd ..
   npm run dev
   ```

This will start both backend (http://localhost:5000) and frontend (http://localhost:5173) servers concurrently.

### Individual Setup

#### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/quote-sharing-app
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NODE_ENV=development
   ```

4. **Start the backend server**
   ```bash
   npm run dev
   ```

#### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the frontend development server**
   ```bash
   npm run dev
   ```

### Production Deployment

For production deployment:

1. **Build the frontend**
   ```bash
   npm run frontend:build
   ```

2. **Start the backend**
   ```bash
   npm run backend:start
   ```

The built frontend will be served by the backend in production mode.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Quotes
- `GET /api/quotes` - Get all quotes (with pagination, search, filters)
- `POST /api/quotes` - Create new quote (protected)
- `GET /api/quotes/:id` - Get single quote
- `PUT /api/quotes/:id` - Update quote (protected)
- `DELETE /api/quotes/:id` - Delete quote (protected)
- `GET /api/quotes/my` - Get current user's quotes (protected)

### Comments
- `POST /api/comments/quote/:quoteId` - Add comment to quote (protected)
- `GET /api/comments/quote/:quoteId` - Get quote comments
- `PUT /api/comments/:commentId` - Update comment (protected)
- `DELETE /api/comments/:commentId` - Delete comment (protected)
- `GET /api/comments/my` - Get current user's comments (protected)

### Likes
- `POST /api/likes/quote/:quoteId` - Like quote (protected)
- `DELETE /api/likes/quote/:quoteId` - Unlike quote (protected)
- `GET /api/likes/quote/:quoteId/status` - Check like status (protected)
- `GET /api/likes/quote/:quoteId` - Get quote likes

### Bookmarks
- `POST /api/bookmarks/quote/:quoteId` - Bookmark quote (protected)
- `DELETE /api/bookmarks/quote/:quoteId` - Remove bookmark (protected)
- `GET /api/bookmarks/quote/:quoteId/status` - Check bookmark status (protected)
- `GET /api/bookmarks/my` - Get user's bookmarks (protected)
- `GET /api/bookmarks/my/quotes` - Get bookmarked quotes (protected)

## Usage

1. **Register an account** or login with existing credentials
2. **Browse quotes** on the home feed with search and filtering options
3. **Create quotes** with text, optional images, and tags
4. **Interact** with quotes by liking, commenting, and bookmarking
5. **View your profile** to see your quotes and bookmarks
6. **Explore** other users' quotes and discover inspiring content

## Development Scripts

### Root Level Scripts
- `npm run dev` - Start both backend and frontend in development mode
- `npm run install:all` - Install dependencies for both backend and frontend
- `npm run backend:dev` - Start only backend in development mode
- `npm run backend:start` - Start backend in production mode
- `npm run frontend:dev` - Start only frontend in development mode
- `npm run frontend:build` - Build frontend for production

### Backend Scripts
- `npm run dev` - Start backend with nodemon
- `npm start` - Start backend in production mode

### Frontend Scripts
- `npm run dev` - Start frontend development server
- `npm run build` - Build frontend for production
- `npm run preview` - Preview production build

## Architecture Benefits

This separated architecture provides several advantages:

- **Clear Separation of Concerns**: Backend and frontend are completely independent
- **Independent Deployment**: Each part can be deployed and scaled separately
- **Technology Flexibility**: Easy to swap frontend or backend technologies
- **Team Collaboration**: Frontend and backend teams can work independently
- **Better Testing**: Each part can be tested in isolation
- **Microservices Ready**: Easy to evolve into a microservices architecture

## Technologies Used

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - Object modeling for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **multer** - File upload handling

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **React Query** - Server state management
- **React Hook Form** - Form management
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library
- **Axios** - HTTP client
- **React Hot Toast** - Notification system

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Future Enhancements

- [ ] Real-time notifications
- [ ] User following system
- [ ] Quote collections
- [ ] Advanced search with filters
- [ ] Quote analytics dashboard
- [ ] Social sharing integration
- [ ] Dark mode support
- [ ] Multi-language support
- [ ] Quote recommendation algorithm
- [ ] Admin panel for content moderation

## Support

If you have any questions or issues, please open an issue on the GitHub repository.
