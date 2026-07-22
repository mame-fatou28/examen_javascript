const Notification = require('../models/notificationModel');

exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.findRecentForUser(req.session.userId);
        return res.status(200).json({ success: true, notifications });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors du chargement des notifications." });
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const total = await Notification.countUnread(req.session.userId);
        return res.status(200).json({ success: true, total });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur lors du comptage des notifications." });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        await Notification.markAsRead(id, req.session.userId);
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur." });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        await Notification.markAllAsRead(req.session.userId);
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Erreur." });
    }
};
