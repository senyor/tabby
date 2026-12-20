/**
 * @param config raw config.yaml content, as the main process reads it (no defaults merged)
 * @returns enableCrashReporting, on when it is not set
 */
export function isCrashReportingEnabled (config: any): boolean {
    return config?.enableCrashReporting ?? true
}
