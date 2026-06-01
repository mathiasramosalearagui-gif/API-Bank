const adminMiddleware = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            error: "Forbidden. Only admins."
        });
    }

    next();
}

export default adminMiddleware;