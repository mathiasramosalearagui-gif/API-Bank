import express from "express";
import adminControllers from "../controllers/adminControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

//»»»»»»»>Estão tudo OK.<«««««««\\

router.get("/users/active", authMiddleware, adminMiddleware,adminControllers.listAllUsersActives)
// Listar users ativos (autenticado e administrador)

router.get("/users/inactive", authMiddleware, adminMiddleware, adminControllers.listAllUsersInactives)
// Listar users inativos (autenticado e administrador) 

router.get("/accounts/active", authMiddleware, adminMiddleware, adminControllers.listAllAccountsActives)
// Listar contas ativas (autenticado e administrador)

router.get("/accounts/inactive", authMiddleware, adminMiddleware, adminControllers.listAllAccountsInactives)
// Listar contas inativas (autenticado e administrador)

router.get("/accounts/negative-balance",authMiddleware, adminMiddleware, adminControllers.listAccountsWithNegativeBalance)
// Listar contas com saldo negativo (autenticado e administrador)

router.patch("/accounts/:id/blocked", authMiddleware, adminMiddleware, adminControllers.blockedAccount)
// Bloquear uma conta (autenticado e administrador)

router.patch("/accounts/:id/desblocked", authMiddleware, adminMiddleware, adminControllers.desblockedAccount)
// Desbloquear uma conta (autenticado e administrador)

router.patch("/accounts/:id/close", authMiddleware, adminMiddleware,adminControllers.cancelAccount)
// Cancelar uma conta (autenticado e administrador)

router.post("/accounts/:id/monthly-fee", authMiddleware, adminMiddleware, adminControllers.chargeFee)
// Cobrar taxa de uma conta (autenticado e administrador)

router.get("/accounts/top-balances/:limit", authMiddleware, adminMiddleware, adminControllers.topAccountsOfBank)
// Listar os maiores saldos do banco (autenticado e administrador)

router.patch("/users/:id/active", authMiddleware, adminMiddleware, adminControllers.activeUser)
// Ativar um usuário (autenticado e administrador)

router.patch("/users/:id/deactivate", authMiddleware, adminMiddleware, adminControllers.inactiveUser)
// Desativar um usuário (autenticado e administrador)

router.post("/transactions/:id/refund", authMiddleware, adminMiddleware, adminControllers.refundTransaction)
// Reembolsar uma transação (autenticado e administrador)

router.get("/reports/general", authMiddleware, adminMiddleware, adminControllers.generalBankReport)
// Relatório do banco (autenticado e administrador)

router.get("/reports/finance", authMiddleware, adminMiddleware, adminControllers.financeBankReport)
// Relatório financeiro do banco (autenticado e administrador)

export default router;