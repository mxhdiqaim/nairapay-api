import { Request, Response } from "express";
import { StatusCodeEnum } from "../types/enum";
import openfort from "../config/openfort-client";
import axios from "axios";
import { getEnvVariable } from "../utils";
import { isAddress, getAddress } from "viem";

const STABLECOIN_ADDRESS_RAW = getEnvVariable("STABLECOIN_ADDRESS");
const POLYGONSCAN_API_KEY = getEnvVariable("POLYGONSCAN_API_KEY");
const POLYGONSCAN_BASE_URL = getEnvVariable("POLYGONSCAN_BASE_URL") || "https://api.polygonscan.com/api";

// Validate and checksum stablecoin address early
let STABLECOIN_ADDRESS: string;
try {
    if (!STABLECOIN_ADDRESS_RAW || !isAddress(STABLECOIN_ADDRESS_RAW)) {
        throw new Error("Invalid STABLECOIN_ADDRESS");
    }
    STABLECOIN_ADDRESS = getAddress(STABLECOIN_ADDRESS_RAW); // Checksum it
} catch (err) {
    console.error("Invalid STABLECOIN_ADDRESS env var:", STABLECOIN_ADDRESS_RAW);
}

export const transactionHandler = async (req: Request, res: Response) => {
    const { playerId } = req.params;

    if (!playerId) {
        return res.status(StatusCodeEnum.BAD_REQUEST).json({ error: "Wallet playerId is required." });
    }

    if (!STABLECOIN_ADDRESS || !POLYGONSCAN_API_KEY) {
        console.error("Missing env vars:", { STABLECOIN_ADDRESS: !!STABLECOIN_ADDRESS, POLYGONSCAN_API_KEY: !!POLYGONSCAN_API_KEY });
        return res.status(StatusCodeEnum.INTERNAL_SERVER_ERROR).json({ error: "Server configuration error." });
    }

    try {
        const player = await openfort.players.get({ id: playerId });
        const accountId = player.accounts?.[0]?.id;

        if (!accountId) {
            return res.status(StatusCodeEnum.NOT_FOUND).json({ error: "No linked account found for this player." });
        }

        const account = await openfort.accounts.get({ id: accountId });
        let accountAddress = account.address;

        if (!accountAddress || !isAddress(accountAddress)) {
            return res.status(StatusCodeEnum.NOT_FOUND).json({ error: "Invalid wallet address for the account." });
        }
        accountAddress = getAddress(accountAddress); // Checksum

        // console.log("Fetching tx history for address:", accountAddress);
        // console.log("Query params: contract=", STABLECOIN_ADDRESS, "apiKey=Set");

        // Build full URL for debug (log and test in browser/curl)
        const queryParams = new URLSearchParams({
            module: "account",
            action: "tokentx",
            contractaddress: STABLECOIN_ADDRESS,
            address: accountAddress,
            page: "1",
            offset: "100",
            startblock: "0",
            endblock: "999999999",
            sort: "desc",
            apikey: POLYGONSCAN_API_KEY,
        });
        // const fullUrl = `${POLYGONSCAN_BASE_URL}?${queryParams.toString()}`;
        // console.log("Full Polygonscan URL (test in browser):", fullUrl);

        const polygonscanResponse = await axios.get(POLYGONSCAN_BASE_URL, {
            params: queryParams,
        });

        // console.log("Polygonscan raw response:", polygonscanResponse.data);

        const apiData = polygonscanResponse.data;

        if (apiData.status !== "1" && apiData.status !== 1) {
            const errMsg = apiData.result || apiData.message || "Unknown API error";
            if (errMsg === "No transactions found" || errMsg.includes("No transactions")) {
                return res.status(StatusCodeEnum.OK).json([]);
            }
            if (errMsg === "Exception" || errMsg.includes("Invalid")) {
                console.warn("Polygonscan exception likely due to invalid contract/address; returning empty.");
                return res.status(StatusCodeEnum.OK).json([]); // Graceful: treat as no data
            }
            throw new Error(errMsg);
        }

        const transactions = (apiData.result || []).map((tx: any) => ({
            hash: tx.hash,
            from: tx.from,
            to: tx.to,
            value: tx.value,
            timestamp: new Date(parseInt(tx.timeStamp || tx.timestamp) * 1000).toISOString(),
            direction: tx.to.toLowerCase() === accountAddress.toLowerCase() ? "incoming" : "outgoing",
            gasUsed: tx.gasUsed,
        }));

        res.status(StatusCodeEnum.OK).json(transactions);
    } catch (error: any) {
        console.error("Error fetching transaction history:", error.message || error);

        if (error?.response?.data) {
            console.error("Polygonscan error details:", error.response.data);
            return res.status(StatusCodeEnum.BAD_GATEWAY).json({
                error: error.response.data.message || "External API error (check contract/address)"
            });
        }

        res.status(StatusCodeEnum.INTERNAL_SERVER_ERROR).json({ error: "Failed to fetch transaction history." });
    }
};