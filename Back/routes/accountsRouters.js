// Substitua o conteúdo de Back/routes/accountsRouters.js por:

import express from "express";
import accountsControllers from "../controllers/accountsControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, accountsControllers.createAccount);
router.get("/", authMiddleware, adminMiddleware, accountsControllers.listAllAccounts);
router.post("/transfer", authMiddleware, accountsControllers.transferMoney);
router.get("/transfer/simulate", authMiddleware, accountsControllers.simulateTransfer);
router.get("/number/:numberAccount", authMiddleware, adminMiddleware, accountsControllers.findAccountForNumber);

router.get("/statement", authMiddleware, accountsControllers.seeExtract);
router.post("/deposit", authMiddleware, accountsControllers.depositIntoAccount);
router.post("/withdraw", authMiddleware, accountsControllers.withdrawMoneyFromTheAccount);
router.get("/balance", authMiddleware, accountsControllers.consultBalance);
router.get("/withdraw/simulate", authMiddleware, accountsControllers.simulateWithdraw);

// ROTA COM PARÂMETRO :id SEMPRE POR ÚLTIMO:
router.get("/:id", authMiddleware, adminMiddleware, accountsControllers.findAccountForID);

export default router;
