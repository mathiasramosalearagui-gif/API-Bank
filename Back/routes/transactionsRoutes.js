import express from "express"
import transactionsControllers from "../controllers/transactionsControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

//»»»»»»»>Estão todas OK.<«««««««\\

router.get("/", authMiddleware, adminMiddleware, transactionsControllers.listAllTransactions);
// Listar todas as transações (autenticado e administrador)

router.get("/me/transactions", authMiddleware, transactionsControllers.findTransactionByID);
// Listar transações de um user (autenticado)

router.get("/type/:type", authMiddleware, adminMiddleware, transactionsControllers.findTransactionByType);
// Listar transações por tipo (autenticado e administrador)

router.get("/year/:year", authMiddleware, adminMiddleware, transactionsControllers.findTransactionByYear);
// Listar transações por ano (autenticado e administrador)

router.get("/value/:min/:max", authMiddleware, adminMiddleware, transactionsControllers.findTransactionsByValueRange);
// Listar transações por faixa de valor (autenticado e administrador)

export default router;