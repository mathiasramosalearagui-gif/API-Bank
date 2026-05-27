import authService from "../services/authService.js";

const register = async (req, res, next) => {
    try {
        const user = await authService.register(req.body);
        res.status(201).json({
            message: "User created successfully.",
            data: user
        });
    } catch (error) {
        next(error)
    }
}

const login = async (req, res, next) => {
    try {
        const information = await authService.login(req.body)
        res.status(200).json({
            message: "User logged in successfully.",
            data: information
        })
    } catch (error) {
        next(error)
    }
}

export default {
    register,
    login
};