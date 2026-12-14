/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import inquirer from "inquirer";
import {Config} from "../Helpers/Config.js";
import chalk from "chalk";
import {Errors, Log} from "../Helpers/LocalLogger.js";
import Cloud, {frontendURL} from "atagon-cloud-sdk";
import {openURL, Util} from "../Helpers/Utilities.js";
import os from "node:os";


async function loginCommand(inputToken = "") {
    let accessToken = inputToken;
    if (Util.strings.isEmpty(inputToken)) {
        await inquirer.prompt({
            type: 'input',
            name: 'continue',
            message: "Press Enter to open your browser and authenticate..."
        });

        let tokenName = getTokenName()
        let url = `${frontendURL}/cli/auth?newTokenName=${tokenName}`

        openURL(url)
        Log.info(`Opened url: ${url}`)

        Log.info(`Create a new API token and paste it below.`)


        let answers = await inquirer.prompt({
            type: 'password',
            name: 'accessToken',
            mask: '*',
            message: "Enter your API token:",
            validate: async (input) => {
                if (input.length <= 10) {
                    return "Error: Access token must be longer than 10 characters.";
                }

                if (!input.includes("::")) {
                    return "Error: Access token must include '::'.";
                }

                let tokenResult = await Cloud(input).checkToken()
                if (!tokenResult.success || !tokenResult.isValid) {
                    return tokenResult.error
                }

                return true;
            }
        });
        accessToken = answers.accessToken
    }

    if (accessToken.length <= 10) {
        return Errors.message("The API token is too short to be valid. Make sure you copied it correctly.")
    }

    if (!accessToken.includes("::")) {
        return Errors.message("The API token is not in the correct format. It has to include 'init'.")
    }


    let serverResult = await Cloud(accessToken).cloudStatus()
    if (!serverResult.success) {
        return Errors.message(`The Control Server is not responding. Please try again later and check your internet connection. (error: ${serverResult?.error})`)
    }

    let tokenResult = await Cloud(accessToken).checkToken()
    if (!tokenResult.success || !tokenResult.isValid) {
        return Errors.message(`The access token is not valid. Run 'cloud login' to sign in again. (error: ${tokenResult?.error})`)
    }

    Config.set('accessToken', accessToken);
    Log.info(chalk.green.bold('✔  Access token saved successfully!'));
    return {success: true}

}

function getTokenName() {
    try {
        const hostname = os.hostname();
        const username = os.userInfo().username;
        return `CLI - ${username}@${hostname}`;
    } catch (error) {
        return 'CLI-Token';
    }
}

export {loginCommand}
