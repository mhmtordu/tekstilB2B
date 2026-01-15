const db = require('../config/database');

// Tüm müşterileri listele
const getAllCustomers = async (req, res) => {
  try {
    const { tenantId } = req;
    
    const result = await db.query(
      `SELECT 
        id, 
        company_name, 
        tax_number,
        contact_person, 
        phone, 
        email, 
        address, 
        city, 
        customer_type,
        balance,
        is_active,
        notes,
        created_at,
        updated_at
      FROM customers 
      WHERE tenant_id = $1 
      ORDER BY company_name ASC`,
      [tenantId]
    );
    
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Müşteri listeleme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Müşteriler listelenirken hata oluştu'
    });
  }
};

// Tek müşteri getir
const getCustomerById = async (req, res) => {
  try {
    const { tenantId } = req;
    const { id } = req.params;
    
    const result = await db.query(
      `SELECT * FROM customers WHERE id = $1 AND tenant_id = $2`,
      [id, tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Müşteri bulunamadı'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Müşteri getirme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Müşteri getirilirken hata oluştu'
    });
  }
};

// Yeni müşteri ekle
const createCustomer = async (req, res) => {
  try {
    const { tenantId } = req;
    const {
      company_name,
      tax_number,
      contact_person,
      phone,
      email,
      address,
      city,
      customer_type,
      balance,
      notes
    } = req.body;
    
    if (!company_name) {
      return res.status(400).json({
        success: false,
        error: 'Firma adı zorunludur'
      });
    }
    
    const result = await db.query(
      `INSERT INTO customers (
        tenant_id, 
        company_name, 
        tax_number, 
        contact_person, 
        phone, 
        email, 
        address, 
        city, 
        customer_type,
        balance,
        notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        tenantId,
        company_name,
        tax_number,
        contact_person,
        phone,
        email,
        address,
        city,
        customer_type || 'Toptan',
        balance || 0,
        notes
      ]
    );
    
    res.status(201).json({
      success: true,
      message: 'Müşteri başarıyla oluşturuldu',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Müşteri oluşturma hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Müşteri oluşturulurken hata oluştu'
    });
  }
};

// Müşteri güncelle
const updateCustomer = async (req, res) => {
  try {
    const { tenantId } = req;
    const { id } = req.params;
    const {
      company_name,
      tax_number,
      contact_person,
      phone,
      email,
      address,
      city,
      customer_type,
      balance,
      is_active,
      notes
    } = req.body;
    
    const checkResult = await db.query(
      'SELECT id FROM customers WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Müşteri bulunamadı'
      });
    }
    
    const result = await db.query(
      `UPDATE customers SET
        company_name = COALESCE($1, company_name),
        tax_number = COALESCE($2, tax_number),
        contact_person = COALESCE($3, contact_person),
        phone = COALESCE($4, phone),
        email = COALESCE($5, email),
        address = COALESCE($6, address),
        city = COALESCE($7, city),
        customer_type = COALESCE($8, customer_type),
        balance = COALESCE($9, balance),
        is_active = COALESCE($10, is_active),
        notes = COALESCE($11, notes)
      WHERE id = $12 AND tenant_id = $13
      RETURNING *`,
      [
        company_name,
        tax_number,
        contact_person,
        phone,
        email,
        address,
        city,
        customer_type,
        balance,
        is_active,
        notes,
        id,
        tenantId
      ]
    );
    
    res.json({
      success: true,
      message: 'Müşteri başarıyla güncellendi',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Müşteri güncelleme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Müşteri güncellenirken hata oluştu'
    });
  }
};

// Müşteri sil
const deleteCustomer = async (req, res) => {
  try {
    const { tenantId } = req;
    const { id } = req.params;
    
    const orderCheck = await db.query(
      'SELECT COUNT(*) FROM orders WHERE customer_id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    
    if (parseInt(orderCheck.rows[0].count) > 0) {
      return res.status(400).json({
        success: false,
        error: 'Bu müşterinin siparişleri olduğu için silinemez. Pasif yapabilirsiniz.'
      });
    }
    
    const result = await db.query(
      'DELETE FROM customers WHERE id = $1 AND tenant_id = $2 RETURNING id',
      [id, tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Müşteri bulunamadı'
      });
    }
    
    res.json({
      success: true,
      message: 'Müşteri başarıyla silindi'
    });
  } catch (error) {
    console.error('Müşteri silme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Müşteri silinirken hata oluştu'
    });
  }
};

// Müşteri istatistikleri
const getCustomerStats = async (req, res) => {
  try {
    const { tenantId } = req;
    
    const result = await db.query(
      `SELECT 
        COUNT(*) as total_customers,
        COUNT(*) FILTER (WHERE is_active = true) as active_customers,
        COUNT(*) FILTER (WHERE customer_type = 'Toptan') as wholesale_count,
        COUNT(*) FILTER (WHERE customer_type = 'Bayi') as dealer_count,
        COUNT(*) FILTER (WHERE customer_type = 'Perakende') as retail_count,
        SUM(balance) as total_balance,
        SUM(balance) FILTER (WHERE balance > 0) as total_debt,
        SUM(balance) FILTER (WHERE balance < 0) as total_credit
      FROM customers 
      WHERE tenant_id = $1`,
      [tenantId]
    );
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Müşteri istatistik hatası:', error);
    res.status(500).json({
      success: false,
      error: 'İstatistikler alınırken hata oluştu'
    });
  }
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerStats
};