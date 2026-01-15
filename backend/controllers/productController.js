const db = require('../config/database');

// Tüm ürünleri listele
const getAllProducts = async (req, res) => {
  try {
    const { tenantId } = req;
    const { category, search, is_published } = req.query;
    
    let query = `
      SELECT 
        id,
        product_name,
        short_code,
        stock_code,
        barcode,
        category,
        description,
        purchase_price,
        sale_price,
        vat_rate,
        stock_quantity,
        min_stock_level,
        images,
        is_published,
        publish_date,
        is_active,
        notes,
        created_at,
        updated_at
      FROM products 
      WHERE tenant_id = $1
    `;
    
    const params = [tenantId];
    let paramCount = 1;
    
    // Kategori filtresi
    if (category) {
      paramCount++;
      query += ` AND category = $${paramCount}`;
      params.push(category);
    }
    
    // Yayın durumu filtresi
    if (is_published !== undefined) {
      paramCount++;
      query += ` AND is_published = $${paramCount}`;
      params.push(is_published === 'true');
    }
    
    // Arama
    if (search) {
      paramCount++;
      query += ` AND (
        product_name ILIKE $${paramCount} OR 
        short_code ILIKE $${paramCount} OR 
        barcode ILIKE $${paramCount}
      )`;
      params.push(`%${search}%`);
    }
    
    query += ' ORDER BY product_name ASC';
    
    const result = await db.query(query, params);
    
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Ürün listeleme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Ürünler listelenirken hata oluştu'
    });
  }
};

// Tek ürün getir
const getProductById = async (req, res) => {
  try {
    const { tenantId } = req;
    const { id } = req.params;
    
    const result = await db.query(
      'SELECT * FROM products WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Ürün bulunamadı'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Ürün getirme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Ürün getirilirken hata oluştu'
    });
  }
};

// Yeni ürün ekle
const createProduct = async (req, res) => {
  try {
    const { tenantId } = req;
    const {
      product_name,
      short_code,
      stock_code,
      barcode,
      category,
      description,
      purchase_price,
      sale_price,
      vat_rate,
      stock_quantity,
      min_stock_level,
      images,
      is_published,
      notes
    } = req.body;
    
    if (!product_name || !sale_price) {
      return res.status(400).json({
        success: false,
        error: 'Ürün adı ve satış fiyatı zorunludur'
      });
    }
    
    const result = await db.query(
      `INSERT INTO products (
        tenant_id,
        product_name,
        short_code,
        stock_code,
        barcode,
        category,
        description,
        purchase_price,
        sale_price,
        vat_rate,
        stock_quantity,
        min_stock_level,
        images,
        is_published,
        publish_date,
        notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *`,
      [
        tenantId,
        product_name,
        short_code,
        stock_code,
        barcode,
        category,
        description,
        purchase_price || 0,
        sale_price,
        vat_rate || 20,
        stock_quantity || 0,
        min_stock_level || 10,
        JSON.stringify(images || []),
        is_published || false,
        is_published ? new Date() : null,
        notes
      ]
    );
    
    res.status(201).json({
      success: true,
      message: 'Ürün başarıyla oluşturuldu',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Ürün oluşturma hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Ürün oluşturulurken hata oluştu'
    });
  }
};

// Ürün güncelle
const updateProduct = async (req, res) => {
  try {
    const { tenantId } = req;
    const { id } = req.params;
    const {
      product_name,
      short_code,
      stock_code,
      barcode,
      category,
      description,
      purchase_price,
      sale_price,
      vat_rate,
      stock_quantity,
      min_stock_level,
      images,
      is_published,
      is_active,
      notes
    } = req.body;
    
    const checkResult = await db.query(
      'SELECT id, is_published FROM products WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Ürün bulunamadı'
      });
    }
    
    // Yayın durumu değiştiyse tarihi güncelle
    const oldPublished = checkResult.rows[0].is_published;
    const publishDate = is_published !== undefined && is_published !== oldPublished && is_published
      ? new Date()
      : undefined;
    
    const result = await db.query(
      `UPDATE products SET
        product_name = COALESCE($1, product_name),
        short_code = COALESCE($2, short_code),
        stock_code = COALESCE($3, stock_code),
        barcode = COALESCE($4, barcode),
        category = COALESCE($5, category),
        description = COALESCE($6, description),
        purchase_price = COALESCE($7, purchase_price),
        sale_price = COALESCE($8, sale_price),
        vat_rate = COALESCE($9, vat_rate),
        stock_quantity = COALESCE($10, stock_quantity),
        min_stock_level = COALESCE($11, min_stock_level),
        images = COALESCE($12, images),
        is_published = COALESCE($13, is_published),
        publish_date = COALESCE($14, publish_date),
        is_active = COALESCE($15, is_active),
        notes = COALESCE($16, notes)
      WHERE id = $17 AND tenant_id = $18
      RETURNING *`,
      [
        product_name,
        short_code,
        stock_code,
        barcode,
        category,
        description,
        purchase_price,
        sale_price,
        vat_rate,
        stock_quantity,
        min_stock_level,
        images ? JSON.stringify(images) : undefined,
        is_published,
        publishDate,
        is_active,
        notes,
        id,
        tenantId
      ]
    );
    
    res.json({
      success: true,
      message: 'Ürün başarıyla güncellendi',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Ürün güncelleme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Ürün güncellenirken hata oluştu'
    });
  }
};

// Ürün sil
const deleteProduct = async (req, res) => {
  try {
    const { tenantId } = req;
    const { id } = req.params;
    
    const result = await db.query(
      'DELETE FROM products WHERE id = $1 AND tenant_id = $2 RETURNING id',
      [id, tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Ürün bulunamadı'
      });
    }
    
    res.json({
      success: true,
      message: 'Ürün başarıyla silindi'
    });
  } catch (error) {
    console.error('Ürün silme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Ürün silinirken hata oluştu'
    });
  }
};

// Ürün istatistikleri
const getProductStats = async (req, res) => {
  try {
    const { tenantId } = req;
    
    const result = await db.query(
      `SELECT 
        COUNT(*) as total_products,
        COUNT(*) FILTER (WHERE is_active = true) as active_products,
        COUNT(*) FILTER (WHERE is_published = true) as published_products,
        COUNT(*) FILTER (WHERE stock_quantity <= min_stock_level) as low_stock_products,
        SUM(stock_quantity * purchase_price) as total_stock_value,
        COUNT(DISTINCT category) as category_count
      FROM products 
      WHERE tenant_id = $1`,
      [tenantId]
    );
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Ürün istatistik hatası:', error);
    res.status(500).json({
      success: false,
      error: 'İstatistikler alınırken hata oluştu'
    });
  }
};

// Kategorileri listele
const getCategories = async (req, res) => {
  try {
    const { tenantId } = req;
    
    const result = await db.query(
      `SELECT DISTINCT category, COUNT(*) as product_count
       FROM products 
       WHERE tenant_id = $1 AND category IS NOT NULL
       GROUP BY category
       ORDER BY category ASC`,
      [tenantId]
    );
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Kategori listeleme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Kategoriler listelenirken hata oluştu'
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductStats,
  getCategories
};