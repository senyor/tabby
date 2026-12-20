import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { resolveCrashReporting } from '../lib/crashReportingGate.ts'

describe('crash reporting gate', () => {
    it('is on for an empty config, as upstream Tabby', () => {
        assert.deepEqual(resolveCrashReporting({}), { sentry: true, preload: true })
    })

    it('is on when the config could not be read', () => {
        assert.deepEqual(resolveCrashReporting(undefined), { sentry: true, preload: true })
    })

    it('is on unless crashReporting.enabled is exactly false', () => {
        assert.deepEqual(resolveCrashReporting({ crashReporting: { enabled: 'no' } }), { sentry: true, preload: true })
        assert.deepEqual(resolveCrashReporting({ crashReporting: { enabled: true } }), { sentry: true, preload: true })
    })

    it('is off when crashReporting.enabled is false, so Sentry and chrome_crashpad_handler never start', () => {
        assert.deepEqual(resolveCrashReporting({ crashReporting: { enabled: false } }), { sentry: false, preload: false })
    })
})
