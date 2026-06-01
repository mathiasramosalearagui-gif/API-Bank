import express from "express";
import accountsControllers from "../controllers/accountsControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

//»»»»»»»>Estão todos OK.<«««««««\\

router.post("/", authMiddleware, accountsControllers.createAccount)
// Criar uma nova conta bancária (apenas para usuários autenticados)

router.get("/",authMiddleware, adminMiddleware, accountsControllers.listAllAccounts)
// Listar todas as contas (autenticado e administrador)

router.post("/transfer", authMiddleware, accountsControllers.transferMoney)
// Transferir dinheiro entre contas (autenticado)

router.get("/transfer/simulate", authMiddleware, accountsControllers.simulateTransfer)
// Simmular tranferencia entre contas (autenticado)

router.get("/number/:numberAccount", authMiddleware, adminMiddleware, accountsControllers.findAccountForNumber)
// Encontrar conta pelo seu número (autenticado e administrador)

router.get("/:id", authMiddleware, adminMiddleware, accountsControllers.findAccountForID)
// Encontrar conta pelo seu ID (autenticado e administrador)

router.get("/statement",authMiddleware, accountsControllers.seeExtract)
// Ver extrato da conta (autenticado)

router.post("/deposit",authMiddleware, accountsControllers.depositIntoAccount)
// Depositar dinheiro (autenticado)

router.post("/withdraw", authMiddleware, accountsControllers.withdrawMoneyFromTheAccount)
// Sacar dinheiro (autenticado)

router.get("/balance", authMiddleware, accountsControllers.consultBalance)
// Consultar saldo da conta (autenticado)

router.get("/withdraw/simulate", authMiddleware, accountsControllers.simulateWithdraw)
// Simular saque de dinheiro (autenticado)

export default router;