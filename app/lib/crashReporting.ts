/**
 * Whether crash reporting (Sentry and chrome_crashpad_handler) runs this launch.
 * @param config raw config.yaml content, or undefined when it could not be read
 * @returns false only when the config sets crashReporting.enabled to false
 */
export function isCrashReportingEnabled (config: any): boolean {
    return config?.crashReporting?.enabled !== false
}
