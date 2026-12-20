import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { resolveCrashReporting } from '../lib/crashReportingGate.ts'

const repoFile = (relative: string): string => readFileSync(new URL(`../../${relative}`, import.meta.url), 'utf8')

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

    it('main process does not start Sentry as an import side effect', () => {
        assert.doesNotMatch(repoFile('app/lib/index.ts'), /^import '\.\/sentry'$/m)
    })
})

describe('reporter defaults keep upstream behavior', () => {
    const defaults = repoFile('tabby-core/src/configDefaults.yaml')

    for (const key of ['enableAnalytics', 'enableAutomaticUpdates']) {
        it(`${key} defaults to true`, () => {
            assert.match(defaults, new RegExp(`^${key}: true$`, 'm'))
        })
    }

    it('crashReporting.enabled defaults to true', () => {
        assert.match(defaults, /^crashReporting:\n {2}enabled: true$/m)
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
