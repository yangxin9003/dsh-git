/* --------------------------------------------------------------------- */
/* File tree                                                              */
/* --------------------------------------------------------------------- */

export function buildFileTree(items) {
  const root = { name: '', path: '', dirs: new Map(), files: [] }
  for (const file of items) {
    const parts = file.path.split('/')
    let node = root
    let prefix = ''
    for (let i = 0; i < parts.length - 1; i += 1) {
      prefix = prefix ? `${prefix}/${parts[i]}` : parts[i]
      let child = node.dirs.get(parts[i])
      if (!child) {
        child = { name: parts[i], path: prefix, dirs: new Map(), files: [] }
        node.dirs.set(parts[i], child)
      }
      node = child
    }
    node.files.push({ file, name: parts[parts.length - 1] })
  }
  for (const child of root.dirs.values()) compactFileTree(child)
  return root
}

/**
 * VS Code-style compact folders: a directory that owns a single child
 * directory and no files joins that child's name (`a/b/c`); a directory
 * that ends up with a single file and no subdirectories is drawn as one
 * file row (`a/b/c/file.txt`).
 */
export function compactFileTree(node) {
  while (node.dirs.size === 1 && node.files.length === 0) {
    const child = node.dirs.values().next().value
    node.name = node.name ? `${node.name}/${child.name}` : child.name
    node.path = child.path
    node.dirs = child.dirs
    node.files = child.files
  }
  for (const child of node.dirs.values()) compactFileTree(child)
  if (node.dirs.size === 0 && node.files.length === 1) node.singleFile = node.files[0]
  return node
}

export function letterOf(file, kind) {
  if (file.status) return file.status
  if (file.conflict) return 'U'
  if (kind === 'staged') return file.index !== '.' ? file.index : 'M'
  return file.worktree === '?' ? 'U' : (file.worktree !== '.' ? file.worktree : 'M')
}

/** Every changed file in a folder subtree, for folder-level stage/unstage actions. */
export function collectFilesUnder(node) {
  const files = node.files.map(item => item.file)
  for (const child of node.dirs.values()) files.push(...collectFilesUnder(child))
  return files
}
