/*
 * Copyright (c) 2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */
import {Config} from "./Config.js";
import {Util} from "./Utilities.js";
import Cloud from "atagon-cloud-sdk";
import {Errors} from "./LocalLogger.js";

async function getToken() {
    return Config.get("accessToken")
}

export async function setupAuth(accessToken) {
    if (Util.strings.isEmpty(accessToken)) {
        accessToken = await getToken()
    }

    if (Util.strings.isEmpty(accessToken)) {
        return Errors.message("No API token is provided, please sign in with $cloud login")
    }

    let serverResult = await Cloud(accessToken).cloudStatus()
    if (!serverResult.success) {
        return Errors.message(`The Control Server is not responding. Please try again later and check your internet connection. (error: ${serverResult?.error})`)
    }

    let tokenResult = await Cloud(accessToken).checkToken()
    if (!tokenResult.success || !tokenResult.isValid) {
        return Errors.message(`The access token is not valid. Run 'cloud login' to sign in again. (error: ${tokenResult?.error})`)
    }

    return {success: true, accessToken: accessToken, cloud: Cloud(accessToken)}
}

