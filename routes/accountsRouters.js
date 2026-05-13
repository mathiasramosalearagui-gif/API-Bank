import express from "express";
import accountsControllers from "../controllers/accountsControllers.js";

const router = express.Router();

router.post("/", accountsControllers.createAccount)
router.get("/", accountsControllers.listAllAccounts)
router.post("/transfer", accountsControllers.transferMoney)
router.get("/transfer/simulate", accountsControllers.simulateTransfer)
router.get("/number/:numberAccount", accountsControllers.findAccountForNumber)
router.get("/:id", accountsControllers.findAccountForID)
router.get("/:id/statement", accountsControllers.seeExtract)
router.post("/:id/deposit", accountsControllers.depositIntoAccount)
router.post("/:id/withdraw", accountsControllers.withdrawMoneyFromTheAccount)
router.get("/:id/balance", accountsControllers.consultBalance)
router.get("/:id/withdraw/simulate", accountsControllers.simulateWithdraw)

export default router;