/*
 * Copyright (c) 2022-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */
import {customAlphabet} from "nanoid";
import crypto from "crypto";
import {exec} from "child_process";
import chalk from "chalk";
import boxen from "boxen";


const Util = function () {
    const number = function () {

        function random(rangeStart = 0, rangeEnd = 1000) {
            return crypto.randomInt(rangeStart, rangeEnd);
        }

        function round(number, decimal = 0) {
            let pow = Math.pow(10, decimal);
            return Math.round((Number(number) + Number.EPSILON) * pow) / pow

        }


        // return the functions
        return {
            round: round,
            random: random
        }

    }()
    const time = function () {
        function sleep(ms) {
            return new Promise((resolve) => {
                setTimeout(resolve, ms);
            });
        }

        /**
         * This returns as the current unix timestamp in seconds
         */
        function now() {
            return Date.now() / 1000
        }

        function addDays(time, numberOfDays = 0) {
            return time + (numberOfDays * 24 * 60 * 60)
        }

        function subDays(time, numberOfDays = 0) {
            return time - (numberOfDays * 24 * 60 * 60)
        }

        function addHours(time, numberOfHours = 0) {
            return time + (numberOfHours * 3600)
        }

        function subHours(time, numberOfHours = 0) {
            return time - (numberOfHours * 3600)
        }

        function addMinutes(time, numberOfMinutes = 0) {
            return time + (numberOfMinutes * 60)
        }

        function subMinutes(time, numberOfMinutes = 0) {
            return time - (numberOfMinutes * 60)
        }

        function asMinutes(time) {
            return time / 60
        }

        function timeout(promise, timeout, fallback, callback) {
            let timer = null;

            return Promise.race([new Promise((resolve, reject) => {
                timer = setTimeout(() => {
                    resolve(fallback)
                    if (callback !== undefined) {
                        callback()
                    }
                }, timeout);
                timer.unref()
                return timer;
            }), promise().then((value) => {
                clearTimeout(timer);
                return value;
            })]);
        }

        function runDelayed(callback, inSec) {
            let timeout = setTimeout(() => {
                callback()
            }, inSec * 1000)
            timeout.unref()
            return timeout
        }

        function runInterval(callback, inSec) {
            let interval = setInterval(() => {
                callback()
            }, inSec * 1000)
            return interval
        }


        return {
            sleep: sleep,
            now: now,
            addDays: addDays,
            subDays: subDays,
            addHours: addHours,
            subHours: subHours,
            addMinutes,
            subMinutes,
            asMinutes,
            timeout,
            runDelayed,
            runInterval
        }
    }()


    const strings = function () {
        function isUndefined(value) {
            return value === undefined || value === null || value.toString() === "undefined" || value.toString() === "null"
        }

        function isEmpty(value) {
            return isUndefined(value) || value === ""
        }


        return {isUndefined, isEmpty}
    }()


    const unique = function () {
        // we have the use this os it is compatible with all the apis
        const alphabet = '0123456789abcdefghijklmnopqrstuvwxyz';
        const nanoid = customAlphabet(alphabet, 21);

        /**
         *
         * @param size
         * @returns {string}
         */
        function newId(size) {
            //  size: 12 ~1 a thousand years of work are needed in order to have a 1% probability of at least one collision.
            //  size: 9 ~2 years of work are needed in order to have a 1% probability of at least one collision.
            return nanoid(size ?? 12)

        }


        /**
         *
         * @returns {string}
         */
        function newInternalId() {
            //  size: 9 ~2 years of work are needed in order to have a 1% probability of at least one collision.
            return nanoid(9)

        }


        /**
         *
         * @returns {string}
         */
        function newGlobalId() {
            //   size: 12 ~1 a thousand years of work are needed in order to have a 1% probability of at least one collision.
            return nanoid(12)

        }

        /**
         *
         * @returns {string}
         */
        function newObjectId(objectName) {
            return `${objectName}-${newInternalId()}`.toLowerCase()

        }

        function animalName() {
            const animals = ["Aardvark", "Albatross", "Alligator", "Alpaca", "Ant", "Anteater", "Antelope", "Ape", "Armadillo", "Donkey", "Baboon", "Badger", "Barracuda", "Bat", "Bear", "Beaver", "Bee", "Bison", "Boar", "Buffalo", "Butterfly", "Camel", "Capybara", "Caribou", "Cassowary", "Cat", "Caterpillar", "Cattle", "Chamois", "Cheetah", "Chicken", "Chimpanzee", "Chinchilla", "Chough", "Clam", "Cobra", "Cockroach", "Cod", "Cormorant", "Coyote", "Crab", "Crane", "Crocodile", "Crow", "Curlew", "Deer", "Dinosaur", "Dog", "Dogfish", "Dolphin", "Dotterel", "Dove", "Dragonfly", "Duck", "Dugong", "Dunlin", "Eagle", "Echidna", "Eel", "Eland", "Elephant", "Elk", "Emu", "Falcon", "Ferret", "Finch", "Fish", "Flamingo", "Fly", "Fox", "Frog", "Gaur", "Gazelle", "Gerbil", "Giraffe", "Gnat", "Gnu", "Goat", "Goldfinch", "Goldfish", "Goose", "Gorilla", "Goshawk", "Grasshopper", "Grouse", "Guanaco", "Gull", "Hamster", "Hare", "Hawk", "Hedgehog", "Heron", "Herring", "Hippopotamus", "Hornet", "Horse", "Human", "Hummingbird", "Hyena", "Ibex", "Ibis", "Jackal", "Jaguar", "Jay", "Jellyfish", "Kangaroo", "Kingfisher", "Koala", "Kookabura", "Kouprey", "Kudu", "Lapwing", "Lark", "Lemur", "Leopard", "Lion", "Llama", "Lobster", "Locust", "Loris", "Louse", "Lyrebird", "Magpie", "Mallard", "Manatee", "Mandrill", "Mantis", "Marten", "Meerkat", "Mink", "Mole", "Mongoose", "Monkey", "Moose", "Mosquito", "Mouse", "Mule", "Narwhal", "Newt", "Nightingale", "Octopus", "Okapi", "Opossum", "Oryx", "Ostrich", "Otter", "Owl", "Oyster", "Panther", "Parrot", "Partridge", "Peafowl", "Pelican", "Penguin", "Pheasant", "Pig", "Pigeon", "Pony", "Porcupine", "Porpoise", "Quail", "Quelea", "Quetzal", "Rabbit", "Raccoon", "Rail", "Ram", "Rat", "Raven", "Red deer", "Red panda", "Reindeer", "Rhinoceros", "Rook", "Salamander", "Salmon", "Sand Dollar", "Sandpiper", "Sardine", "Scorpion", "Seahorse", "Seal", "Shark", "Sheep", "Shrew", "Skunk", "Snail", "Snake", "Sparrow", "Spider", "Spoonbill", "Squid", "Squirrel", "Starling", "Stingray", "Stinkbug", "Stork", "Swallow", "Swan", "Tapir", "Tarsier", "Termite", "Tiger", "Toad", "Trout", "Turkey", "Turtle", "Viper", "Vulture", "Wallaby", "Walrus", "Wasp", "Weasel", "Whale", "Wildcat", "Wolf", "Wolverine", "Wombat", "Woodcock", "Woodpecker", "Worm", "Wren", "Yak", "Zebra"]
            const adjectives = ["furry", "ferocious", "dangerous", "poisonous", "tame", "agile", "clever", "aggressive", "tiny", "domestic", "wild", "herbivorous", "carnivorous", "Adorable", "Aggressive", "Agile", "Beautiful", "Bossy", "Candid", "Carnivorous", "Clever", "Cold", "Cold-Blooded", "Colorful", "Cuddly", "Curious", "Cute", "Dangerous", "Deadly", "Domestic", "Dominant", "Energetic", "Fast", "Feisty", "Ferocious", "Fierce", "Fluffy", "Friendly", "Furry", "Fuzzy", "Grumpy", "Hairy", "Heavy", "Herbivorous", "Jealous", "Large", "Lazy", "Loud", "Lovable", "Loving", "Malicious", "Maternal", "Mean", "Messy", "Nocturnal", "Noisy", "Nosy", "Picky", "Playful", "Poisonous", "Quick", "Rough", "Sassy", "Scaly", "Short", "Shy", "Slimy", "Slow", "Small", "Smart", "Smelly", "Soft", "Spikey", "Stinky", "Strong", "Stubborn", "Submissive", "Tall", "Tame", "Tenacious", "Territorial", "Tiny", "Vicious", "Warm", "Wild"]
            let animalIndex = number.random(0, animals.length)
            let adjectivesIndex = number.random(0, adjectives.length)

            return `${adjectives[adjectivesIndex]}-${animals[animalIndex]}`.toLowerCase()
            // return `${animals[animalIndex]}-${number.random(0, 100).toString().padStart(3, "0")}`
        }

        // return the functions
        return {
            newId: newId,
            newInternalId: newInternalId,
            newGlobalId: newGlobalId,
            newObjectId: newObjectId,
            animalName: animalName

        }

    }()


    return {
        unique: unique,
        time: time,
        strings: strings
    }
}()

export const theme = {
    primary: chalk.hex('#B392F0'),   // Claude-like purple
    secondary: chalk.hex('#F4F4F4'), // Off-white
    dim: chalk.hex('#8A8A8A'),       // Gray
    success: chalk.hex('#4EBF71'),   // Green
    error: chalk.hex('#F25555'),     // Red
    link: chalk.hex('#528BFF')       // Blue
};

function now() {
    return Date.now() / 1000
}


async function transaction(callback) {
    let result;

    try {
        result = await callback()

    } catch (error) {
        if (error.step !== undefined && error.error !== undefined) {
            // error in step
            console.log(`[${error.step}] ${error.error.toString()}`);
            //console.log(error);
        } else {
            // unexpected error
            console.log(error.message);
        }
    }
    return result
}


async function step(name, callback, validate, error) {

    let result
    try {
        result = await callback()
    } catch (e) {
        throw {step: name, error: error, result: e}
    }

    if (validate(result) === true) {
        return result
    } else {
        throw {step: name, error: error, result: result}
    }

    if (result.success === false) {
        throw {step: name, error: error, result: result}

    }

}

function playSound(name) {
    exec('afplay /System/Library/Sounds/Funk.aiff\n', (err, stdout, stderr) => {
    });


}

const boxed = (title) =>
    console.log(
        boxen(chalk.bold(title), {
            padding: 1,
            margin: {top: 1, bottom: 1},
            borderStyle: 'round',
            borderColor: 'cyan'
        })
    );

function createTable(data, columns = null) {
    if (!Array.isArray(data) || data.length === 0) {
        return 'No data to display';
    }

    const headers = columns || Object.keys(data[0]);

    // Prepare all rows (header + data rows)
    const rows = data.map(row => headers.map(h => String(row[h] ?? '')));
    const allRows = [headers, ...rows];

    // Calculate column widths
    const colWidths = headers.map((_, i) =>
        Math.max(...allRows.map(row => row[i].length))
    );

    // Solid box-drawing characters
    const chars = {
        topLeft: '┌', topMid: '┬', topRight: '┐',
        midLeft: '├', midMid: '┼', midRight: '┤',
        bottomLeft: '└', bottomMid: '┴', bottomRight: '┘',
        horiz: '─', vert: '│'
    };

    // Row formatters
    const formatRow = (row) =>
        chars.vert + ' ' + row.map((cell, i) => cell.padEnd(colWidths[i])).join(' ' + chars.vert + ' ') + ' ' + chars.vert;

    const makeLine = (left, mid, right) =>
        left + colWidths.map(w => chars.horiz.repeat(w + 2)).join(mid) + right;

    // Build table
    return [
        makeLine(chars.topLeft, chars.topMid, chars.topRight),
        formatRow(headers),
        makeLine(chars.midLeft, chars.midMid, chars.midRight),
        ...rows.map(formatRow),
        makeLine(chars.bottomLeft, chars.bottomMid, chars.bottomRight)
    ].join('\n');
}


function printWithSpinner(spinner, ...args) {
    const clean = (value) => {
        if (typeof value !== 'string') return value;
        return value
            .split('\n')
            .map(line => line.replace(/\r+[^\r]*$/, '').replace(/\s+$/g, ''))
            .filter(line => line.length > 0)
            .join('\n');
    };

    const wasSpinning = spinner?.isSpinning === true;
    if (wasSpinning) spinner.clear();

    const text = args.map(clean);
    if (typeof text[text.length - 1] === 'string' && text[text.length - 1].length > 0) {
        text[text.length - 1] = text[text.length - 1] + '\n';
    }
    process.stdout.write(text.join(' '));

    if (wasSpinning) spinner.start();
}

function withTitel(title, content) {

    const boxed = boxen(content, {
        title: title,
        titleAlignment: 'center',
        padding: 1,
        borderStyle: 'round',
        borderColor: 'cyan'
    });
    return boxed
}

async function resolveElementLogs(cloud, logs) {
    const lines = [];

    for (const entry of logs ?? []) {
        const trimmed = (entry?.log ?? "").trim();

        if (trimmed.startsWith("[:[:[") && trimmed.endsWith("]:]:]")) {
            const elementId = trimmed.replaceAll("[:[:[", "").replaceAll("]:]:]", "").trim();
            const subResult = await cloud.use(elementId).getLogs();

            const subLines = subResult.success ? await resolveElementLogs(cloud, subResult.logs) : [chalk.red(`✗ Failed to get logs for element: ${elementId} (${subResult?.error ?? "unknown error"})`)];

            const content = subLines.length > 0 ? subLines.join("\n") : chalk.yellow("No logs recorded for this element.");
            lines.push("\n" + withTitel(`📂 Logs: ${elementId}`, content));
            continue;
        }

        lines.push(trimmed);
    }

    return lines;
}

function printBuildSummary(result, resourceName, duration = null) {
    const hasDuration = !Util.strings.isEmpty(duration);

    console.log(`\n  ${theme.error('✗')} ${theme.secondary(resourceName)}`);
    console.log(`    ${theme.dim(hasDuration ? '├' : '└')} ${theme.error('Build failed. See logs for details.')}`);

    if (hasDuration) {
        console.log(`    ${theme.dim('└')} ${theme.dim(`duration: ${duration}s`)}`);
    }

    console.error(`\n    ${theme.dim('Debug info:')}`, result);

    if (!Util.strings.isEmpty(result?.tip)) {
        console.log(boxen(theme.secondary('Tip: ') + result.tip.trim(), {
            title: '💡 How to fix',
            titleAlignment: 'center',
            padding: 1,
            margin: {top: 1, left: 2, bottom: 1},
            borderStyle: 'round',
            borderColor: 'yellow',
            textAlignment: 'left'
        }));
    }

}

export function openURL(url) {
    const platform = process.platform;
    let command;
    if (platform === 'win32') {
        command = `start "" "${url}"`;
    } else if (platform === 'darwin') {
        command = `open "${url}"`;
    } else {
        command = `xdg-open "${url}"`;
    }
    exec(command);
}

function terminalLink(text, url) {
    if (!process.stdout.isTTY || process.env.TERM === 'dumb') return text;
    return `\x1b]8;;${url}\x1b\\${text}\x1b]8;;\x1b\\`;
}

export {
    Util,
    now,
    transaction,
    playSound,
    step,
    boxed,
    createTable,
    withTitel,
    resolveElementLogs,
    printBuildSummary,
    printWithSpinner,
    terminalLink
};