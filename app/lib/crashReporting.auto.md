# crashReporting

Startup gate for Sentry crash reporting in the Electron main process.

Domain (one bounded context, "reporting"):
- Reporter: code that sends data about this install to a third party. Crash reporting is one reporter; Mixpanel analytics (`enableAnalytics`) and update checks (`enableAutomaticUpdates`) are the others, each with its own config key, all `false` by default.
- Opt-in: the user's `crashReporting.enabled: true` in config.yaml. Nothing else turns crash reporting on.
- Invariant: without opt-in, Sentry is not initialised in the main process, so Electron `crashReporter.start` is never called and `chrome_crashpad_handler` never starts; windows get no Sentry preload, so renderer errors are not sent either.
- The decision is made once per launch from the config read at startup; main and renderer follow the same decision until restart.

## Automaton: gate

- target: `crashReportingGate.ts`
- states: unresolved, enabled, disabled
- initial: unresolved
- events: config loaded
- runtime: check
- unhandled: error
- terminal: enabled, disabled

### Outputs

| state | sentry:bool | preload:bool |
|---|---|---|
| unresolved | false | false |
| enabled | true | true |
| disabled | false | false |

### Transitions

| from | event | condition | to | actions |
|---|---|---|---|---|
| unresolved | config loaded | opted in | enabled |  |
| unresolved | config loaded | not opted in | disabled |  |
