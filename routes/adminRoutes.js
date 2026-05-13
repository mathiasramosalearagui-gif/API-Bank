import express from "express";
import adminControllers from "../controllers/adminControllers.js";

const router = express.Router();

router.get("/users/active", adminControllers.listAllUsersActives)
router.get("/users/inactive", adminControllers.listAllUsersInactives)
router.get("/accounts/active", adminControllers.listAllAccountsActives)
router.get("/accounts/inactive", adminControllers.listAllAccountsInactives)
router.get("/accounts/negative-balance", adminControllers.listAccountsWithNegativeBalance)
router.patch("/accounts/:id/blocked", adminControllers.blockedAccount)
router.patch("/accounts/:id/desblocked", adminControllers.desblockedAccount)
router.patch("/accounts/:id/close", adminControllers.cancelAccount)
router.post("/accounts/:id/monthly-fee", adminControllers.chargeFee)
router.get("/accounts/top-balances/:limit", adminControllers.topAccountsOfBank)
router.patch("/users/:id/active", adminControllers.activeUser)
router.patch("/users/:id/deactivate", adminControllers.inactiveUser)
router.post("/transactions/:id/refund", adminControllers.refundTransaction)
router.get("/reports/general", adminControllers.generalBankReport)
router.get("/reports/finance", adminControllers.financeBankReport)

export default router;