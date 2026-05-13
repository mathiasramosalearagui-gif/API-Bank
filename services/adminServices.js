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
    const user = await User.findById(id);

    if (!user) {
        const error = new Error("User dont find.");
        error.statusCode = 404;
        throw error;
    }

    const allAccounts = await Account.find({ userId: id });

    let consultBalance = 0;
    for (let i = 0; i < allAccounts.length; i++) {
        consultBalance = consultBalance + allAccounts[i].balance
    }

    if (consultBalance >= 0) {
        const error = new Error("It is not possible to deactivate a user with a positive balance.");
        error.statusCode = 400;
        throw error;
    }

    user.active = false;
    await user.save();

    return {
        message: "User successfully inactive.",
        user
    }
}

const listAllAccountsActives = async () => {
    const allAccounts = await Account.find({ active: true })

    if (!allAccounts) {
        const error = new Error("No fond accounts actives.")
        error.statusCode = 404;
        throw error;
    }

    return allAccounts
}

const listAllAccountsInactives = async () => {
    const allAccounts = await Account.find({ active: false })

    if (!allAccounts) {
        const error = new Error("No fond accounts inactives.")
        error.statusCode = 404;
        throw error;
    }

    return allAccounts;
}

const blockedAccount = async (id) => {
    const account = await Account.findById(id)
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404
        throw error;
    }
    if (account.blocked === true) {
        const error = new Error("This account is blocked.")
        error.statusCode = 400
    }

    account.blocked = true;
    await account.save()

    return {
        message: "Account successfully blockeded.",
        account
    }
}

const desblockedAccount = async (id) => {
    const account = await Account.findById(id)
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404
        throw error;
    }
    if (account.blocked === false) {
        const error = new Error("This account not is blocked.")
        error.statusCode = 400
        throw error
    }

    account.blocked = false;
    await account.save()

    return {
        message: "Account successfully desblockeded.",
        account
    }
}

const cancelAccount = async (id) => {
    const account = await Account.findById(id);
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404;
        throw error;
    }
    if (account.balance !== 0) {
        const error = new Error("The balance must am zero.")
        error.statusCode = 400;
        throw error;
    }

    account.active = false;
    await account.save();
    return {
        message: "Account successfully deactivate.",
        account
    }
}

const chargeFee = async (data, id) => {
    const account = await Account.findById(id);
    if (!account) {
        const error = new Error("Account dont find.")
        error.statusCode = 404;
        throw error;
    }
    if (account.active === false) {
        const error = new Error("Account is inactive.")
        error.statusCode = 400;
        throw error;
    }
    if (account.blocked === true) {
        const error = new Error("Account is blocked.")
        error.statusCode = 400;
        throw error;
    }
    const { value, description } = data;

    if (value <= 0) {
        const error = new Error("The value must be greater than zero.")
        error.statusCode = 400;
        throw error;
    }
    const adquired = account.balance + account.limit;

    const oldBalance = account.balance;

    if (account.type === "corrente") {
        if (adquired < value) {
            const error = new Error("The balance and limit of the account are insufficient for this operation.")
            error.statusCode = 400;
            throw error;
        } else if (account.balance >= value) {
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
    if (transaction.type === "Deposit") {
        const value = transaction.value;
        const newBalance = transaction.balanceCurrent - value;
        const balancePrevious = transaction.balanceCurrent;

        if (newBalance < 0) {
            const error = new Error("The balance of the account is insufficient for this operation.")
            error.statusCode = 400;
            throw error;
        }

        transaction.status = "Canceled";
        await transaction.save();

        const newTransaction = await Transaction.create({
            accountId: transaction.accountId,
            targetAccount: transaction.accountId,
            value: value,
            description: "Refund of deposit transaction.",
            type: "Deposit (Refund)",
            balancePrevious: transaction.balanceCurrent,
            balanceCurrent: newBalance,
            status: "Completed"
        })

        return {
            message: "Refund successfully completed.",
            balancePrevious: balancePrevious,
            value: value,
            newBalance: newBalance,
            description: "Refund of deposit transaction.",
            transaction: newTransaction
        };
    } else if (transaction.type === "Withdraw") {
        const value = transaction.value;
        const newBalance = transaction.balanceCurrent + value;

        transaction.status = "Canceled";
        await transaction.save();

        const newTransaction = await Transaction.create({
            accountId: transaction.accountId,
            targetAccount: transaction.accountId,
            value: value,
            description: "Refund of withdraw transaction.",
            type: "Withdraw (Refund)",
            balancePrevious: transaction.balanceCurrent,
            balanceCurrent: newBalance,
            status: "Completed"
        })

        return {
            message: "Refund successfully completed.",
            balancePrevious: balancePrevious,
            value: value,
            newBalance: newBalance,
            description: "Refund of withdraw transaction.",
            transaction: newTransaction
        };
    } else if (transaction.type === "Fee") {
        const value = transaction.value;
        const newBalance = transaction.balanceCurrent + value;
        const balancePrevious = transaction.balanceCurrent;

        transaction.status = "Canceled";
        await transaction.save();

        const newTransaction = await Transaction.create({
            accountId: transaction.accountId,
            targetAccount: transaction.accountId,
            value: value,
            description: "Refund of fee transaction.",
            type: "Fee (Refund)",
            balancePrevious: transaction.balanceCurrent,
            balanceCurrent: newBalance,
            status: "Completed"
        })

        return {
            message: "Refund successfully completed.",
            balancePrevious: balancePrevious,
            value: value,
            newBalance: newBalance,
            description: "Refund of fee transaction.",
            transaction: newTransaction
        };
    }
}

const generalBankReport = async () => {
    const allUsers = await User.countDocuments();
    if (!allUsers) {
        const error = new Error("No users found.")
        error.statusCode = 404;
        throw error;
    }

    const allUsersActives = await User.countDocuments({ active: true });
    if (!allUsersActives) {
        const error = new Error("No active users found.")
        error.statusCode = 404;
        throw error;
    }

    const allUsersInactives = await User.countDocuments({ active: false });
    if (!allUsersInactives) {
        const error = new Error("No inactive users found.")
        error.statusCode = 404;
        throw error;
    }

    const allAccounts = await Account.countDocuments();
    if (!allAccounts) {
        const error = new Error("No accounts found.")
        error.statusCode = 404;
        throw error;
    }

    const allAccountsActives = await Account.countDocuments({ active: true });
    if (!allAccountsActives) {
        const error = new Error("No active accounts found.")
        error.statusCode = 404;
        throw error;
    }

    const allAccountsInactives = await Account.countDocuments({ active: false });
    if (!allAccountsInactives) {
        const error = new Error("No inactive accounts found.")
        error.statusCode = 404;
        throw error;
    }

    const allTransactions = await Transaction.countDocuments();
    if (!allTransactions) {
        const error = new Error("No transactions found.")
        error.statusCode = 404;
        throw error;
    }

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
    if (!totalDeposit) {
        const error = new Error("No deposit transactions found.")
        error.statusCode = 404;
        throw error;
    }
    let valueTotalDeposit = 0;
    for (let i = 0; i < totalDeposit.length; i++) {
        if (totalDeposit[i].value > 0) {
            valueTotalDeposit = valueTotalDeposit + totalDeposit[i].value;
        }
    }

    const totalWithdraw = await Transaction.find({ type: "Withdraw", status: "Completed" })
    if (!totalWithdraw) {
        const error = new Error("No withdraw transactions found.")
        error.statusCode = 404;
        throw error;
    }
    let valueTotalWithdraw = 0;
    for (let i = 0; i < totalWithdraw.length; i++) {
        if (totalWithdraw[i].value > 0) {
            valueTotalWithdraw = valueTotalWithdraw + totalWithdraw[i].value;
        }
    }

    const totalTransfers = await Transaction.find({ type: "Transfer", status: "Completed" });
    if (!totalTransfers) {
        const error = new Error("No transfer transactions found.")
        error.statusCode = 404;
        throw error;
    }
    let valueTotalTransfers = 0;
    for (let i = 0; i < totalTransfers.length; i++) {
        if (totalTransfers[i].value > 0) {
            valueTotalTransfers = valueTotalTransfers + totalTransfers[i].value;
        }
    }

    const totalFees = await Transaction.find({ type: "Fee", status: "Completed" })
    if (!totalFees) {
        const error = new Error("No fee transactions found.")
        error.statusCode = 404;
        throw error;
    }
    let valueTotalfees = 0;
    for (let i = 0; i < totalFees.length; i++) {
        if (totalFees[i].value > 0) {
            valueTotalfees = valueTotalfees + totalFees[i].value;
        }
    }

    const totalRefunds = await Transaction.find({
        $or: [
            {
                type: "Fee (Refund)"
            },
            {
                type: "Transfer (Refund)"
            },
            {
                type: "Deposit (Refund)"
            },
            {
                type: "Withdraw (Refund)"
            }
        ],
        status: "Completed"
    })
    if (!totalRefunds) {
        const error = new Error("No refund transactions found.")
        error.statusCode = 404;
        throw error;
    }
    let valueTotalRefunds = 0;
    for (let i = 0; i < totalRefunds.length; i++) {
        if (totalRefunds[i].value > 0) {
            valueTotalRefunds = valueTotalRefunds + totalRefunds[i].value;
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
    const allAccounts = await Account.find()
    if (!allAccounts) {
        const error = new Error("Accounts dont find.")
        error.statusCode = 404
        throw error;
    }

    let accountsNegativate
    for (let i = 0; i < allAccounts.length; i++) {
        if (allAccounts[i].balance < 0) {
            accountsNegativate[i] = allAccounts[i];
        }
    }

    if (!accountsNegativate) {
        const error = new Error("No accounts with negative balance found.")
        error.statusCode = 404
        throw error;
    }

    return accountsNegativate;
}

const listTopAccountsOfBank = async (limit) => {
    const accounts = await Account.find().sort({ balance: -1 });
    if (!accounts) {
        const error = new Error("Accounts dont find.")
        error.statusCode = 404
        throw error;
    }

    let topAccounts = [];
    for (let i = 0; i < limit; i++) {
        topAccounts[i] = accounts[i];
    }

    if (!topAccounts) {
        const error = new Error("No accounts found.")
        error.statusCode = 404
        throw error;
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