import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isCrashReportingEnabled } from '../lib/crashReporting.ts'

describe('crash reporting setting', () => {
    it('is on for an empty or unreadable config', () => {
        assert.equal(isCrashReportingEnabled({}), true)
        assert.equal(isCrashReportingEnabled(undefined), true)
    })

    it('is off only when crashReporting.enabled is false', () => {
        assert.equal(isCrashReportingEnabled({ crashReporting: { enabled: false } }), false)
        assert.equal(isCrashReportingEnabled({ crashReporting: { enabled: true } }), true)
        assert.equal(isCrashReportingEnabled({ crashReporting: { enabled: 'no' } }), true)
    })
})
