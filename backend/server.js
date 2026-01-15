console.log('🚀 SERVER.JS BAŞLADI!');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

try {
  console.log('🔄 Loading routes...');
  
  const customersRouter = require('./routes/customers');
  console.log('✅ Customers router loaded');
  
  const productsRouter = require('./routes/products');
  console.log('✅ Products router loaded');
  
  const ordersRouter = require('./routes/orders');
  console.log('✅ Orders router loaded');
  
  app.use('/api/customers', customersRouter);
  console.log('✅ Customers route mounted');
  
  app.use('/api/products', productsRouter);
  console.log('✅ Products route mounted');
  
  app.use('/api/orders', ordersRouter);
  console.log('✅ Orders route mounted');
  
} catch (error) {
  console.error('❌ ROUTE LOADING ERROR:', error.message);
  console.error(error.stack);
}

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TekstilB2B Backend API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint bulunamadı'
  });
});

app.use((err, req, res, next) => {
  console.error('Global error:', err);
  res.status(500).json({
    success: false,
    error: 'Sunucu hatası'
  });
});

const shutdown = () => {
  console.log('\n🔴 Sunucu kapatılıyor...');
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║     TekstilB2B Backend API             ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`🚀 Server: http://localhost:${PORT}`);
  console.log(`📅 Started: ${new Date().toLocaleString('tr-TR')}`);
  console.log('');
  
  db.query('SELECT NOW()', (err, result) => {
    if (err) {
      console.error('❌ PostgreSQL bağlantı hatası:', err.message);
    } else {
      console.log('✅ PostgreSQL veritabanına bağlandı');
      console.log('📊 Veritabanı bağlantısı test edildi');
    }
  });
});
