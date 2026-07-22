const Message = require('../models/messageModel');
const Notification = require('../models/notificationModel');
const User = require('../models/userModel');

// Dictionnaire pour suivre les utilisateurs connectés : { userId: socketId }
const connectedUsers = new Map();

// Crée la notification en BDD et la pousse en temps réel si le destinataire est en ligne
async function notifyNewMessage(io, senderId, receiverId, messageType) {
    try {
        const sender = await User.findById(senderId);
        const senderName = sender ? sender.fullname : 'Quelqu\'un';
        const label = messageType === 'voice' ? 'vous a envoyé un message vocal' : 'vous a envoyé un message';
        const text = `${senderName} ${label}`;

        const notifId = await Notification.create(receiverId, 'message', senderId, text);
        const notif = await Notification.findById(notifId);

        const receiverSocketId = connectedUsers.get(parseInt(receiverId));
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('new_notification', notif);
        }
    } catch (err) {
        console.error('Erreur lors de la création de la notification :', err);
    }
}

module.exports = (io) => {
    io.on('connection', (socket) => {
        // Au moment de la poignée de main (handshake), on récupère l'ID utilisateur stocké en session
        const userId = socket.handshake.auth.userId;

        if (userId) {
            connectedUsers.set(parseInt(userId), socket.id);
            console.log(`Utilisateur ${userId} connecté au WebSocket (Socket ID: ${socket.id})`);
        }

        // Écouter l'envoi d'un message privé (texte)
        socket.on('send_private_message', async (data) => {
            try {
                const { receiverId, content } = data;
                const senderId = socket.handshake.auth.userId;

                if (!content || content.trim() === '') return;

                // 1. Sauvegarde en BDD
                const messageId = await Message.create(senderId, receiverId, content, 'text');
                const completeMessage = await Message.findById(messageId);

                // 2. Envoyer en temps réel au destinataire (s'il est en ligne)
                const receiverSocketId = connectedUsers.get(parseInt(receiverId));
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit('receive_private_message', completeMessage);
                }

                // 3. Renvoyer une confirmation à l'expéditeur pour mettre à jour son propre écran
                socket.emit('message_sent_success', completeMessage);

                // 4. Créer + pousser une notification pour le destinataire
                await notifyNewMessage(io, senderId, receiverId, 'text');

            } catch (err) {
                console.error("Erreur Socket:", err);
                socket.emit('msg_error', { message: "Impossible d'envoyer le message." });
            }
        });

        // Écouter l'envoi d'un message vocal (le fichier a déjà été uploadé via /api/messages/upload-voice)
        socket.on('send_voice_message', async (data) => {
            try {
                const { receiverId, audioUrl, duration } = data;
                const senderId = socket.handshake.auth.userId;

                if (!audioUrl) return;

                // 1. Sauvegarde en BDD
                const messageId = await Message.create(senderId, receiverId, 'Message vocal', 'voice', audioUrl, duration || null);
                const completeMessage = await Message.findById(messageId);

                // 2. Envoyer en temps réel au destinataire (s'il est en ligne)
                const receiverSocketId = connectedUsers.get(parseInt(receiverId));
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit('receive_private_message', completeMessage);
                }

                // 3. Renvoyer une confirmation à l'expéditeur pour mettre à jour son propre écran
                socket.emit('message_sent_success', completeMessage);

                // 4. Créer + pousser une notification pour le destinataire
                await notifyNewMessage(io, senderId, receiverId, 'voice');

            } catch (err) {
                console.error("Erreur Socket:", err);
                socket.emit('msg_error', { message: "Impossible d'envoyer le message." });
            }
        });

        // Gestion de la déconnexion
        socket.on('disconnect', () => {
            if (userId) {
                connectedUsers.delete(parseInt(userId));
                console.log(`Utilisateur ${userId} déconnecté du WebSocket.`);
            }
        });
    });
};
