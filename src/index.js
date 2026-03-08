const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const orderRoutes = require('./routes/orderRoutes');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// --- CONFIGURAÇÃO DO SWAGGER ---
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Pedidos - Jitterbit',
      version: '1.0.0',
      description: 'API protegida com JWT para gerenciamento de pedidos.',
    },
    servers: [{ url: `http://localhost:${port}` }],
    // 1. Configura o botão "Authorize" (Cadeado ) no topo do Swagger
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        }
      }
    },
    // 2. Aplica a exigência de token globalmente na documentação
    security: [{ bearerAuth: [] }]
  },
  // Importante: Adicionei o próprio index.js na busca do Swagger para mostrar o /login
  apis: ['./src/index.js', './src/routes/*.js'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions );
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Realizar login para obter o token JWT
 *     tags: [Autenticação]
 *     security: [] # Esta rota fica aberta (sem cadeado)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 example: admin
 *               password:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *       401:
 *         description: Usuário ou senha inválidos
 */
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username === 'admin' && password === '123456') {
    const token = jwt.sign(
      { id: 1, username: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );
    return res.json({ auth: true, token: token });
  }
  return res.status(401).json({ auth: false, message: 'Usuário ou senha inválidos' });
});

// --- ROTAS DE PEDIDOS ---
// Todas as rotas dentro de orderRoutes devem usar o middleware verifyToken
app.use('/order', orderRoutes);

app.get('/', (req, res) => {
  res.send('API rodando! Acesse /api-docs');
});

app.listen(port, () => {
  console.log(`Servidor em http://localhost:${port}` );
});
