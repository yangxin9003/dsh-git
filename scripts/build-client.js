#!/usr/bin/env node
/**
 * Regenerate client.js from src/client.jsx.
 *
 * Uses esbuild from ESBUILD_BIN, a local node_modules, or PATH. Install it
 * separately, for example: `npm install --prefix /tmp/dsh-git-build esbuild`.
 */
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const candidates = [
  process.env.ESBUILD_BIN,
  path.join(root, 'node_modules', '.bin', 'esbuild'),
  '/tmp/dsh-git-build/node_modules/.bin/esbuild',
  'esbuild',
].filter(Boolean)
const binary = candidates.find(candidate => candidate === 'esbuild' || existsSync(candidate))
if (!binary) {
  console.error('esbuild not found; set ESBUILD_BIN or install esbuild.')
  process.exit(1)
}
try {
  execFileSync(binary, [
    path.join(root, 'src', 'client.jsx'),
    '--outfile=' + path.join(root, 'client.js'),
    '--bundle',
    '--format=iife',
    '--external:react',
    '--log-level=warning',
  ], { cwd: root, stdio: 'inherit' })
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
