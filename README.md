# Library Management System

A complete Library Management System built with the MERN stack (MongoDB, Express.js, React.js, Node.js) featuring modern UI design with Tailwind CSS.

## 🚀 Features

### Core Functionality

- **User Authentication**: JWT-based authentication with role-based access control
- **Book Management**: Complete CRUD operations for books
- **Borrowing System**: Track book loans, returns, and due dates
- **User Management**: Manage users, roles, and permissions
- **Analytics Dashboard**: Comprehensive statistics and charts

### User Roles

- **Admin**: Full system access, user management, analytics
- **Librarian**: Book management, borrowing oversight
- **User**: Browse books, borrow/return books

### Technical Features

- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Real-time Updates**: Live data synchronization
- **Toast Notifications**: User feedback with react-hot-toast
- **Charts & Analytics**: Data visualization with Recharts
- **Secure Authentication**: JWT tokens with refresh mechanism
- **Input Validation**: Client and server-side validation

## 🛠️ Tech Stack

### Backend

- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: ODM for MongoDB
- **JWT**: Authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation

### Frontend

- **React.js**: UI library
- **React Router DOM**: Client-side routing
- **Tailwind CSS**: Styling framework
- **Axios**: HTTP client
- **Recharts**: Data visualization
- **react-hot-toast**: Notifications

## 📦 Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Environment Configuration**:
   Create a `.env` file in the root directory:

   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/library_management
   JWT_SECRET=your_jwt_secret_key_here_make_it_very_long_and_secure
   JWT_REFRESH_SECRET=your_refresh_secret_key_here_make_it_very_long_and_secure
   JWT_EXPIRE=24h
   JWT_REFRESH_EXPIRE=7d
   ```

3. **Start MongoDB**:
   Make sure MongoDB is running on your system.

4. **Start the server**:
   ```bash
   npm run server
   ```

### Frontend Setup

1. **Navigate to frontend directory**:

   ```bash
   cd frontend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

### Quick Start (Both Backend and Frontend)

From the root directory:

```bash
npm run install-all
npm run dev
```

This will install all dependencies and start both backend and frontend servers.

## 🎯 Usage

### Demo Accounts

The system comes with pre-configured demo accounts:

- **Admin**: admin@library.com / password123
- **Librarian**: librarian@library.com / password123
- **User**: user@library.com / password123

### Key Features by Role

#### Admin Dashboard

- View system statistics and analytics
- Manage all users (promote/demote/delete)
- View all books and borrowing records
- Access comprehensive charts and reports

#### Librarian Dashboard

- Add, edit, and delete books
- Track all borrowing activities
- View user borrowing history
- Force return books if needed

#### User Dashboard

- Browse and search books
- Borrow and return books
- View personal borrowing history
- Check due dates and overdue books

## 📁 Project Structure

```
library-management-system/
├── server.js                 # Main server file
├── package.json             # Backend dependencies
├── models/                  # Database models
│   ├── User.js
│   └── Book.js
├── routes/                  # API routes
│   ├── auth.js
│   ├── books.js
│   ├── borrow.js
│   └── users.js
├── middleware/              # Custom middleware
│   └── auth.js
├── frontend/                # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── services/        # API services
│   │   └── App.js
│   └── package.json
└── README.md
```

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh access token

### Books

- `GET /api/books` - Get all books (with pagination/filtering)
- `GET /api/books/:id` - Get single book
- `POST /api/books` - Add new book (Librarian/Admin)
- `PUT /api/books/:id` - Update book (Librarian/Admin)
- `DELETE /api/books/:id` - Delete book (Admin)
- `GET /api/books/genres/list` - Get all genres

### Borrowing

- `POST /api/borrow/:bookId` - Borrow a book (User)
- `POST /api/borrow/return/:bookId` - Return a book (User)
- `GET /api/borrow/my-books` - Get user's borrowed books
- `GET /api/borrow/overdue` - Get overdue books
- `GET /api/borrow/all-borrows` - Get all borrows (Librarian/Admin)
- `POST /api/borrow/force-return/:borrowId` - Force return (Librarian/Admin)

### Users

- `GET /api/users` - Get all users (Librarian/Admin)
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id` - Update user (Admin)
- `DELETE /api/users/:id` - Delete user (Admin)
- `GET /api/users/stats/overview` - Get user statistics (Admin)
- `POST /api/users/:id/promote` - Promote user (Admin)
- `POST /api/users/:id/demote` - Demote user (Admin)

## 🎨 UI Components

### Design System

- **Colors**: Primary blue theme with semantic color usage
- **Typography**: Inter font family for modern readability
- **Components**: Reusable button, card, and form components
- **Responsive**: Mobile-first design with Tailwind CSS

### Key Components

- **Navbar**: Role-based navigation with user dropdown
- **LoadingSpinner**: Consistent loading states
- **Footer**: Site information and links
- **Toast Notifications**: User feedback system

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Role-based Access Control**: Granular permissions
- **Input Validation**: Server-side validation with express-validator
- **CORS Configuration**: Secure cross-origin requests
- **Cookie Security**: HttpOnly cookies for token storage

## 📊 Analytics & Reporting

### Admin Dashboard Charts

- **Users by Role**: Pie chart showing user distribution
- **Books by Genre**: Bar chart of book categories
- **Recent Borrows**: Timeline of recent activities
- **System Statistics**: Key metrics and KPIs

### Data Insights

- Total users, books, and active borrows
- Overdue book tracking
- User engagement metrics
- Library utilization statistics

## 🚀 Deployment

### Backend Deployment

1. Set production environment variables
2. Configure MongoDB Atlas or production database
3. Deploy to platforms like Heroku, DigitalOcean, or AWS

### Frontend Deployment

1. Build the React app: `npm run build`
2. Deploy to platforms like Netlify, Vercel, or AWS S3

### Environment Variables

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret
JWT_REFRESH_SECRET=your_production_refresh_secret
JWT_EXPIRE=24h
JWT_REFRESH_EXPIRE=7d
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Check the documentation
- Review the code comments
- Open an issue on GitHub

## 🎉 Acknowledgments

- Built with modern web technologies
- Inspired by real-world library management needs
- Designed for scalability and maintainability
