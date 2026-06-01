import adminServices from "../services/adminServices.js";

const listAllUsersActives = async (req, res, next) => {
    try {
        const users = await adminServices.listAllUsersActives();
        res.json(users)
    } catch (error) {
        next(error)
    }
}

const listAllUsersInactives = async (req, res, next) => {
    try {
        const users = await adminServices.listAllUsersInactives();
        res.json(users)
    } catch (error) {
        next(error)
    }
}

const activeUser = async (req, res, next) => {
    try {
        const user = await adminServices.activeUser(req.params.id)
        res.json(user)
    } catch (error) {
        next(error)
    }
}

const inactiveUser = async (req, res, next) => {
    try {
        const user = await adminServices.inactiveUser(req.params.id)
        res.json(user)
    } catch (error) {
        next(error)
    }
}

const listAllAccountsActives = async (req, res, next) => {
    try {
        const accounts = await adminServices.listAllAccountsActives()
        res.json(accounts)
    } catch (error) {
        next(error)
    }
}

const listAllAccountsInactives = async (req, res, next) => {
    try {
        const account = await adminServices.listAllAccountsInactives()
        res.json(account)
    } catch (error) {
        next(error)
    }
}

const blockedAccount = async (req, res, next) => {
    try {
        const account = await adminServices.blockedAccount(req.params.id)
        res.json(account)
    } catch (error) {
        next(error)
    }
}

const desblockedAccount = async (req, res, next) => {
    try {
        const account = await adminServices.desblockedAccount(req.params.id)
        res.json(account)
    } catch (error) {
        next(error)
    }
}

const cancelAccount = async (req, res, next) => {
    try {
        const account = await adminServices.cancelAccount(req.params.id)
        res.json(account)
    } catch (error) {
        next(error)
    }
}

const chargeFee = async (req, res, next) => {
    try {
        const information = await adminServices.chargeFee(
            req.body,
            req.params.id
        )
        res.json(information)
    } catch (error) {
        next(error)
    }
}

const refundTransaction = async (req, res, next) => {
    try {
        const transaction = await adminServices.refundTransaction(req.params.id)
        res.json(transaction)
    } catch (error) {
        next(error)
    }
}

const generalBankReport = async (req, res, next) => {
    try {
        const information = await adminServices.generalBankReport()
        res.json(information)
    } catch (error) {
        next(error)
    }
}

const financeBankReport = async (req, res, next) => {
    try {
        const report = await adminServices.financeBankReport()
        res.json(report)
    } catch (error) {
        next(error)
    }
}

const listAccountsWithNegativeBalance = async (req, res, next) => {
    try {
        const accounts = await adminServices.listAccountsWithNegativeBalance()
        res.json(accounts)
    } catch (error) {
        next(error)
    }
}

const topAccountsOfBank = async (req, res, next) => {
    try {
        const accounts = await adminServices.listTopAccountsOfBank(req.params.limit)
        res.json(accounts)
    } catch (error) {
        next(error)
    }
}


export default {
    listAllUsersActives,
    listAllUsersInactives,
    activeUser,
    inactiveUser,
    listAllAccountsActives,
    listAllAccountsInactives,
    blockedAccount,
    desblockedAccount,
    cancelAccount,
    chargeFee,
    refundTransaction,
    generalBankReport,
    financeBankReport,
    listAccountsWithNegativeBalance,
    topAccountsOfBank
}