import mongoose from "mongoose";
const TransactionSchema = new mongoose.Schema(
    {
        accountId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: true
        },
        targetAccount: { // A segunda conta, para onde vai...
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: true
        },
        type: {
            type: String,
            required: true,
            trim: true
        },
        value: {
            type: Number,
            required: true
        },
        balancePrevious: {
            type: Number,
            required: true
        },
        balanceCurrent: {
            type: Number,
            required: true
        },
        description: {
            type: String,
            trim: true
        },
        status: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        collection: "transaction",
        timestamps: true
    }
)

export default mongoose.model("Transaction", TransactionSchema)