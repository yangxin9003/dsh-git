import { SETTING_DEFAULTS } from './constants.js'

export function makeSettingRefs(config) {
  const refs = {}
  for (const [key, fallback] of Object.entries(SETTING_DEFAULTS)) {
    const field = config && config[key]
    if (field && typeof field.get === 'function' && typeof field.subscribe === 'function') {
      refs[key] = {
        get: () => {
          const value = field.get()
          return value === undefined || value === null ? fallback : value
        },
        subscribe: (listener) => field.subscribe(listener),
      }
    } else {
      refs[key] = { get: () => fallback, subscribe: () => () => {} }
    }
  }
  return refs
}

/**
 * Keep one contribution alive exactly while its setting is true.
 * @param {() => unknown} read
 * @param {(listener: () => void) => () => void} subscribe
 * @param {() => () => void} register
 * @returns {() => void}
 */
export function whileEnabled(read, subscribe, register) {
  let dispose
  const sync = () => {
    const enabled = read() === true
    if (enabled === (dispose !== undefined)) return
    if (enabled) {
      dispose = register()
      return
    }
    const stop = dispose
    dispose = undefined
    if (typeof stop === 'function') stop()
  }
  const unsubscribe = subscribe(sync)
  sync()
  return () => {
    unsubscribe()
    const stop = dispose
    dispose = undefined
    if (typeof stop === 'function') stop()
  }
}
