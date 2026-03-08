const { pool } = require('./db');

// Criando tabela order e itens (Banco PostgreSQL)
const createTables = async () => {
  const client = await pool.connect();
  try {
    console.log('Iniciando criação das tabelas...');

    // Criando tabela de Pedidos
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        orderId VARCHAR(50) PRIMARY KEY,
        value DECIMAL(10, 2) NOT NULL,
        creationDate TIMESTAMP WITH TIME ZONE NOT NULL
      );
    `);
    console.log('Tabela "orders" criada ou já existente.');

    // Criando tabela de Itens
    await client.query(`
      CREATE TABLE IF NOT EXISTS items (
        id SERIAL PRIMARY KEY,
        orderId VARCHAR(50) REFERENCES orders(orderId) ON DELETE CASCADE,
        productId INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price DECIMAL(10, 2) NOT NULL
      );
    `);
    console.log('Tabela "items" criada ou já existente.');

    console.log('Migração concluída com sucesso!');
  } catch (err) {
    console.error('Erro ao criar tabelas:', err);
  } finally {
    client.release();
    process.exit();
  }
};

createTables();
