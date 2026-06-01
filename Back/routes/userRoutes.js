import express from "express";
import userControllers from "../controllers/userControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

//»»»»»»»>Estão todas OK.<«««««««\\

router.get("/", authMiddleware, adminMiddleware, userControllers.listAllUsers)
// Listar todos os usuários ( autenticado e administradores)

router.get("/me",authMiddleware, userControllers.getMe)
// Obter informações do usuário autenticado

router.get("/cpf/:cpf",authMiddleware, adminMiddleware, userControllers.findUserForCPF)
// Obter informações de um usuário por CPF (apenas para administradores)

router.get("/email/:email", authMiddleware, adminMiddleware, userControllers.findUserForEmail)
// Obter informações de um usuário por email (apenas para administradores)

router.get("/:id", authMiddleware, adminMiddleware, userControllers.findUserForID)
// Obter informações de um usuário por ID (apenas para administradores)

router.put("/update", authMiddleware, userControllers.updateUser)
// Atualizar informações do usuário autenticado

router.delete("/delete", authMiddleware, userControllers.deleteUser)
// Deletar o usuário autenticado

router.get("/me/accounts", authMiddleware, userControllers.getAccountsOfUser)
// Obter as contas do usuário autenticado

export default router;