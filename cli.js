#! /usr/bin/env node
// this above is needed to it works as a cli

/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {Command} from "commander";
import {deployCommand} from "./Commands/deployCommand.js";
import {loginCommand} from "./Commands/loginCommand.js";
import {removeCommand} from "./Commands/removeCommand.js";
import {initCommand} from "./Commands/initCommand.js";
import {listCommand} from "./Commands/listCommand.js";
import {logsCommand} from "./Commands/logsCommand.js";
import {infoCommand} from "./Commands/infoCommand.js";
import {profileCommand} from "./Commands/profileCommand.js";
import {sshCommand} from "./Commands/sshCommand.js";
import {
    domainAddCommand,
    domainGetTargetCommand,
    domainListCommand,
    domainRemoveCommand
} from "./Commands/domainCommand.js";
import {
    secretsAddCommand,
    secretsImportCommand,
    secretsListCommand,
    secretsRemoveCommand
} from "./Commands/secretsCommand.js";
import pkg from "./package.json" with {type: "json"};

const cliVersion = pkg.version;


const program = new Command();

program
    .name('dorca-cli')
    .description('CLI to the dorca cloud (https://dorca.dev)')
    .version(cliVersion, '-V, --V, -v, --v, --version', 'output the version number')

program.command('login')
    .alias('l')
    .description('Log-in to your account')
    .option('-t, --token <char>', 'a access Token', '')
    .action(async (str, options) => {
        let inputToken = options?._optionValues?.token
        await loginCommand(inputToken)
    });

program.command('init')
    .description('Init a new projekt')
    .alias('new')
    .argument('[name]', 'Name of the new Projekt', null)
    .option('-n, --name <name>', 'Name of the new project')
    .option('-r, --runtime <runtime>', 'Runtime of the app. Example: nodejs:20, python:3, html')
    .option('-f, --startfile <startfile>', 'Start file of the app. Example: index.js, app.py')
    .option('-s, --source <source>', 'Source path of the app. Example: ./')
    .option('-R, --region <region>', 'Region of the app. Example: HEL')
    .action(async (name, options) => {
        await initCommand(undefined, name, options)
    });


program.command('deploy')
    .description('Deploy your app.')
    .alias('d')
    .alias('install')
    .alias('run')
    .alias('i')
    .alias('push')
    .argument('[templateFileName]', 'The path to the YML file containing the definition of what to deploy. Example: app.yml, template.yaml, dev.template.yaml, prod.template.yaml ', "template.yaml")
    .action(async (templateFileName, options) => {
        await deployCommand(undefined, templateFileName)
    });

program.command('remove')
    .alias('r')
    .alias('delete')
    .alias('destroy')
    .alias('rm')
    .description('remove the stack from the cloud.')
    .argument('[appIndexKey]', 'Id of the app to remove. Example: container-html-test-qja1m4yq6', "none")
    .action(async (appIndexKey, options) => {
        await removeCommand(undefined, appIndexKey)
    });


program.command('list')
    .alias('listAll')
    .alias('show')
    .alias('ls')
    .alias('all')
    .alias('ll')
    .alias('ps')
    .description('Lists all your deployed apps ')
    .action(async (str, options) => {
        await listCommand()
    });

program.command('logs')
    .description('Get logs for element container or build ')
    .alias('log')
    .alias('getLogs')
    .argument('[elementId]', 'Id to get the logs from . Example: container-html-test-qja1m4yq6', null)
    .action(async (appIndexKey, options, command) => {
        await logsCommand(undefined, appIndexKey, command)
    });

program.command('info')
    .description('Get information about an element')
    .alias('inspect')
    .alias('i')
    .argument('<elementId>', 'indexKey of the element to get info from. Example: container-html-test-qja1m4yq6')
    .action(async (elementId, options) => {
        await infoCommand(undefined, elementId)
    });

program.command('profile')
    .alias('identityInfo')
    .alias('identity')
    .alias('whoami')
    .alias('me')
    .description('Show the current logged in user and tenant')
    .action(async () => {
        await profileCommand(undefined)
    });

program.command('ssh')
    .description('Open an SSH session to an app container')
    .alias('shell')
    .alias('console')
    .argument('<elementId>', 'indexKey of the app to connect to. Example: app-jaf8sd7f2')
    .action(async (elementId, options) => {
        await sshCommand(undefined, elementId)
    });


const domainCommand = program.command('domain')
    .description('Manage custom domains')
    .alias('domains');

domainCommand.command('getTarget')
    .description('Get the DNS target a domain has to point to')
    .alias('target')
    .alias('getCNAME')
    .argument('<domainName>', 'Domain or subdomain to compute the target for. Example: app.example.com')
    .option('-r, --raw', 'Print only the target, without any additional output')
    .action(async (domainName, options) => {
        await domainGetTargetCommand(undefined, domainName, options)
    });

domainCommand.command('add')
    .description('Add a domain to an element')
    .alias('set')
    .alias('new')
    .alias('addDomain')
    .argument('<elementId>', 'indexKey of the element. Example: container-html-test-qja1m4yq6')
    .argument('<domainName>', 'Domain to attach. Example: app.example.com')
    .action(async (elementId, domainName) => {
        await domainAddCommand(undefined, elementId, domainName)
    });

domainCommand.command('list')
    .description('List the domains attached to an element')
    .alias('ls')
    .alias('ps')
    .alias('all')
    .argument('<elementId>', 'indexKey of the element. Example: container-html-test-qja1m4yq6')
    .action(async (elementId) => {
        await domainListCommand(undefined, elementId)
    });

domainCommand.command('remove')
    .description('Remove a domain from an element')
    .alias('rm')
    .alias('delete')
    .argument('<elementId>', 'indexKey of the element. Example: container-html-test-qja1m4yq6')
    .argument('<domainName>', 'Domain to detach. Example: app.example.com')
    .action(async (elementId, domainName) => {
        await domainRemoveCommand(undefined, elementId, domainName)
    });


const secretsCommand = program.command('secrets')
    .description('Manage the secrets of your account')
    .alias('secret');

secretsCommand.command('add')
    .description('Add or update a secret')
    .alias('update')
    .alias('set')
    .alias('create')
    .argument('<name>', 'Name of the secret. Example: DB_PASSWORD')
    .argument('<value>', 'Value of the secret')
    .action(async (name, value) => {
        await secretsAddCommand(undefined, name, value)
    });

secretsCommand.command('remove')
    .description('Remove a secret')
    .alias('rm')
    .alias('delete')
    .argument('<name>', 'Name of the secret. Example: DB_PASSWORD')
    .action(async (name) => {
        await secretsRemoveCommand(undefined, name)
    });

secretsCommand.command('list')
    .description('List all secrets')
    .alias('ls')
    .alias('all')
    .action(async () => {
        await secretsListCommand(undefined)
    });

secretsCommand.command('import')
    .description('Import secrets from a .env file')
    .argument('<file>', 'Path to the .env file. Example: .env')
    .argument('[name]', 'Optional prefix for the imported secret names. Example: myapp')
    .action(async (file, name) => {
        await secretsImportCommand(undefined, file, name)
    });


program.parse();

