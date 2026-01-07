import { Router } from 'express';
import {
  createProduct,
  getProduct,
  getProducts,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller';

const router = Router();

// Route to get all products
router.get('/', getProducts);

// Route to get a single product by ID
router.get('/:id', getProduct);

// Route to create a new product
router.post('/', createProduct);

// Route to update an existing product by ID
router.put('/:id', updateProduct);

// Route to delete a product by ID
router.delete('/:id', deleteProduct);

export default router;