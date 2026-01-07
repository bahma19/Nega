# Frontend E-commerce Application

This is the frontend part of the e-commerce application built using React and Vite. The application allows users to browse products, manage their cart, and proceed to checkout.

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Clone the repository:

   git clone <repository-url>

2. Navigate to the frontend directory:

   cd ecommerce-fullstack/frontend

3. Install the dependencies:

   npm install

   or

   yarn install

### Running the Application

To start the development server, run:

npm run dev

or

yarn dev

The application will be available at `http://localhost:3000`.

### Building for Production

To create a production build, run:

npm run build

or

yarn build

The production files will be generated in the `dist` directory.

### Folder Structure

- **src/**: Contains all the source code for the application.
  - **components/**: Reusable components like Header, Footer, ProductCard, etc.
  - **pages/**: Page components for different routes (Home, Product, Cart, Checkout).
  - **hooks/**: Custom hooks for managing state (e.g., useCart).
  - **contexts/**: Context API for managing global state (e.g., AuthContext).
  - **services/**: API service for making requests to the backend.
  - **styles/**: Global styles for the application.
  - **types/**: TypeScript types and interfaces.

### Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

### License

This project is licensed under the MIT License. See the LICENSE file for details.