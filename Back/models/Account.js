import mongoose from "mongoose";

const AccountSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        numberAccount: {
            type: Number,
            required: true
        },
        agency: {
            type: String,
            required: true,
            trim: true
        },
        type: {
            type: String,
            required: true,
            trim: true
        },
        balance: {
            type: Number,
            required: true
        },
        limit: {
            type: Number,
            required: true
        },
        active: {
            type: Boolean,
            default: true
        },
        blocked: {
            type: Boolean,
            //required: true,
            default: false
        }
    },
    {
        collection: "accont",
        timestamps: true
    }
)

export default mongoose.model("Account", AccountSchema)