import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import accountRoutes from "./routes/accountsRouters.js";
import transactionRoutes from "./routes/transactionsRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "API is enabled"})
});

app.use("/users", userRoutes);
app.use("/accounts", accountRoutes);
app.use("/transaction", transactionRoutes);
app.use("/admin", adminRoutes);
app.use("/auth", authRoutes);



const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log('Server running in port ', PORT, "😎")
        });
    } catch (error) {
        console.log("ERROR: ", error.message);
    }
};

startServer();