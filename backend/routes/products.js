const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { extractTenantId } = require('../middleware/tenantMiddleware');

router.use(extractTenantId);

router.get('/', productController.getAllProducts);
router.get('/stats', productController.getProductStats);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProductById);
router.post('/', productController.createProduct);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router;