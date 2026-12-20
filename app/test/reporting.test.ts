import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { resolveCrashReporting } from '../lib/crashReportingGate.ts'

const repoFile = (relative: string): string => readFileSync(new URL(`../../${relative}`, import.meta.url), 'utf8')

describe('crash reporting gate', () => {
    it('is off for an empty config, so Sentry and chrome_crashpad_handler never start', () => {
        assert.deepEqual(resolveCrashReporting({}), { sentry: false, preload: false })
    })

    it('is off when the config could not be read', () => {
        assert.deepEqual(resolveCrashReporting(undefined), { sentry: false, preload: false })
    })

    it('is off unless crashReporting.enabled is exactly true', () => {
        assert.deepEqual(resolveCrashReporting({ crashReporting: { enabled: 'yes' } }), { sentry: false, preload: false })
        assert.deepEqual(resolveCrashReporting({ crashReporting: { enabled: false } }), { sentry: false, preload: false })
    })

    it('is on when crashReporting.enabled is true', () => {
        assert.deepEqual(resolveCrashReporting({ crashReporting: { enabled: true } }), { sentry: true, preload: true })
    })

    it('main process does not start Sentry as an import side effect', () => {
        assert.doesNotMatch(repoFile('app/lib/index.ts'), /^import '\.\/sentry'$/m)
    })
})

describe('reporter defaults', () => {
    const defaults = repoFile('tabby-core/src/configDefaults.yaml')

    for (const key of ['enableAnalytics', 'enableAutomaticUpdates']) {
        it(`${key} defaults to false`, () => {
            assert.match(defaults, new RegExp(`^${key}: false$`, 'm'))
        })
    }

    it('crashReporting.enabled defaults to false', () => {
        assert.match(defaults, /^crashReporting:\n {2}enabled: false$/m)
    })
})
