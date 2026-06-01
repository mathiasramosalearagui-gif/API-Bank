import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        cpf: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        telephone: {
            type: String,
            required: true,
            trim: true
        },
        years: {
            type: Number,
            required: true
        },
        active: {
            type: Boolean,
            default: true
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        }
    },
    {
        collection: "users",
        timestamps: true
    }
)

export default mongoose.model("User", UserSchema);