import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authMiddleware = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;
        if (!authorization) {
            return res.status(401).json({ message: "Token is required." });
        }

        const parts = authorization.split(" ");

        if (parts.length !== 2) {
            return res.status(401).json({ message: "Token is required." })
        }

        const [scheme, token] = parts;

        if(scheme !== "Bearer") {
            return res.status(401).json({ message: "Token is not correct." })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded._id);

        if (!user) {
            return res.status(401).json({ message: "User not found." });
        }

        if (!user.active) {
            return res.status(401).json({ message: "User is not active." });
        }

        req.user = user;

        next();
    } catch (error) {
        next(error);
    }
}

export default authMiddleware;