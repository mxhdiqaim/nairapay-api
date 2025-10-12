import express from "express";
import { transactionHandler } from "../handlers/transaction";

const router = express.Router();

router.get("/transactions/history/:playerId", transactionHandler);

export default router;
