const db = require('../config/db');

const User = {
    // Trouver un utilisateur par son adresse email
    findByEmail: async (email) => {
        const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    },

    // Trouver un utilisateur par son ID (utile pour les sessions)
    findById: async (id) => {
        const [rows] = await db.execute('SELECT id, fullname, email, profile_picture FROM users WHERE id = ?', [id]);
        return rows[0];
    },

    // Insérer un nouvel utilisateur dans la base de données
    create: async (fullname, email, hashedPassword) => {
        const query = 'INSERT INTO users (fullname, email, password) VALUES (?, ?, ?)';
        const [result] = await db.execute(query, [fullname, email, hashedPassword]);
        return result.insertId;
    }
};

module.exports = User;