const jwt = require('jsonwebtoken');
require('dotenv').config();

// Verifica se o token enviado é válido
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({ error: 'Um token é necessário para autenticação.' });
  }

  try {
    // Remove a palavra 'Bearer ' se ela vier junto com o token
    const tokenClean = token.split(' ')[1] || token;
    
    // Verifica se o token é válido
    const decoded = jwt.verify(tokenClean, process.env.JWT_SECRET);
    
    // Salva os dados do usuário no request para usar depois se precisar
    req.user = decoded;
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
  
  // Se estiver tudo certo, deixa a requisição continuar
  return next();
};

module.exports = verifyToken;
