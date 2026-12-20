import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isCrashReportingEnabled } from '../lib/crashReporting.ts'

describe('enableCrashReporting', () => {
    it('is on when the option is missing or the config could not be read', () => {
        assert.equal(isCrashReportingEnabled({}), true)
        assert.equal(isCrashReportingEnabled(undefined), true)
    })

    it('follows the option when it is set', () => {
        assert.equal(isCrashReportingEnabled({ enableCrashReporting: false }), false)
        assert.equal(isCrashReportingEnabled({ enableCrashReporting: true }), true)
    })
})
