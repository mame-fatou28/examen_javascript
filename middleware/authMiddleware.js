module.exports = (req, res, next) => {
    if (req.session && req.session.userId) {
        next(); // L'utilisateur est connecté, on continue
    } else {
        res.status(401).json({ success: false, message: "Accès refusé. Veuillez vous connecter." });
    }
};