import express from "express";
import userControllers from "../controllers/userControllers.js";

const router = express.Router();

router.post("/", userControllers.createUser)
router.get("/", userControllers.listAllUsers)
router.get("/cpf/:cpf", userControllers.findUserForCPF)
router.get("/email/:email", userControllers.findUserForEmail)
router.get("/:id", userControllers.findUserForID)
router.put("/:id", userControllers.updateUser)
router.delete("/:id", userControllers.deleteUser)
router.get("/:id/accounts", userControllers.getAccountsOfUser)

export default router;