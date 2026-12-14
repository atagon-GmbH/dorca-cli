declare const Util: {
    unique: {
        newId: (size: any) => string;
        newInternalId: () => string;
        newGlobalId: () => string;
        newObjectId: (objectName: any) => string;
        animalName: () => string;
    };
    time: {
        sleep: (ms: any) => Promise<any>;
        now: () => number;
        addDays: (time: any, numberOfDays?: number) => any;
        subDays: (time: any, numberOfDays?: number) => number;
        addHours: (time: any, numberOfHours?: number) => any;
        subHours: (time: any, numberOfHours?: number) => number;
        addMinutes: (time: any, numberOfMinutes?: number) => any;
        subMinutes: (time: any, numberOfMinutes?: number) => number;
        asMinutes: (time: any) => number;
        timeout: (promise: any, timeout: any, fallback: any, callback: any) => Promise<any>;
        runDelayed: (callback: any, inSec: any) => NodeJS.Timeout;
        runInterval: (callback: any, inSec: any) => NodeJS.Timeout;
    };
    strings: {
        isUndefined: (value: any) => boolean;
        isEmpty: (value: any) => boolean;
    };
};
export declare const theme: {
    primary: import("chalk").ChalkInstance;
    secondary: import("chalk").ChalkInstance;
    dim: import("chalk").ChalkInstance;
    success: import("chalk").ChalkInstance;
    error: import("chalk").ChalkInstance;
    link: import("chalk").ChalkInstance;
};
declare function now(): number;
declare function transaction(callback: any): Promise<any>;
declare function step(name: any, callback: any, validate: any, error: any): Promise<any>;
declare function playSound(name: any): void;
declare const boxed: (title: any) => void;
declare function createTable(data: any, columns?: any): string;
declare function withTitel(title: any, content: any): string;
declare function printBuildSummary(result: any, resourceName: any, options?: any): void;
declare function terminalLink(text: any, url: any): string;
export declare function openURL(url: any): void;
export { Util, now, transaction, playSound, step, boxed, createTable, withTitel, printBuildSummary, terminalLink };
