import User from "../models/User.js";
import Account from "../models/Account.js";

//const createUser = async (data) => {
//    const { name, email, cpf, telephone, years } = data;
//
//    if (!name || !email || !cpf || !telephone || !years) {
//        const error = new Error("Name, email, cpf, telephone, years or active are required.")
//        error.statusCode = 400;
//        throw error;
//    };
//
//    const emailExists = await User.findOne({ email });
//    if (emailExists) {
//        const error = new Error("A user with this email address already exists.");
//        error.statusCode = 400;
//        throw error;
//    };
//
//    const cpfExists = await User.findOne({ cpf });
//    if (cpfExists) {
//        const error = new Error("A user with this cpf already exists.");
//        error.statusCode = 400;
//        throw error;
//    };
//
//    return User.create({ name, email, cpf, telephone, years, limit, active, bloq })
//};

const listAllUsers = async () => {
    return User.find()
}

const findUserForID = async (id) => {
    const user = await User.findById(id)

    if (!user) {
        const error = new Error("User dont find.")
        error.statusCode = 404;
        throw error;
    }
    return user;
};

const updateUser = async (id, data) => {
    const user = await User.findById(id, data)

    if (!user) {
        const error = new Error("User dont find.");
        error.statusCode = 404;
        throw error;
    }

    const { name, email, cpf, telephone, years } = data;

    if (!name || !email || !cpf || !telephone || !years) {
        const error = new Error("Name, email, cpf, telephone, years or active are required.");
        error.statusCode = 400;
        throw error;
    }

    const emailExists = await User.findOne(
        {
            email,
            _id: { $ne: id }
        }
    )
    if (emailExists) {
        const error = new Error("A user with this email address already exists.");
        error.statusCode = 400;
        throw error;
    }

    const cpfExists = await User.findOne(
        {
            cpf,
            _id: { $ne: id }
        }
    )
    if (cpfExists) {
        const error = new Error("A user with this cpf already exists.");
        error.statusCode = 400;
        throw error;
    }

    const updatedUser = await User.findByIdAndUpdate(id, data)

    return updatedUser;
}

const deleteUser = async (id) => {
    const user = await User.findById(id)

    if (!user) {
        const error = new Error("User dont find.");
        error.statusCode = 404;
        throw error;
    }

    const accontsUser = await Account.countDocuments({
        userId: id,
        active: true
    })

    if (accontsUser > 0) {
        const error = new Error("Its is ot possible to delete users with active accounts.");
        error.statusCode = 404;
        throw error;
    }

    const deleteUser = await User.findByIdAndDelete(id)
}

const findUserForCPF = async (cpf) => {
    const user = await User.findOne({ cpf })
    if (!user) {
        const error = new Error("User dont find.")
        error.statusCode = 404;
        throw error;
    }

    return user;
}

const findUserForEmail = async (email) => {
    const user = await User.findOne({ email })
    if (!user) {
        const error = new Error("User dont find.");
        error.statusCode = 404;
        throw error;
    }

    return user;
}

const getAccountsOfUser = async (userId) => {
    const user = await User.findById(userId)
    if (!user) {
        const error = new Error("User dont find.")
        error.statusCode = 404
        throw error;
    }

    const accountsUser = await Account.find({ userId: userId })
    if (!accountsUser) {
        const error = new Error("No user account were found.")
        error.statusCode = 404;
        throw error;
    }

    return accountsUser;
}

export default {
    listAllUsers,
    findUserForID,
    updateUser,
    deleteUser,
    findUserForCPF,
    findUserForEmail,
    getAccountsOfUser
}