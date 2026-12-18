/* --------------------------------------------------------------------- */
/* Small utilities                                                        */
/* --------------------------------------------------------------------- */

export function baseName(filePath) {
  const index = filePath.lastIndexOf('/')
  return index < 0 ? filePath : filePath.slice(index + 1)
}

export function dirName(filePath) {
  const index = filePath.lastIndexOf('/')
  return index < 0 ? '' : filePath.slice(0, index)
}

export function extName(filePath) {
  const name = baseName(filePath)
  const index = name.lastIndexOf('.')
  return index <= 0 ? '' : name.slice(index).toLowerCase()
}

export const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.ico', '.avif', '.svg'])
export const MD_EXT = new Set(['.md', '.markdown', '.mdx'])

export function clampShare(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function readShare(key, fallback) {
  try {
    const value = Number(localStorage.getItem(key))
    return Number.isFinite(value) && value > 0 && value < 1 ? value : fallback
  } catch { return fallback }
}
