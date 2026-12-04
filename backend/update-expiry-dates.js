const mysql = require('mysql2/promise');

async function updateExpiryDates() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'jwt_user',
    password: 'Maha@123',
    database: 'jwt_auth',
  });

  console.log('Connected to database...');

  try {
    // Get all products
    const [products] = await connection.execute('SELECT id FROM products');
    console.log(`Found ${products.length} products to update...`);

    for (const product of products) {
      const now = new Date();
      const random = Math.random();
      let expiryDate;

      // 5% expired
      if (random < 0.05) {
        const daysAgo = Math.floor(Math.random() * 30) + 1;
        expiryDate = new Date(now);
        expiryDate.setDate(expiryDate.getDate() - daysAgo);
      }
      // 10% expiring soon (1-7 days)
      else if (random < 0.15) {
        const daysAhead = Math.floor(Math.random() * 7) + 1;
        expiryDate = new Date(now);
        expiryDate.setDate(expiryDate.getDate() + daysAhead);
      }
      // Rest: 8-90 days
      else {
        const daysAhead = Math.floor(Math.random() * 83) + 8;
        expiryDate = new Date(now);
        expiryDate.setDate(expiryDate.getDate() + daysAhead);
      }

      await connection.execute(
        'UPDATE products SET expiry_date = ? WHERE id = ?',
        [expiryDate, product.id]
      );
    }

    console.log('✅ All products updated with expiry dates!');
  } catch (error) {
    console.error('❌ Error updating expiry dates:', error);
  } finally {
    await connection.end();
  }
}

updateExpiryDates();
