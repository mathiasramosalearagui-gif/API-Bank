import userService from "../services/userServices.js";

const createUser = async (req, res, next) => {
    try {
        const user = await userService.createUser(req.body);
        res.status(201).json(user);
        res.message.json("User created successfully.")
        console.log("User created successfully")
    } catch (error) {
        next(error);
    }
};

const listAllUsers = async (req, res, next) => {
    try {
        const users = await userService.listAllUsers();
        res.json(users);
    } catch (error) {
        next(error);
    }
}

const findUserForID = async (req, res, next) => {
    try {
        const user = await userService.findUserForID(req.params.id);
        res.json(user);
    } catch (error) {
        next(error)
    }
}

const updateUser = async (req, res, next) => {
    try {
        const user = await userService.updateUser(
            req.user._id,
            req.body
        )
        res.json(user)
    } catch (error) {
        next(error)
    }
}

const deleteUser = async (req, res, next) => {
    try {
        const user = await userService.deleteUser(req.user._id)
        res.json(user)
    } catch (error) {
        next(error)
    }
}

const findUserForCPF = async (req, res, next) => {
    try {
        const user = await userService.findUserForCPF(req.params.cpf)
        res.json(user)
    } catch (error) {
        next(error)
    }
}

const findUserForEmail = async (req, res, next) => {
    try {
        const user = await userService.findUserForEmail(req.params.email)
        res.json(user)
    } catch (error) {
        next(error)
    }
}

const getAccountsOfUser = async (req, res, next) => {
    try {
        const accontsUser = await userService.getAccountsOfUser(req.user._id)
        res.json(accontsUser)
    } catch (error) {
        next(error)
    }
}

const getMe = async (req, res, next) => {
    try {
        res.status(200).json({
            message: "User logged in successfully.",
            data: req.user
        })
    } catch (error) {
        next(error);
    }
}

export default {
    createUser,
    listAllUsers,
    findUserForID,
    updateUser,
    deleteUser,
    findUserForCPF,
    findUserForEmail,
    getAccountsOfUser,
    getMe
}