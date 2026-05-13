import express from "express"
import transactionsControllers from "../controllers/transactionsControllers.js";

const router = express.Router();

router.get("/", transactionsControllers.listAllTransactions);
router.get("/:id", transactionsControllers.findTransactionByID);
router.get("/type/:type", transactionsControllers.findTransactionByType);
router.get("/year/:year", transactionsControllers.findTransactionByYear);
router.get("/value/:min/:max", transactionsControllers.findTransactionsByValueRange);

export default router;