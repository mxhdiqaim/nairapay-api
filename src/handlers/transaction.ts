import { Router, Request, Response } from "express";
import { StatusCodeEnum } from "../types/enum";
import openfort from "../config/openfort-client";
import axios from "axios";
import {getEnvVariable} from "../utils";

const router = Router();

const STABLECOIN_ADDRESS = getEnvVariable("STABLECOIN_ADDRESS");
const POLYGONSCAN_API_KEY = getEnvVariable("POLYGONSCAN_API_KEY");
const POLYGONSCAN_BASE_URL = getEnvVariable("POLYGONSCAN_BASE_URL")
export const transactionHandler = async (req: Request, res: Response) => {
    const { playerId } = req.params;

    if (!playerId) {
        return res
            .status(StatusCodeEnum.BAD_REQUEST)
            .json({ error: "Wallet playerId is required." });
    }

    try {
        const player = await openfort.players.get({ id: playerId });
        const accountId = player.accounts?.[0]?.id;

        if (!accountId) {
            return res
                .status(StatusCodeEnum.NOT_FOUND)
                .json({ error: "No linked account found for this player." });
        }

        const account = await openfort.accounts.get({ id: accountId });
        const accountAddress = account.address;

        if (!accountAddress) {
            return res.status(StatusCodeEnum.NOT_FOUND).json({
                error: "Could not retrieve wallet address for the account.",
            });
        }

        // // Optional: Fetch Openfort intents (outgoing only)
        // const transactionIntents = await openfort.transactionIntents.list({
        //     player: [playerId],
        //     account: [accountAddress],
        //     order: "desc",
        // });

        // Fetch the full ERC20 transfer history from Polygonscan (incoming and outgoing)
        const polygonscanResponse = await axios.get(POLYGONSCAN_BASE_URL, {
            params: {
                module: "account",
                action: "tokentx",
                contractaddress: STABLECOIN_ADDRESS,
                address: accountAddress,
                page: 1, // Pagination: start at page 1
                offset: 100, // Max results per page (adjust as needed, up to 10k)
                startblock: 0,
                endblock: 999999999,
                sort: "desc",
                apikey: POLYGONSCAN_API_KEY,
            },
        });

        if (polygonscanResponse.data.status !== "1") {
            throw new Error(polygonscanResponse.data.message || "Polygonscan API error");
        }

        const transactions = polygonscanResponse.data.result.map((tx: any) => ({
            hash: tx.hash,
            from: tx.from,
            to: tx.to,
            value: tx.value, // In wei; divide by 10^decimals (6 for USDC-like)
            timestamp: new Date(parseInt(tx.timeStamp) * 1000).toISOString(),
            direction: tx.to.toLowerCase() === accountAddress.toLowerCase() ? "incoming" : "outgoing",
            // Add more fields as needed, e.g., gasUsed: tx.gasUsed
        }));

        // Optional: Merge with transactionIntents.data if you want to combine datasets
        // For example, filter uniques by hash and add Openfort-specific metadata

        res.status(StatusCodeEnum.OK).json(transactions); // Or transactionIntents.data if preferring intents only
    } catch (error: any) {
        console.error("Error fetching transaction history:", error);

        if (error?.response?.data) {
            return res.status(error.response.status).json(error.response.data);
        }

        res.status(StatusCodeEnum.INTERNAL_SERVER_ERROR).json({
            error: "Failed to fetch transaction history.",
        });
    }
};

export default router;