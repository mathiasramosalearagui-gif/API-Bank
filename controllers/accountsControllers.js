import accountServices from "../services/accountServices.js";

const createAccount = async (req, res, next) => {
    try {
        const account = await accountServices.createAccount(req.body, req.user._id);
        res.status(201).json(account)
        console.log("Account created successfully.")
    } catch (error) {
        next(error);
    }
}

const listAllAccounts = async (req, res, next) => {
    try {
        const account = await accountServices.listAllAccounts()
        res.json(account)
    } catch (error) {
        next(error)
    }
}

const findAccountForID = async (req, res, next) => {
    try {
        const account = await accountServices.findAccountForID(req.params.id)
        res.json(account)
    } catch (error) {
        next(error)
    }
}

const findAccountForNumber = async (req, res, next) => {
    try {
        const account = await accountServices.findAccountForNumber(req.params.numberAccount)
        res.json(account)
    } catch (error) {
        next(error)
    }
}

const consultBalance = async (req, res, next) => {
    try {
        const account = await accountServices.consultBalance(req.user._id)
        res.json(account)
    } catch (error) {
        next(error)
    }
}

const depositIntoAccount = async (req, res, next) => {
    try {
        const account = await accountServices.depositIntoAccount(req.body, req.user._id);
        res.status(201).json(account)
    } catch (error) {
        next(error)
    }
}

const withdrawMoneyFromTheAccount = async (req, res, next) => {
    try {
        const transaction = await accountServices.withdrawMoneyFromTheAccount(req.body, req.user._id)
        res.status(201).json(transaction)
    } catch (error) {
        next(error)
    }
}

const transferMoney = async (req, res, next) => {
    try {
        const information = await accountServices.transferMoney(req.body, req.user._id);
        res.json(information)
    } catch (error) {
        next(error)
    }
}

const seeExtract = async (req, res, next) => {
    try {
        const information = await accountServices.seeExtract(req.user._id)
        res.json(information)
    } catch (error) {
        next(error)
    }
}

const simulateWithdraw = async (req, res, next) => {
    try {
        const information = await accountServices.simulateWithdraw(req.body, req.user._id)
        res.json(information)
    } catch (error) {
        next(error)
    }
}

const simulateTransfer = async (req, res, next) => {
    try {
        const information = await accountServices.simulateTransfer(req.body, req.user._id)
        res.json(information)
    } catch (error) {
        next(error)
    }
}

export default {
    createAccount,
    listAllAccounts,
    findAccountForID,
    findAccountForNumber,
    consultBalance,
    depositIntoAccount,
    withdrawMoneyFromTheAccount,
    transferMoney,
    seeExtract,
    simulateWithdraw,
    simulateTransfer
}