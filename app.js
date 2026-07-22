const express = require('express');
const session = require('express-session');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const authRoutes = require('./routes/authRoute');
const postRoutes = require('./routes/postRoute');
const interactionRoutes = require('./routes/interactionRoute');
const friendRoutes = require('./routes/friendRoute');
const messageRoutes = require('./routes/messageRoute');
const storyRoutes = require('./routes/storyRoute');
const notificationRoutes = require('./routes/notificationRoute');

// Initialisation d'Express et du serveur HTTP
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Port d'écoute
const PORT = process.env.PORT || 3000;

// 1. Middlewares de base
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Configuration des fichiers statiques (Frontend)
app.use(express.static(path.join(__dirname, 'public')));

// 3. Configuration des Sessions
app.use(session({
    secret: 'mon_secret_reseau_social_super_sur', // À changer par une clé complexe
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, // Passer à true si tu es en HTTPS
        maxAge: 1000 * 60 * 60 * 24 // La session dure 24 heures
    }
}));
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api', interactionRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/notifications', notificationRoutes);

require('./sockets/chatSocket')(io);
// 4. Moteur de rendu (Si tu utilises du HTML pur, Express peut servir des fichiers statiques,
// mais pour le MVC, nous allons configurer les routes pour envoyer les fichiers HTML principaux)
app.get('/', (req, res) => {
    if (req.session.userId) {
        res.sendFile(path.join(__dirname, 'views', 'posts', 'feed.html'));
    } else {
        res.sendFile(path.join(__dirname, 'views', 'auth', 'login.html'));
    }
});
app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});
app.get('/friends', (req, res) => {
    if (req.session.userId) {
        res.sendFile(path.join(__dirname, 'views', 'users', 'friends.html'));
    } else {
        res.redirect('/');
    }
});
app.get('/chat', (req, res) => {
    if (req.session.userId) {
        res.sendFile(path.join(__dirname, 'views', 'users', 'chat.html'));
    } else {
        res.redirect('/');
    }
});
// 5. Partage de l'instance Socket.IO avec le reste de l'application
app.set('io', io);

// Gestion basique des connexions Socket.IO (pour validation de l'étape 1)
io.on('connection', (socket) => {
    console.log(` Un utilisateur s'est connecté au WebSocket : ${socket.id}`);
    
    socket.on('disconnect', () => {
        console.log(`Utilisateur déconnecté : ${socket.id}`);
    });
});

// Lancement du serveur
server.listen(PORT, () => {
    console.log(`Serveur Jokko démarré sur le port ${PORT}`);
});