import transactionsServices from "../services/transactionsServices.js";

const listAllTransactions = async (req, res, next) => {
    try {
        const transaction = await transactionsServices.listAllTransactions();
        res.json(transaction)
    } catch (error) {
        next(error)
    }
}

const findTransactionByID = async (req, res, next) => {
    try {
        const transaction = await transactionsServices.findTransactionByID(req.params.id);
        res.json(transaction)
    } catch (error) {
        next(error)
    }
}

const findTransactionByType = async (req, res, next) => {
    try {
        const transactions = await transactionsServices.findTransactionByType(req.params.type)
        res.json(transactions)
    } catch (error) {
        next(error)
    }
}

const findTransactionsByValueRange = async (req, res, next) => {
    try {
        const transactions = await transactionsServices.findTransactionsByValueRange(
            req.params.min,
            req.params.max
        )
        res.json(transactions)
    } catch (error) {
        next(error)
    }
}

const findTransactionByYear = async (req, res, next) => {
    try {
        const transactions = await transactionsServices.findTransactionByYear(req.params.year)
        res.json(transactions)
    } catch (error) {
        next(error)
    }
}

export default {
    listAllTransactions,
    findTransactionByID,
    findTransactionByType,
    findTransactionsByValueRange,
    findTransactionByYear
};