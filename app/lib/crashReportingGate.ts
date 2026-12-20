/* eslint-disable */
// Generated from crashReporting.auto.md by the Shalyto enforcer (`enforcer sync crashReporting.auto.md`); the region between BEGIN and END is regenerated.
// @automaton Gate
// Model in plain words: crashReporting.auto.md. Edit that file, or this code, then run: enforcer sync
// @model crashReporting.auto.md
// @form switch
// @states Unresolved Enabled Disabled
// @initial Unresolved
// @events configLoaded
// @runtime check
// @unhandled error
// @terminal Enabled Disabled
// @outputs sentry preload
// @state Unresolved: sentry=false preload=false
// @state Enabled:    sentry=true preload=true
// @state Disabled:   sentry=false preload=false
// Unresolved -- configLoaded [optedIn()] --> Enabled
// Unresolved -- configLoaded [!optedIn()] --> Disabled
// @fingerprint model=c7f4e52d6e03 code=a71d498bc000
// @end

// BEGIN automaton Gate
export type GateState = "Unresolved" | "Enabled" | "Disabled";
export type GateEvent = "configLoaded";

export class Gate {
  static readonly STATES: readonly GateState[] = ["Unresolved", "Enabled", "Disabled"];
  static readonly EVENTS: readonly GateEvent[] = ["configLoaded"];
  state: GateState;
  sentry: boolean;
  preload: boolean;

  constructor() {
    this.state = "Unresolved";
    this.sentry = false;
    this.preload = false;
  }

  step(e: GateEvent): void {
    const old = this.state;
    this._rtBegin(e);
    switch (this.state as GateState) {
      case "Unresolved":
        switch (e) {
          case "configLoaded":
            if (optedIn()) {
                this.state = "Enabled";
            } else if (!optedIn()) {
                this.state = "Disabled";
            }
            break;
        }
        break;
      case "Enabled":
        break;
      case "Disabled":
        break;
    }
    switch (this.state as GateState) {
      case "Unresolved":
        this.sentry = false;
        this.preload = false;
        break;
      case "Enabled":
        this.sentry = true;
        this.preload = true;
        break;
      case "Disabled":
        this.sentry = false;
        this.preload = false;
        break;
    }
    this._rtEnd(e, old);
  }

  _rtLog(s: string): void {
    console.error(new Date().toISOString().slice(11, 23) + s);
  }

  _rtBegin(e: GateEvent): void {
    const s: GateState = this.state;
    if (!(s === "Unresolved" || s === "Enabled" || s === "Disabled")) throw new Error("Gate: unknown state " + s);
    if (!(e === "configLoaded")) throw new Error("Gate: unknown event " + e);
    if ((s === "Unresolved" && (this.sentry !== false || this.preload !== false)) || (s === "Enabled" && (this.sentry !== true || this.preload !== true)) || (s === "Disabled" && (this.sentry !== false || this.preload !== false))) throw new Error("Gate: outputs differ from the row of state " + s);
    if (!((s === "Unresolved" && e === "configLoaded"))) throw new Error("Gate: event " + e + " has no arc in state " + s);
  }

  _rtEnd(e: GateEvent, old: GateState): void {
    void e;
    void old;
  }
}
// END automaton Gate

/** What the crash reporting gate decided for this launch. */
export interface CrashReportingDecision {
    /** Initialise Sentry in the main process (this calls Electron crashReporter.start, which spawns chrome_crashpad_handler). */
    sentry: boolean
    /** Load the Sentry preload into renderer windows. */
    preload: boolean
}

let loadedConfig: any = undefined

/** Guard `opted in`: crash reporting runs only when config.yaml sets `crashReporting.enabled: true`. */
function optedIn (): boolean {
    return loadedConfig?.crashReporting?.enabled === true
}

/**
 * Runs the gate on the raw config read at startup.
 * @param config raw config.yaml content, or undefined when it could not be read
 * @returns the decision, off unless the user opted in
 */
export function resolveCrashReporting (config: any): CrashReportingDecision {
    loadedConfig = config
    try {
        const gate = new Gate()
        gate.step('configLoaded')
        return { sentry: gate.sentry, preload: gate.preload }
    } finally {
        loadedConfig = undefined
    }
}
