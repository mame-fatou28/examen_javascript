const bcrypt = require('bcrypt');
const User = require('../models/userModel');

// Inscription d'un nouvel utilisateur
exports.register = async (req, res) => {
    try {
        const { fullname, email, password } = req.body;

        // Validation des champs (Contrainte technique)
        if (!fullname || !email || !password) {
            return res.status(400).json({ success: false, message: "Tous les champs sont obligatoires." });
        }

        // Vérification du format de l'email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: "Format d'email invalide." });
        }

        // Vérification si l'email existe déjà
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ success: false, message: "Cet email est déjà enregistré." });
        }

        // Sécurisation du mot de passe avec bcrypt
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Création de l'utilisateur
        await User.create(fullname, email, hashedPassword);

        return res.status(201).json({ success: true, message: "Inscription réussie ! Vous pouvez vous connecter." });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur serveur lors de l'inscription." });
    }
};

// Connexion d'un utilisateur
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Veuillez remplir tous les champs." });
        }

        // Rechercher l'utilisateur par email
        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ success: false, message: "Identifiants incorrects." });
        }

        // Comparer le mot de passe avec le hash en BDD
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ success: false, message: "Identifiants incorrects." });
        }

        // Initialiser la session de l'utilisateur
        req.session.userId = user.id;
        req.session.fullname = user.fullname;

        return res.status(200).json({ success: true, message: "Connexion réussie !" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur serveur lors de la connexion." });
    }
};

// Déconnexion de l'utilisateur
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Impossible de vous déconnecter." });
        }
        res.clearCookie('connect.sid'); // Supprime le cookie de session
        return res.status(200).json({ success: true, message: "Déconnexion réussie." });
    });
};

// Récupérer les infos de l'utilisateur connecté (Utile pour le frontend)
exports.getMe = async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ success: false, message: "Non authentifié." });
    }
    try {
        const user = await User.findById(req.session.userId);
        return res.status(200).json({ success: true, user });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Erreur serveur." });
    }
};