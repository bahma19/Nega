import dotenv from 'dotenv';

dotenv.config();

const config = {
  mongoURI: process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce',
  jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret',
  jwtExpiration: process.env.JWT_EXPIRATION || '1d',
};

export default config;