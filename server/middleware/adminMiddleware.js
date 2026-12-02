// Must run after `protect`, which sets req.user from the database
const requireAdmin = (req, res, next) => {
    if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
    }

    next();
};

export default requireAdmin;