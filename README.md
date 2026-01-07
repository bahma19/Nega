# E-commerce Fullstack Application

This project is a fullstack e-commerce application built using Node.js, Express, MongoDB, and React with Vite. It provides a platform for users to browse products, manage their cart, and complete purchases.

## Project Structure

The project is divided into two main parts: the backend and the frontend.

### Backend

The backend is built with Node.js and Express, and it handles all server-side logic, including user authentication, product management, and order processing. The backend uses MongoDB as its database.

- **src/server.ts**: Initializes the Express server and connects to MongoDB.
- **src/config/index.ts**: Configuration settings for database URI and JWT secrets.
- **src/controllers/**: Contains controllers for handling requests related to authentication, products, and orders.
- **src/routes/**: Defines the API routes for authentication, products, and orders.
- **src/models/**: Mongoose models for User, Product, and Order.
- **src/services/**: Contains services for payment processing and email notifications.
- **src/middleware/**: Middleware for authentication and error handling.
- **src/utils/logger.ts**: Utility functions for logging.
- **src/types/index.d.ts**: TypeScript types and interfaces.

### Frontend

The frontend is built with React and Vite, providing a responsive user interface for the e-commerce platform.

- **src/main.tsx**: Entry point for the React application.
- **src/App.tsx**: Main application component with routing.
- **src/pages/**: Contains components for different pages like Home, Product, Cart, and Checkout.
- **src/components/**: Reusable components such as Header, Footer, ProductCard, and Pagination.
- **src/hooks/**: Custom hooks for managing state, like the cart.
- **src/contexts/**: Context for managing user authentication state.
- **src/services/api.ts**: Functions for making API requests to the backend.
- **src/styles/global.css**: Global styles for the application.
- **src/types/index.d.ts**: TypeScript types and interfaces.

## Getting Started

### Prerequisites

- Node.js
- MongoDB
- Docker (optional)

### Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd ecommerce-fullstack
   ```

2. Install backend dependencies:
   ```
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```
   cd frontend
   npm install
   ```

### Environment Variables

Create a `.env` file in the backend and frontend directories based on the `.env.example` files provided. Make sure to set the necessary environment variables.

### Running the Application

You can run the application using Docker or directly with Node.js.

#### Using Docker

1. Build and run the containers:
   ```
   docker-compose up --build
   ```

#### Without Docker

1. Start the backend server:
   ```
   cd backend
   npm run dev
   ```

2. Start the frontend application:
   ```
   cd frontend
   npm run dev
   ```

### API Documentation

Refer to the backend README for detailed API documentation, including endpoints for authentication, product management, and order processing.

### Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or features.

### License

This project is licensed under the MIT License. See the LICENSE file for more details.