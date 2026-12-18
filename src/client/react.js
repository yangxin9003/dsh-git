/**
 * Late-bound React access for split modules.
 *
 * The DSH ModuleLoader hands the real React implementation to this bundle's
 * factory through its `require` parameter. Imported ES modules are evaluated
 * before that factory runs, so they read React lazily through this proxy after
 * the entry calls installReact().
 */
let implementation

export function installReact(value) {
  implementation = value
}

export const React = new Proxy({}, {
  get(_target, property) {
    if (implementation === undefined) throw new Error('React has not been installed by the client entry')
    return Reflect.get(implementation, property)
  },
})
