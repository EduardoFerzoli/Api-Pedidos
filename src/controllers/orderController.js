const db = require('../config/db');

// Aqui fica a lógica de negócio e interação com o banco de dados (PostgreSQL)
const orderController = {
  
  // 1. Criar um novo pedido (POST /order)
  createOrder: async (req, res) => {
    const { numeroPedido, valorTotal, dataCriacao, items } = req.body;

    // Validação para ver se as variaveis estao vindo corretamente
    if (!numeroPedido || !valorTotal || !dataCriacao || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Dados incompletos para criar o pedido.' });
    }

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // Mapeamento: numeroPedido -> orderId, valorTotal -> value, dataCriacao -> creationDate
      const orderQuery = 'INSERT INTO orders (orderId, value, creationDate) VALUES ($1, $2, $3) RETURNING *';
      const orderValues = [numeroPedido, valorTotal, dataCriacao];
      const orderResult = await client.query(orderQuery, orderValues);

      // Mapeamento dos itens: idItem -> productId, quantidadeItem -> quantity, valorItem -> price
      for (const item of items) {
        const itemQuery = 'INSERT INTO items (orderId, productId, quantity, price) VALUES ($1, $2, $3, $4)';
        const itemValues = [numeroPedido, item.idItem, item.quantidadeItem, item.valorItem];
        await client.query(itemQuery, itemValues);
      }

      // Se tudo deu certo, a transação sera commitada
      await client.query('COMMIT');

      // Retornamos o pedido criado com o status 201 (Created)
      res.status(201).json({
        message: 'Pedido criado com sucesso!',
        order: orderResult.rows[0]
      });
    } catch (err) {
      // Se algo deu errado, as alterações serão desfeitas
      await client.query('ROLLBACK');
      console.error('Erro ao criar pedido:', err);
      res.status(500).json({ error: 'Erro interno ao salvar o pedido no banco de dados.' });
    } finally {
      client.release();
    }
  },

  // 2. Obter dados de um pedido específico (GET /order/:orderId)
  getOrderById: async (req, res) => {
    const { orderId } = req.params;

    try {
      // Busca o pedido
      const orderQuery = 'SELECT * FROM orders WHERE orderId = $1';
      const orderResult = await db.query(orderQuery, [orderId]);

      if (orderResult.rows.length === 0) {
        return res.status(404).json({ error: 'Pedido não encontrado.' });
      }

      // Busca os itens desse pedido
      const itemsQuery = 'SELECT productId, quantity, price FROM items WHERE orderId = $1';
      const itemsResult = await db.query(itemsQuery, [orderId]);

      const order = orderResult.rows[0];
      order.items = itemsResult.rows;

      res.json(order);
    } catch (err) {
      console.error('Erro ao buscar pedido:', err);
      res.status(500).json({ error: 'Erro ao buscar o pedido.' });
    }
  },

  // 3. Listar todos os pedidos (GET /order/list)
  listOrders: async (req, res) => {
    try {
      // Busca todos os pedidos
      const ordersResult = await db.query('SELECT * FROM orders');
      
      // Retorna apenas os dados principais dos pedidos.
      res.json(ordersResult.rows);
    } catch (err) {
      console.error('Erro ao listar pedidos:', err);
      res.status(500).json({ error: 'Erro ao listar os pedidos.' });
    }
  },

  // 4. Atualizar um pedido (PUT /order/:orderId)
  updateOrder: async (req, res) => {
    const { orderId } = req.params;
    const { value } = req.body; // Será atualizado apenas o valor total

    try {
      const updateQuery = 'UPDATE orders SET value = $1 WHERE orderId = $2 RETURNING *';
      const result = await db.query(updateQuery, [value, orderId]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Pedido não encontrado para atualização.' });
      }

      res.json({ message: 'Pedido atualizado!', order: result.rows[0] });
    } catch (err) {
      console.error('Erro ao atualizar pedido:', err);
      res.status(500).json({ error: 'Erro ao atualizar o pedido.' });
    }
  },

  // 5. Deletar um pedido (DELETE /order/:orderId)
  deleteOrder: async (req, res) => {
    const { orderId } = req.params;

    try {
      /* Na tabela de itens foi utilizado o "ON DELETE CASCADE",
         ao deletar o pedido, os itens serão deletados automaticamente também.  */
      const deleteQuery = 'DELETE FROM orders WHERE orderId = $1 RETURNING *';
      const result = await db.query(deleteQuery, [orderId]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Pedido não encontrado para exclusão.' });
      }

      res.json({ message: 'Pedido deletado com sucesso!' });
    } catch (err) {
      console.error('Erro ao deletar pedido:', err);
      res.status(500).json({ error: 'Erro ao deletar o pedido.' });
    }
  }
};

module.exports = orderController;
