import Account from "../models/Account.js";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

const listAllUsersActives = async () => {
    const users = await User.find({ active: true })

    if (!users) {
        const error = new Error("No users fond.")
        error.statusCode = 404;
        throw error;
    }

    return users
}

const listAllUsersInactives = async () => {
    const users = await User.find({ active: false })

    if (!users) {
        const error = new Error("No users fond.")
        error.statusCode = 404;
        throw error;
    }

    return users
}

const activeUser = async (id) => {
    const user = await User.findById(id)
    if (!user) {
        const error = new Error("User dont find.")
        error.statusCode = 404
        throw error;
    }

    if (user.active === true) {
        const error = new Error("The user is already activated.")
        error.statusCode = 400;
        throw error;
    }

    user.active = true;
    await user.save();

    return {
        message: "User successfully activated.",
        user
    }
}

const inactiveUser = async (id) => {
    const user = await User.findById(id)
    if (!user) {
        const error = new Error("User dont find.")
        error.statusCode = 404
        throw error;
    }

    if (user.active === false) {
        const error = new Error("The user is already inactived.")
        error.statusCode = 400;
        throw error;
    }

    user.active = false;
    await user.save();

    return {
        message: "User successfully inactived.",
        user
    }
}

const listAllAccountsActives = async () => {
    const accounts = await Account.find({ active: true });
    if (!accounts) {
        const error = new Error("Accounts dont find.")
        error.statusCode = 404;
        throw error;
    }

    return accounts;
}

const listAllAccountsInactives = async () => {
    const accounts = await Account.find({ active: false });
    if (!accounts) {
        const error = new Error("Accounts dont find.")
        error.statusCode = 404;
        throw error;
    }

    return accounts;
}

const blockedAccount = async (id) => {
    const account = await Account.findById(id);
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404
        throw error;
    }

    if (account.blocked === true) {
        const error = new Error("This account is already blocked.")
        error.statusCode = 400;
        throw error;
    }

    account.blocked = true;
    await account.save();

    return {
        message: "Account successfully blocked.",
        account
    }
}

const desblockedAccount = async (id) => {
    const account = await Account.findById(id);
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404
        throw error;
    }

    if (account.blocked === false) {
        const error = new Error("This account is already desblocked.")
        error.statusCode = 400;
        throw error;
    }

    account.blocked = false;
    await account.save();

    return {
        message: "Account successfully desblocked.",
        account
    }
}

const cancelAccount = async (id) => {
    const account = await Account.findById(id);
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404
        throw error;
    }

    if (account.active === false) {
        const error = new Error("This account is already inactived.")
        error.statusCode = 400;
        throw error;
    }

    account.active = false;
    await account.save();

    return {
        message: "Account successfully inactived.",
        account
    }
}

const chargeFee = async (id, data) => {
    const { value, description } = data;
    const account = await Account.findById(id);
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404;
        throw error;
    }

    if (account.active === false) {
        const error = new Error("This account is not active.")
        error.statusCode = 400;
        throw error;
    }

    if (account.blocked === true) {
        const error = new Error("This account is blocked.")
        error.statusCode = 400;
        throw error;
    }

    if (!value || value <= 0) {
        const error = new Error("The value must be greater than zero.")
        error.statusCode = 400;
        throw error;
    }

    if (!description) {
        const error = new Error("Description is required.")
        error.statusCode = 400;
        throw error;
    }

    const oldBalance = account.balance;

    if (account.type === "corrente") {
        const total = account.balance + account.limit;
        if (total < value) {
            const error = new Error("The total of the account is insufficient for this operation.")
            error.statusCode = 400;
            throw error;
        }

        if (account.balance >= value) {
            account.balance = account.balance - value;
            await account.save();
        } else {
            const rest = value - account.balance;
            account.balance = 0;
            account.limit = account.limit - rest;
            await account.save();
        }
    } else if (account.type === "poupanca") {
        if (account.balance < value) {
            const error = new Error("The balance of the account is insufficient for this operation.")
            error.statusCode = 400;
            throw error;
        } else {
            account.balance = account.balance - value;
            await account.save();
        }
    }

    const transaction = await Transaction.create({
        accountId: account._id,
        targetAccount: account._id,
        value: value,
        description: description,
        type: "Fee",
        balancePrevious: oldBalance,
        balanceCurrent: account.balance,
        status: "Completed"
    })

    return {
        message: "Fee successfully charged.",
        balance: oldBalance,
        value: value,
        newBalance: account.balance,
        description: description,
        account,
        transaction
    }
}

const refundTransaction = async (id) => {
    const transaction = await Transaction.findById(id);
    if (!transaction) {
        const error = new Error("Transaction dont find.")
        error.statusCode = 404;
        throw error;
    }
    if (transaction.status === "Canceled") {
        const error = new Error("This transaction is already canceled.")
        error.statusCode = 400;
        throw error;
    }
    if (transaction.type !== "Deposit" && transaction.type !== "Fee" && transaction.type !== "Withdraw") {
        const error = new Error("This transaction type cannot be refunded.")
        error.statusCode = 400;
        throw error;
    }

    const account = await Account.findById(transaction.accountId);
    if (!account) {
        const error = new Error("Account of the transaction was not found.")
        error.statusCode = 404;
        throw error;
    }

    if (transaction.type === "Deposit") {
        if (account.balance < transaction.value) {
            const error = new Error("The account does not have enough balance to refund this deposit.")
            error.statusCode = 400;
            throw error;
        }

        account.balance = account.balance - transaction.value;
        await account.save();

        transaction.status = "Canceled";
        await transaction.save();

        const newBalance = account.balance;
        const newTransaction = await Transaction.create({
            accountId: transaction.accountId,
            targetAccount: transaction.targetAccount,
            value: transaction.value,
            description: "Refund of deposit transaction.",
            type: "Deposit (Refund)",
            balancePrevious: account.balance + transaction.value,
            balanceCurrent: newBalance,
            status: "Completed"
        });

        return {
            message: "Refund successfully completed.",
            balancePrevious: account.balance + transaction.value,
            value: transaction.value,
            newBalance: newBalance,
            description: "Refund of deposit transaction.",
            transaction: newTransaction
        };
    } else if (transaction.type === "Withdraw") {
        account.balance = account.balance + transaction.value;
        await account.save();

        transaction.status = "Canceled";
        await transaction.save();

        const newBalance = account.balance;
        const newTransaction = await Transaction.create({
            accountId: transaction.accountId,
            targetAccount: transaction.targetAccount,
            value: transaction.value,
            description: "Refund of withdraw transaction.",
            type: "Withdraw (Refund)",
            balancePrevious: account.balance - transaction.value,
            balanceCurrent: newBalance,
            status: "Completed"
        });

        return {
            message: "Refund successfully completed.",
            balancePrevious: account.balance - transaction.value,
            value: transaction.value,
            newBalance: newBalance,
            description: "Refund of withdraw transaction.",
            transaction: newTransaction
        };
    } else if (transaction.type === "Fee") {
        account.balance = account.balance + transaction.value;
        await account.save();

        transaction.status = "Canceled";
        await transaction.save();

        const newBalance = account.balance;
        const newTransaction = await Transaction.create({
            accountId: transaction.accountId,
            targetAccount: transaction.targetAccount,
            value: transaction.value,
            description: "Refund of fee transaction.",
            type: "Fee (Refund)",
            balancePrevious: account.balance - transaction.value,
            balanceCurrent: newBalance,
            status: "Completed"
        });

        return {
            message: "Refund successfully completed.",
            balancePrevious: account.balance - transaction.value,
            value: transaction.value,
            newBalance: newBalance,
            description: "Refund of fee transaction.",
            transaction: newTransaction
        };
    }
}

const generalBankReport = async () => {
    const allUsers = await User.countDocuments();
    const allUsersActives = await User.countDocuments({ active: true });
    const allUsersInactives = await User.countDocuments({ active: false });

    const allAccounts = await Account.countDocuments();
    const allAccountsActives = await Account.countDocuments({ active: true });
    const allAccountsInactives = await Account.countDocuments({ active: false });

    const allTransactions = await Transaction.countDocuments();

    const balanceOfBank = await Account.find();
    let balance = 0;
    for (let i = 0; i < balanceOfBank.length; i++) {
        if (balanceOfBank[i].balance > 0) {
            balance = balance + balanceOfBank[i].balance
        }
    }

    return {
        Users: allUsers,
        ActiveUsers: allUsersActives,
        InactiveUsers: allUsersInactives,
        Accounts: allAccounts,
        ActiveAccounts: allAccountsActives,
        InactiveAccounts: allAccountsInactives,
        Transactions: allTransactions,
        BalanceOfBank: balance
    }
}

const financeBankReport = async () => {
    const totalDeposit = await Transaction.find({ type: "Deposit", status: "Completed" })
    let valueTotalDeposit = 0;
    if (totalDeposit) {
        for (let i = 0; i < totalDeposit.length; i++) {
            if (totalDeposit[i].value > 0) {
                valueTotalDeposit = valueTotalDeposit + totalDeposit[i].value;
            }
        }
    }

    const totalWithdraw = await Transaction.find({ type: "Withdraw", status: "Completed" })
    let valueTotalWithdraw = 0;
    if (totalWithdraw) {
        for (let i = 0; i < totalWithdraw.length; i++) {
            if (totalWithdraw[i].value > 0) {
                valueTotalWithdraw = valueTotalWithdraw + totalWithdraw[i].value;
            }
        }
    }

    const totalTransfers = await Transaction.find({ type: "Transfer", status: "Completed" });
    let valueTotalTransfers = 0;
    if (totalTransfers) {
        for (let i = 0; i < totalTransfers.length; i++) {
            if (totalTransfers[i].value > 0) {
                valueTotalTransfers = valueTotalTransfers + totalTransfers[i].value;
            }
        }
    }

    const totalFees = await Transaction.find({ type: "Fee", status: "Completed" })
    let valueTotalfees = 0;
    if (totalFees) {
        for (let i = 0; i < totalFees.length; i++) {
            if (totalFees[i].value > 0) {
                valueTotalfees = valueTotalfees + totalFees[i].value;
            }
        }
    }

    const totalRefunds = await Transaction.find({
        $or: [
            { type: "Fee (Refund)" },
            { type: "Transfer (Refund)" },
            { type: "Deposit (Refund)" },
            { type: "Withdraw (Refund)" }
        ],
        status: "Completed"
    })
    let valueTotalRefunds = 0;
    if (totalRefunds) {
        for (let i = 0; i < totalRefunds.length; i++) {
            if (totalRefunds[i].value > 0) {
                valueTotalRefunds = valueTotalRefunds + totalRefunds[i].value;
            }
        }
    }

    return {
        TotalDeposit: valueTotalDeposit,
        TotalWithdraw: valueTotalWithdraw,
        TotalTransfers: valueTotalTransfers,
        TotalFees: valueTotalfees,
        TotalRefunds: valueTotalRefunds
    };
}

const listAccountsWithNegativeBalance = async () => {
    const accountsNegativate = await Account.find({ balance: { $lt: 0 } });
    return accountsNegativate || [];
}

const listTopAccountsOfBank = async (limit) => {
    const accounts = await Account.find().sort({ balance: -1 });
    if (!accounts) {
        const error = new Error("Accounts dont find.")
        error.statusCode = 404
        throw error;
    }

    let topAccounts = [];
    const max = Math.min(Number(limit) || 5, accounts.length);
    for (let i = 0; i < max; i++) {
        topAccounts.push(accounts[i]);
    }

    return topAccounts;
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
    listTopAccountsOfBank
}
