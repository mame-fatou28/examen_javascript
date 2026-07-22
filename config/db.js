const mysql = require('mysql2');

const pool = mysql.createPool({
    host: '127.0.0.1', // Ton hôte MySQL
    user: 'root',       // Ton utilisateur MySQL
    password: '',       // Ton mot de passe MySQL
    database: 'social_network',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Exportation en mode "Promise" pour utiliser async/await
module.exports = pool.promise();