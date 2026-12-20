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

describe('crash reporting settings toggle', () => {
    it('binds the same config key the main process reads', () => {
        assert.match(repoFile('tabby-settings/src/components/settingsTab.component.pug'), /\[\(ngModel\)\]='config\.store\.crashReporting\.enabled'/)
    })

    it('has its label in every translated locale', () => {
        const locales = ['af-ZA', 'bg-BG', 'cs-CZ', 'da-DK', 'de-DE', 'en-GB', 'es-ES', 'fr-FR', 'hr-HR', 'id-ID', 'it-IT', 'ja-JP', 'ko-KR', 'pl-PL', 'pt-BR', 'pt-PT', 'ru-RU', 'sr-SP', 'sv-SE', 'tr-TR', 'uk-UA', 'zh-CN', 'zh-TW']
        for (const locale of locales) {
            assert.match(repoFile(`locale/${locale}.po`), /msgid "Enable crash reporting"\nmsgstr "[^"]+"/, locale)
        }
    })
})
