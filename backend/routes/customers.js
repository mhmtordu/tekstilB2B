const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { extractTenantId } = require('../middleware/tenantMiddleware');

router.use(extractTenantId);

router.get('/', customerController.getAllCustomers);
router.get('/stats', customerController.getCustomerStats);
router.get('/:id', customerController.getCustomerById);
router.post('/', customerController.createCustomer);
router.put('/:id', customerController.updateCustomer);
router.delete('/:id', customerController.deleteCustomer);

module.exports = router;