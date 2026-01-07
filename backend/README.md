# Backend E-commerce API

This is the backend for the E-commerce application built using Node.js, Express, and MongoDB. The backend provides RESTful APIs for user authentication, product management, and order processing.

## Features

- User authentication (register, login, logout, refresh tokens)
- Product management (CRUD operations)
- Order management (create and list orders)
- Middleware for error handling and authentication
- Logging utility for application events

## Technologies Used

- Node.js
- Express
- MongoDB (with Mongoose)
- TypeScript
- dotenv for environment variable management
- Helmet for security
- CORS for cross-origin resource sharing
- express-rate-limit for rate limiting

## Getting Started

### Prerequisites

- Node.js
- MongoDB
- Docker (optional)

### Installation

1. Clone the repository:

   git clone <repository-url>

2. Navigate to the backend directory:

   cd ecommerce-fullstack/backend

3. Install dependencies:

   npm install

4. Create a `.env` file based on the `.env.example` file and fill in the required environment variables.

### Running the Application

To run the application in development mode:

npm run dev

To run the application in production mode:

npm start

### Docker

To build and run the application using Docker, use the following command:

docker-compose up --build

### API Documentation

Refer to the API documentation for details on available endpoints and request/response formats.

### Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

### License

This project is licensed under the MIT License. See the LICENSE file for details.