import Transaction from "../models/Transaction.js";

const listAllTransactions = async () => {
    const transactions = await Transaction.find().sort({ createdAt: -1 });

    if (!transactions) {
        const error = new Error("No transactions were found.");
        error.statusCode = 404;
        throw error;
    }

    return transactions;
}

const findTransactionByID = async (id) => {
    // Busca todas as transações enviadas ou recebidas vinculadas ao usuário
    const transactions = await Transaction.find({
        $or: [{ accountId: id }, { targetAccount: id }]
    }).sort({ createdAt: -1 });

    return transactions;
}

const findTransactionByType = async (type) => {
    if (type !== "Withdraw" && type !== "Deposit" && type !== "Transfer") {
        const error = new Error("The type not is fond.")
        error.statusCode = 400;
        throw error;
    }

    const transaction = await Transaction.find({ type: type });
    if (!transaction) {
        const error = new Error("No transactions of the type mentioned were found.")
        error.statusCode = 404;
        throw error;
    }

    return transaction;
}

const findTransactionsByValueRange = async (min, max) => {
    const transactions = await Transaction.find({
        value: {
            $lte: max,
            $gte: min
        }
    })
    if (!transactions) {
        const error = new Error("No transactions were found in this value range.")
        error.statusCode = 404;
        throw error;
    }

    return transactions;
}

const findTransactionByYear = async (year) => {
    const startYear = new Date(`${year}-01-01T00:00:00.000Z`)
    const endYear = new Date(`${Number(year) + 1}-01-01T00:00:00.000Z`)

    const transactions = await Transaction.find({
        createdAt:
        {
            $gte: startYear,
            $lt: endYear
        }
    });

    if (!transactions) {
        const error = new Error("No transactions fond.")
        error.statusCode = 404
        throw error;
    }

    return transactions;
}

export default {
    listAllTransactions,
    findTransactionByID,
    findTransactionByType,
    findTransactionsByValueRange,
    findTransactionByYear
};
