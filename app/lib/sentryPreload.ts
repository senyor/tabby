// Renderer preload, built as dist/sentry.js. Windows load it only when crash reporting is enabled.
import { initSentry } from './sentry'

initSentry()
