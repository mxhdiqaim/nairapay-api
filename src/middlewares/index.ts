import {NextFunction, Request, Response} from "express";
import openfort from "../config/openfort-client";
import {StatusCodeEnum} from "../types/enum";

export const authenticateUser = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(StatusCodeEnum.UNAUTHORIZED).send({ error: "Unauthorized" });
    }

    const token = authHeader.substring(7);

    try {
        // You can attach the session to the request object if needed
        // eslint-disable-next-line
        (req as any).user = await openfort.iam.verifyAuthToken(token);
        next();
    } catch (error) {
        console.error("Authentication error:", error);
        return res.status(StatusCodeEnum.UNAUTHORIZED).send({ error: "Failed to authenticate token." });
    }
};
