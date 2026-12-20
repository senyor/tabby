const SENTRY_DSN = 'https://4717a0a7ee0b4429bd3a0f06c3d7eec3@sentry.io/181876'

/**
 * Starts Sentry in the current process. In the main process this also calls Electron
 * crashReporter.start, which spawns chrome_crashpad_handler. Call it only when the
 * crash reporting gate (crashReportingGate.ts) allows it.
 */
export function initSentry (): void {
    if (process.env.TABBY_DEV) {
        return
    }
    const { init } = String(process.type) === 'main' ? require('@sentry/electron/dist/main') : require('@sentry/electron/dist/renderer')

    let release = null
    try {
        release = require('electron').app.getVersion()
    } catch {
        release = require('@electron/remote').app.getVersion()
    }

    init({
        dsn: SENTRY_DSN,
        release,
        integrations (integrations) {
            return integrations.filter(integration => integration.name !== 'Breadcrumbs')
        },
    })
}
