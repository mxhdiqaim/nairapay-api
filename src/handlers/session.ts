import { Request, Response} from 'express';
import openfort from "../config/openfort-client";
import {getEnvVariable} from "../utils";
import {StatusCodeEnum} from "../types/enum";

const openfortShieldPublishableKey = getEnvVariable("OPENFORT_SHIELD_PUBLISHABLE_KEY");
const openfortShieldSecretKey = getEnvVariable("OPENFORT_SHIELD_SECRET_KEY")
const openfortShieldEncryptionShare = getEnvVariable("OPENFORT_SHIELD_ENCRYPTION_SHARE")

const sessionHandler = async (req: Request, res: Response) => {
    try {
        const session = await openfort.registerRecoverySession(
            openfortShieldPublishableKey,
            openfortShieldSecretKey,
            openfortShieldEncryptionShare
        );
        res.status(StatusCodeEnum.OK).json({ session });
    } catch (e) {
        console.error(e);
        res.status(StatusCodeEnum.INTERNAL_SERVER_ERROR).json({ error: 'Internal server error' });
    }
}

export default sessionHandler;