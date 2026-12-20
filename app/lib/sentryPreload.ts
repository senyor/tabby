// Renderer preload, built as dist/sentry.js. Windows load it only when the crash reporting gate is on.
import { initSentry } from './sentry'

initSentry()
