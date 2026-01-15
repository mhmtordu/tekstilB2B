const db = require('../config/database');

const getAllOrders = async (req, res) => {
  try {
    const { tenantId } = req;
    const { status, customer_id } = req.query;
    
    let query = `
      SELECT 
        o.id,
        o.order_number,
        o.order_date,
        o.delivery_date,
        o.customer_id,
        c.company_name as customer_name,
        o.subtotal,
        o.vat_amount,
        o.total_amount,
        o.status,
        o.notes,
        o.created_at,
        o.updated_at
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      WHERE o.tenant_id = $1
    `;
    
    const params = [tenantId];
    let paramCount = 1;
    
    if (status) {
      paramCount++;
      query += ` AND o.status = $${paramCount}`;
      params.push(status);
    }
    
    if (customer_id) {
      paramCount++;
      query += ` AND o.customer_id = $${paramCount}`;
      params.push(customer_id);
    }
    
    query += ' ORDER BY o.order_date DESC, o.id DESC';
    
    const result = await db.query(query, params);
    
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Sipariş listeleme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Siparişler listelenirken hata oluştu'
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { tenantId } = req;
    const { id } = req.params;
    
    const orderResult = await db.query(
      `SELECT 
        o.*,
        c.company_name as customer_name,
        c.phone as customer_phone,
        c.address as customer_address
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      WHERE o.id = $1 AND o.tenant_id = $2`,
      [id, tenantId]
    );
    
    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Sipariş bulunamadı'
      });
    }
    
    const itemsResult = await db.query(
      `SELECT 
        oi.*,
        p.stock_code
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
      ORDER BY oi.id`,
      [id]
    );
    
    const order = orderResult.rows[0];
    order.items = itemsResult.rows;
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Sipariş getirme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sipariş getirilirken hata oluştu'
    });
  }
};

const createOrder = async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const { tenantId } = req;
    const {
      customer_id,
      order_date,
      delivery_date,
      items,
      notes
    } = req.body;
    
    if (!customer_id || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Müşteri ve en az 1 ürün zorunludur'
      });
    }
    
    const orderNumber = await generateOrderNumber(client, tenantId);
    
    let subtotal = 0;
    let vatAmount = 0;
    let totalAmount = 0;
    
    items.forEach(item => {
      const itemSubtotal = item.quantity * item.unit_price;
      const itemVat = itemSubtotal * (item.vat_rate / 100);
      const itemTotal = itemSubtotal + itemVat;
      
      subtotal += itemSubtotal;
      vatAmount += itemVat;
      totalAmount += itemTotal;
    });
    
    const orderResult = await client.query(
      `INSERT INTO orders (
        tenant_id,
        order_number,
        order_date,
        delivery_date,
        customer_id,
        subtotal,
        vat_amount,
        total_amount,
        notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [
        tenantId,
        orderNumber,
        order_date || new Date(),
        delivery_date,
        customer_id,
        subtotal,
        vatAmount,
        totalAmount,
        notes
      ]
    );
    
    const orderId = orderResult.rows[0].id;
    
    for (const item of items) {
      const itemSubtotal = item.quantity * item.unit_price;
      const itemVat = itemSubtotal * (item.vat_rate / 100);
      const itemTotal = itemSubtotal + itemVat;
      
      await client.query(
        `INSERT INTO order_items (
          order_id,
          product_id,
          product_name,
          quantity,
          unit_price,
          vat_rate,
          subtotal,
          vat_amount,
          total
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          orderId,
          item.product_id,
          item.product_name,
          item.quantity,
          item.unit_price,
          item.vat_rate || 20,
          itemSubtotal,
          itemVat,
          itemTotal
        ]
      );
    }
    
    await client.query('COMMIT');
    
    res.status(201).json({
      success: true,
      message: 'Sipariş başarıyla oluşturuldu',
      data: orderResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Sipariş oluşturma hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sipariş oluşturulurken hata oluştu'
    });
  } finally {
    client.release();
  }
};

const updateOrder = async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const { tenantId } = req;
    const { id } = req.params;
    const {
      delivery_date,
      status,
      notes
    } = req.body;
    
    console.log('🔍 updateOrder çağrıldı! ID:', id);
    console.log('🔍 Request body:', req.body);
    
    // Mevcut siparişi kontrol et
    const checkResult = await client.query(
      'SELECT * FROM orders WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    
    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        error: 'Sipariş bulunamadı'
      });
    }
    
    const oldOrder = checkResult.rows[0];
    console.log('🔍 Old status:', oldOrder.status);
    console.log('🔍 New status:', status);
    
    // Siparişi güncelle
    const result = await client.query(
      `UPDATE orders SET
        delivery_date = COALESCE($1, delivery_date),
        status = COALESCE($2, status),
        notes = COALESCE($3, notes)
      WHERE id = $4 AND tenant_id = $5
      RETURNING *`,
      [delivery_date, status, notes, id, tenantId]
    );
    
    const updatedOrder = result.rows[0];
    
    // Durum değişikliği kontrolü: "Teslim Edildi" oldu mu?
    if (status && status === 'Teslim Edildi' && oldOrder.status !== 'Teslim Edildi') {
      console.log('💰 Bakiye güncelleniyor...');
      console.log('💰 Customer ID:', updatedOrder.customer_id);
      console.log('💰 Amount:', updatedOrder.total_amount);
      
      // Müşteri bakiyesine sipariş tutarını ekle (borç artar)
      const balanceResult = await client.query(
        `UPDATE customers 
         SET balance = balance + $1 
         WHERE id = $2 AND tenant_id = $3
         RETURNING balance`,
        [updatedOrder.total_amount, updatedOrder.customer_id, tenantId]
      );
      
      console.log('✅ Sipariş', updatedOrder.order_number, 'teslim edildi.');
      console.log('✅ Müşteri bakiyesi güncellendi. Yeni bakiye:', balanceResult.rows[0].balance);
    } else {
      console.log('⏭️ Bakiye güncellenmedi. Sebep:');
      console.log('  - Status geldi mi?', !!status);
      console.log('  - Teslim Edildi mi?', status === 'Teslim Edildi');
      console.log('  - Eski durum farklı mı?', oldOrder.status !== 'Teslim Edildi');
    }
    
    await client.query('COMMIT');
    
    res.json({
      success: true,
      message: 'Sipariş başarıyla güncellendi',
      data: updatedOrder
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Sipariş güncelleme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sipariş güncellenirken hata oluştu'
    });
  } finally {
    client.release();
  }
};

const deleteOrder = async (req, res) => {
  try {
    const { tenantId } = req;
    const { id } = req.params;
    
    const result = await db.query(
      'DELETE FROM orders WHERE id = $1 AND tenant_id = $2 RETURNING id',
      [id, tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Sipariş bulunamadı'
      });
    }
    
    res.json({
      success: true,
      message: 'Sipariş başarıyla silindi'
    });
  } catch (error) {
    console.error('Sipariş silme hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sipariş silinirken hata oluştu'
    });
  }
};

const getOrderStats = async (req, res) => {
  try {
    const { tenantId } = req;
    
    const result = await db.query(
      `SELECT 
        COUNT(*) as total_orders,
        COUNT(*) FILTER (WHERE status = 'Beklemede') as pending_orders,
        COUNT(*) FILTER (WHERE status = 'Hazirlaniyor') as preparing_orders,
        COUNT(*) FILTER (WHERE status = 'Kargoda') as shipping_orders,
        COUNT(*) FILTER (WHERE status = 'Teslim Edildi') as delivered_orders,
        SUM(total_amount) as total_revenue,
        SUM(total_amount) FILTER (WHERE EXTRACT(MONTH FROM order_date) = EXTRACT(MONTH FROM CURRENT_DATE)) as monthly_revenue,
        AVG(total_amount) as average_order_value
      FROM orders 
      WHERE tenant_id = $1`,
      [tenantId]
    );
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Sipariş istatistik hatası:', error);
    res.status(500).json({
      success: false,
      error: 'İstatistikler alınırken hata oluştu'
    });
  }
};

async function generateOrderNumber(client, tenantId) {
  const year = new Date().getFullYear();
  const result = await client.query(
    `SELECT order_number FROM orders 
     WHERE tenant_id = $1 AND order_number LIKE $2 
     ORDER BY id DESC LIMIT 1`,
    [tenantId, `SIP-${year}-%`]
  );
  
  let nextNum = 1;
  if (result.rows.length > 0) {
    const lastNum = parseInt(result.rows[0].order_number.split('-')[2]);
    nextNum = lastNum + 1;
  }
  
  return `SIP-${year}-${String(nextNum).padStart(3, '0')}`;
}

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrder,
  deleteOrder,
  getOrderStats
};