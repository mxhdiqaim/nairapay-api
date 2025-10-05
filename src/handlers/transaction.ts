import { Router, Request, Response } from 'express';
import { StatusCodeEnum } from "../types/enum";
import openfort from '../config/openfort-client';

const router = Router();

export const transactionHandler =  async (req: Request, res: Response) => {
    const { playerId } = req.params;

    if (!playerId) {
        return res.status(StatusCodeEnum.BAD_REQUEST).json({ error: 'Wallet playerId is required.' });
    }

    try {
        // Use the official Openfort SDK to fetch transactions for a player
        const transactionIntents = await openfort.transactionIntents.list({
            player: [playerId],
            order: "asc",
        });

        // The SDK returns a structured response, which we can forward
        res.status(StatusCodeEnum.OK).json(transactionIntents.data);
    } catch (error: any) {
        console.error('Error fetching transaction history from Openfort:', error);

        // Handle and forward specific errors
        if (error?.response?.data) {
            return res.status(error.response.status).json(error.response.data);
        }

        res.status(StatusCodeEnum.INTERNAL_SERVER_ERROR).json({ error: 'Failed to fetch transaction history.' });
    }
}

export default router;