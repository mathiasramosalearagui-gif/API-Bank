import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";

const createAccount = async (data, userId) => {
    const lastAccount = await Account.findOne().sort({ numberAccount: -1 })

    const numberAccount = lastAccount ? lastAccount.numberAccount + 1 : 1;

    const { type, limit } = data

    const agency = "00001"

    if (!userId) {
        const error = new Error("User dont find.");
        error.statusCode = 404;
        throw error
    }

    if (!type || !limit) {
        const error = new Error("Type or Limit are must.")
        error.statusCode = 400;
        throw error;

    }

    if (userId.acctive === false) {
        const error = new Error("The user need am active.");
        error.statusCode = 400;
        throw error;
    }

    if (type !== "corrente" && type !== "poupanca") {
        const error = new Error("The type needs am 'poupanca' or 'corrente'.");
        error.statusCode = 400;
        throw error;
    }

    if (type === "poupanca") {
        limit = 0;
    }

    if (userId.years < 18 && type === "corrente") {
        const error = new Error("The user needs am legal age for have current account.")
        error.statusCode = 400;
        throw error;
    }

    const blocked = false

    const balance = 0;

    return Account.create({ userId, numberAccount, limit, agency, type, balance, blocked })
}

const listAllAccounts = async () => {
    const accounts = await Account.find()

    if (!accounts) {
        const error = new Error("Accounts dont find.");
        error.statusCode = 404;
        throw error;
    }

    return accounts;
}

const findAccountForID = async (id) => {
    const account = await Account.findById(id)

    if (!account) {
        const error = new Error("Account dont find.");
        error.statusCode = 404;
        throw error
    }

    return account
}

const findAccountForNumber = async (numberAccount) => {
    const account = await Account.findOne({ numberAccount: numberAccount })

    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404;
        throw error;
    }

    return account
}

const consultBalance = async (id) => {
    const account = await Account.findById(id)

    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404;
        throw error;
    }

    const { balance, limit } = account;

    const totalAvailable = balance + limit;

    const information = { totalAvailable, balance, limit }

    return information
}

const depositIntoAccount = async (data, userId) => {
    const account = await Account.findOne({ userId: userId })

    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404
        throw error
    }

    if (account.active === false) {
        const error = new Error("This account not is active.")
        error.statusCode = 400
        throw error
    }

    if (account.blocked === true) {
        const error = new Error("This account is blocked.")
        error.statusCode = 400
        throw error
    }

    const { value, description } = data;

    if (value <= 0) {
        const error = new Error("The value must be greater than zero.")
        error.statusCode = 400
        throw error
    }

    const accountId = userId;
    const targetAccount = userId;
    const type = "Deposit";
    const balancePrevious = account.balance;
    const balanceCurrent = account.balance + value;
    const status = "Completed";
    account.balance = balanceCurrent;

    await account.save();
    return Transaction.create({ accountId, targetAccount, type, value, balancePrevious, balanceCurrent, description, status })
}

const withdrawMoneyFromTheAccount = async (data, id) => {
    const account = await Account.findById(id)

    if (!account) {
        const error = new Error("Account dont find.");
        error.statusCode = 404;
        throw error;
    }

    if (account.active === false) {
        const error = new Error("The account dont is active.")
        error.statusCode = 400;
        throw error;
    }

    if (account.blocked === true) {
        const error = new Error("The account is blocked.")
        error.statusCode = 400;
        throw error;
    }

    const { value, description } = data;
    if (!value || value <= 0) {
        const error = new Error("The value must do highted than zero");
        error.statusCode = 400
        throw error;
    }

    let newBalance = 0;

    if (account.type === "corrente") {
        const adquired = account.balance + account.limit;
        if (value > adquired) {
            const error = new Error("The value is highted than total value of account.")
            error.statusCode = 400
            throw error;
        }

        if (value <= account.balance) {
            newBalance = account.balance - value
        } else if (value > account.balance) {
            newBalance = adquired - value
        }
    } else if (account.type === "poupanca") {
        if (value > account.balance) {
            const error = new Error("The value is highted than total value of account.")
            error.statusCode = 400
            throw error;
        }

        newBalance = account.balance - value
    }

    const accountId = id;
    const targetAccount = id;
    const type = "Withdraw";
    const balancePrevious = account.balance
    const balanceCurrent = newBalance;
    const status = "Completed";

    account.balance = balanceCurrent;
    account.save();
    return Transaction.create({ accountId, targetAccount, type, value, balancePrevious, balanceCurrent, description, status });
}

const transferMoney = async (data, userId) => {
    const { recipientAccountID, value, description } = data;
    const idAccountSource = await Account.findOne({ userId: userId });

    const fromAccount = await Account.findById(idAccountSource);
    if (!fromAccount) {
        const error = new Error("Account source dont find.")
        error.statusCode = 404;
        throw error;
    }
    if (fromAccount.active === false) {
        const error = new Error("The account source dont is active.")
        error.statusCode = 400
        throw error;
    }
    if (fromAccount.blocked === true) {
        const error = new Error("The account source is blocked.")
        error.statusCode = 400
        throw error;
    }

    const toAccount = await Account.findById(recipientAccountID);
    if (!toAccount) {
        const error = new Error("Account recipient dont find.")
        error.statusCode = 404;
        throw error;
    }
    if (toAccount.active === false) {
        const error = new Error("The account recipient dont is.")
        error.statusCode = 400;
        throw error;
    }
    if (toAccount.blocked === true) {
        const error = new Error("The account recipient is blocked.")
        error.statusCode = 400
        throw error;
    }

    if (!value || value <= 0) {
        const error = new Error("The value must do highted than zero.")
        error.statusCode = 400
        throw error;
    }

    if (toAccount === fromAccount) {
        const error = new Error("The recipient account must be different from the source account.")
        error.statusCode = 400
        throw error;
    }

    if (fromAccount.type === "poupanca") {
        if (value > fromAccount.balance) {
            const error = new Error("The balance is insufficient.")
            error.statusCode = 400
            throw error;
        }
    }
    if (fromAccount.type === "correte") {
        const adquired = fromAccount.balance + fromAccount.limit;

        if (value > adquired) {
            const error = new Error("The balance is insufficient.")
            error.statusCode = 400
            throw error;
        }
    }

    if (fromAccount.type === "poupanca") {
        const accountId = fromAccount;
        const targetAccount = toAccount;
        const type = "Transfer";
        const balancePrevious = fromAccount.balance;
        const balanceCurrent = fromAccount.balance - value;

        const secondBalancePrevious = toAccount.balance;

        fromAccount.balance = fromAccount.balance - value;
        toAccount.balance = toAccount.balance + value;

        fromAccount.save();
        toAccount.save();

        const status = "Completed";

        const firstTransaction = await Transaction.create({ accountId, targetAccount, type, value, balancePrevious, balanceCurrent, description, status });
        const secondTransaction = await Transaction.create({ accountId, targetAccount, type, value, balancePrevious: secondBalancePrevious, balanceCurrent: toAccount.balance, description, status });

        return {
            firstTransaction,
            secondTransaction
        }
    }
    if (fromAccount.type === "corrente") {
        if (value <= fromAccount.balance) {
            const accountId = fromAccount;
            const targetAccount = toAccount;
            const type = "Transfer";
            const balancePrevious = fromAccount.balance;
            const balanceCurrent = fromAccount.balance - value;

            const secondBalancePrevious = toAccount.balance;

            fromAccount.balance = fromAccount.balance - value;
            toAccount.balance = toAccount.balance + value;

            fromAccount.save();
            toAccount.save();

            const status = "Completed";

            const firstTransaction = await Transaction.create({ accountId, targetAccount, type, value, balancePrevious, balanceCurrent, description, status });
            const secondTransaction = await Transaction.create({ accountId, targetAccount, type, value, balancePrevious: secondBalancePrevious, balanceCurrent: toAccount.balance, description, status });

            return {
                firstTransaction,
                secondTransaction
            }
        } else {
            const adquired = fromAccount.balance + fromAccount.limit;

            const accountId = fromAccount;
            const targetAccount = toAccount;
            const type = "Transfer";
            const balancePrevious = fromAccount.balance;
            const balanceCurrent = adquired - value;

            const secondBalancePrevious = toAccount.balance;

            fromAccount.balance = fromAccount.balance - value;
            toAccount.balance = toAccount.balance + value;

            fromAccount.save();
            toAccount.save();

            const status = "Completed";

            const firstTransaction = await Transaction.create({ accountId, targetAccount, type, value, balancePrevious, balanceCurrent, description, status });
            const secondTransaction = await Transaction.create({ accountId, targetAccount, type, value, balancePrevious: secondBalancePrevious, balanceCurrent: toAccount.balance, description, status });


            return {
                message: "The limit has been applied.",
                firstTransaction,
                secondTransaction
            }
        }
    }
}

const seeExtract = async (id) => {
    const account = await Account.findById(id);
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404;
        throw error;
    }

    const sent = await Transaction.find({ accountId: id });
    const received = await Transaction.find({ targetAccount: id })

    return {
        message: "Sents:",
        sent,
        message: "Receiveds",
        received
    }
}

const simulateWithdraw = async (data, id) => {
    const account = await Account.findById(id);
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404;
        throw error;
    }

    const { value } = data;

    if (!value || value <= 0) {
        const error = new Error("The value must do highted than zero.")
        error.statusCode = 400;
        throw error;
    };

    let verificBalance = "Its OK.";

    if (value > account.balance) {
        verificBalance = "Limit used."
    }
    if (value > (account.balance + account.limit)) {
        const error = new Error("The witdraw is impossible.")
        error.statusCode = 400
        throw error;
    }

    const newValue = account.balance - value

    return {
        BalanceCurrent: account.balance,
        value,
        NewBalance: newValue,
        verificBalance
    }
}

const simulateTransfer = async (data, userId) => {
    const { recipientAccountID, value } = data;

    const idAccountSource = await Account.findOne({ userId: userId });

    const fromAccount = await Account.findById(idAccountSource)

    if (!fromAccount) {
        const error = new Error("Account source dont find.")
        error.statusCode = 404;
        throw error;
    }

    const toAccount = await Account.findById(recipientAccountID)
    if (!toAccount) {
        const error = new Error("Account recipient dont find.")
        error.statusCode = 404
        throw error;
    }

    if (fromAccount === toAccount) {
        const error = new Error("The recipient account must be different from the source account.")
        error.statusCode = 400
        throw error;
    }

    if (!value || value <= 0) {
        const error = new Error("The value must do highted than zero.")
        error.statusCode = 400;
        throw error;
    };

    let verificBalance = "Its OK.";

    const adquired = fromAccount.balance + fromAccount.limit
    let newBalance = fromAccount.balance - value;

    if (value > fromAccount.balance) {
        verificBalance = "Limit used."
        newBalance = adquired - value;
    }
    if (value > adquired) {
        const error = new Error("The transfer is impossible.")
        error.statusCode = 400
        throw error;
    }
    const accountId = fromAccount;
    const targetAccount = toAccount;
    const type = "Simulate of Transfer";
    const balancePrevious = fromAccount.balance;
    const balanceCurrent = newBalance;

    return {
        verificBalance,
        accountId,
        targetAccount,
        type,
        value,
        balancePrevious,
        balanceCurrent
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