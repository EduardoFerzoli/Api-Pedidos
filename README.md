# Jitterbit - API de Pedidos

Esta é uma API desenvolvida em Node.js com Express e PostgreSQL. A API permite o gerenciamento de pedidos (CRUD).
Pensando a longo prazo, para dar inicio ao uma futura api funcional de pedidos, seria possível adicionar ainda alguns endpoints como um para criar itens, sendo possível determinar a quantidade dele, assim dando a liberdade de criar validações mais reais que possibilitam validar a existencia do item e se está em estoque.

(Em casos reais o .env não deve ser commitado.)

## Tecnologias Utilizadas

- **Node.js**: Ambiente de execução.
- **Express**: Framework para a API.
- **PostgreSQL**: Banco de dados relacional.
- **Swagger**: Documentação interativa da API.

## 🛠️ Como rodar o projeto

1. **Instalar dependências**:
   npm install

2. **Configurar o Banco de Dados**:
   - Crie um banco de dados PostgreSQL.
   - Configure as credenciais no arquivo `.env`.

3. **Executar as Migrações**:
   - Para criar as tabelas no banco é possivel usar o node src/config/migrate.js

4. **Iniciar o Servidor**:
   - Para iniciar o servidor:
   npm run dev

## 📖 Documentação (Swagger)

Com a API rodando, acesse:
`http://localhost:3000/api-docs`

## 🛣️ Endpoints Principais

- `POST /order`: Cria um novo pedido.
- `GET /order/:orderId`: Busca um pedido pelo ID.
- `GET /order/list`: Lista todos os pedidos.
- `PUT /order/:orderId`: Atualiza o valor de um pedido.
- `DELETE /order/:orderId`: Remove um pedido e seus itens.

## 📝 Mapeamento de Campos

| Entrada (JSON) | Banco de Dados (PostgreSQL) |
| :--- | :--- |
| `numeroPedido` | `orderId` |
| `valorTotal` | `value` |
| `dataCriacao` | `creationDate` |
| `idItem` | `productId` |
| `quantidadeItem` | `quantity` |
| `valorItem` | `price` |
