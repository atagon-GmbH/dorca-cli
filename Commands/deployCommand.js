/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {JSON_SCHEMA, load} from 'js-yaml'
import fs from "fs";
import path from "path";
import {frontendURL} from "atagon-cloud-sdk";
import {now, playSound, printBuildSummary, terminalLink, theme, Util} from "../Helpers/Utilities.js";
import {createDeploymentStepsDisplay} from "../Helpers/DeploymentStepsDisplay.js";
import {setupAuth} from "../Helpers/LoginHelper.js";
import {Errors} from "../Helpers/LocalLogger.js";
import Log from "../Helpers/Log.js";

const rootPath = process.cwd();


async function deployCommand(_accessToken, templateFileName = '/template.yaml') {

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let startTime = now()

    let cloud = setupRes.cloud

    let activeDisplay = null
    let cancelLog = Log.onChange(message => {
        if (activeDisplay) {
            activeDisplay.log(message)
            return
        }
        console.log(message)
    })

    try {
        Log.info("Starting Build from CLI")

        let parsedTemplate = await getTemplate(templateFileName)
        if (!parsedTemplate.success) return parsedTemplate

        let template = parsedTemplate.parsedTemplate
        Log.info(`Using template file: ${templateFileName}`)

        let allResources = template?.Resources ?? {}
        let resourceNames = Object.keys(allResources)

        Log.info(`Detected ${resourceNames.length}x Resources`)
        Log.info("Start building...")

        for (const [index, resourceName] of resourceNames.entries()) {
            let deploymentId = Util.unique.newGlobalId()
            let resourceStart = now()

            Log.info(`\n${theme.secondary("Deploying resource")} ${theme.primary(resourceName)} ${theme.dim(`[${index + 1}/${resourceNames.length}]`)}`)

            let display = createDeploymentStepsDisplay()
            activeDisplay = display

            let result = await deployResource(cloud, deploymentId, resourceName, allResources[resourceName], display)
            activeDisplay = null

            let duration = Math.round(now() - resourceStart)
            if (!result.success) {
                printBuildSummary(result, resourceName, duration)
            }

            if (result.success) {
                playSound()
            }
        }

        if (resourceNames.length > 1) {
            Log.info(`\n  ${theme.dim(`All ${resourceNames.length} resources finished in ${Math.round(now() - startTime)}s`)}`)
        }

        return {success: true}
    } finally {
        activeDisplay?.stop()
        cancelLog()
    }
}

async function deployResource(cloud, deploymentId, resourceName, resource, display) {
    let liveLogShown = false

    const showLiveLog = deployment => {
        if (liveLogShown || !deployment?.catalogId) return
        liveLogShown = true
        const url = `${frontendURL}/ci/${deployment.catalogId}`
        display.log(`  ${theme.dim("live log")}  ${terminalLink(theme.link(url), url)}`)
    }

    try {
        Log.info("Start Deployment...")

        const uploadResult = await cloud.uploadOrFetchCode(deploymentId, resource.source)
        if (!uploadResult.success) return uploadResult

        const startResult = await cloud.deployUpload({
            ...resource,
            deploymentId,
            name: resourceName,
            source: uploadResult.key
        })
        if (!startResult.success) return startResult

        Log.info(`Started deployment on the server (jobId: ${startResult.jobId})`)

        return await pollDeployment(cloud, startResult.jobId, async status => {
            const deploymentInfo = status.deployment ?? status
            if (!deploymentInfo) return

            const buildLogs = await fetchBuildLogs(cloud, deploymentInfo)
            display.setDeployment(deploymentInfo, buildLogs)
            showLiveLog(deploymentInfo)
        })
    } finally {
        display.stop()
    }
}

async function pollDeployment(cloud, jobId, onStatus) {
    for (let i = 0; i < 4800; i++) {
        await Util.time.sleep(500)

        const status = await cloud.deployStatus(jobId)
        if (!status.success) return status

        await onStatus(status)

        if (status.status === "done") return status.result
    }

    return {success: false, error: `The deployment status polling timed out. (jobId: ${jobId})`}
}

async function fetchBuildLogs(cloud, deploymentInfo) {
    if (!deploymentInfo?.buildId) return undefined

    const logsResult = await cloud.use(deploymentInfo.buildId).getLogs()
    return logsResult?.success ? (logsResult.logs ?? []) : undefined
}

async function getTemplate(templateFileName) {
    let templateFilePath = path.join(rootPath, templateFileName)
    if (!fs.existsSync(templateFilePath)) {
        return Errors.message(`The template.yml file could not be found in this directory. Either create it or specify the template file name as a parameter. (rootPath: ${rootPath})`)
    }

    let fileData = fs.readFileSync(templateFilePath, 'utf8')
    if (Util.strings.isEmpty(fileData)) {
        return Errors.message(`The template.yml file is empty. (templateFilePath: ${templateFilePath})`)
    }

    try {
        let parsedTemplate = load(fileData, {schema: JSON_SCHEMA})
        return {success: true, parsedTemplate: parsedTemplate}
    } catch (e) {
        return Errors.message(`The template failed to parse; the YAML syntax does not seem correct. (templateFilePath: ${templateFilePath}, fileData: ${fileData})`)

    }

}

export {deployCommand}
