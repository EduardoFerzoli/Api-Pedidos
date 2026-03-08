const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const orderRoutes = require('./routes/orderRoutes');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Comando para que o Express entenda JSON nas requisições
app.use(express.json());

// Configuração do Swagger para documentação da API
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de pedidos - Jitterbit',
      version: '1.0.0',
      description: 'API com CRUDE para pedidos.',
    },
    servers: [
      {
        url: `http://localhost:${port}`,
      },
    ],
  },
  // Caminho para os arquivos onde o Swagger vai procurar as anotações
  apis: ['./src/routes/*.js'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// A URL base será /order conforme informado na avaliação
app.use('/order', orderRoutes);

app.get('/', (req, res) => {
  res.send('API de Pedidos está rodando! Acesse /api-docs para ver a documentação.');
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
  console.log(`Documentação Swagger disponível em http://localhost:${port}/api-docs`);
});
