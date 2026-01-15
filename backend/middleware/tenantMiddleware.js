const extractTenantId = (req, res, next) => {
  const host = req.get('host');
  const subdomain = host.split('.')[0];
  const headerTenantId = req.headers['x-tenant-id'];
  const queryTenantId = req.query.tenant_id;
  
  let tenantId = headerTenantId || queryTenantId;
  
  if (!tenantId && subdomain !== 'localhost' && subdomain !== '127' && !subdomain.includes(':')) {
    tenantId = subdomain;
  }
  
  if (!tenantId && (subdomain === 'localhost' || subdomain.includes('127'))) {
    tenantId = 'abc';
    console.log('⚠️  Development mode: tenant_id varsayılan olarak "abc" kullanılıyor');
  }
  
  if (!tenantId) {
    return res.status(400).json({
      success: false,
      error: 'Tenant ID bulunamadı'
    });
  }
  
  req.tenantId = tenantId.toLowerCase();
  console.log(`🏢 Tenant ID: ${req.tenantId} | Path: ${req.path}`);
  
  next();
};

const validateTenant = async (req, res, next) => {
  const db = require('../config/database');
  
  try {
    const result = await db.query(
      'SELECT * FROM companies WHERE tenant_id = $1 AND is_active = true',
      [req.tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Geçersiz veya aktif olmayan tenant'
      });
    }
    
    req.company = result.rows[0];
    next();
  } catch (error) {
    console.error('Tenant doğrulama hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Tenant doğrulama sırasında hata oluştu'
    });
  }
};

module.exports = {
  extractTenantId,
  validateTenant
};