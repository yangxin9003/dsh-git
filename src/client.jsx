/**
 * Browser entry for the Git workspace bundle.
 *
 * The implementation lives under `src/client/` by responsibility: pure diff,
 * file-tree, timeline, highlight and markdown helpers; React components for
 * the Git panel, its sidebar/conversation occurrences and the settings page;
 * and the small plugin composition in `apply.js`. This file only registers the
 * DSH ModuleLoader factory and exposes the pure helpers for tests.
 */
import { installReact } from './client/react.js'
import { apply, inject } from './client/apply.js'
import { parseUnifiedDiff, splitDiffHunks, diffCharSegments, buildDiffMinimap } from './client/diff.js'
import { buildFileTree, collectFilesUnder, letterOf } from './client/file-tree.js'
import { buildCommitGraph, flattenCommitFileRows, visibleIndexRange } from './client/timeline.js'
import {
  languageForPath, languageForHint, highlightCodeLines, highlightDiffLines, mergeHighlightSegments,
} from './client/highlight.js'
import { renderMarkdown, mdInline } from './client/markdown.jsx'
import { makeSettingRefs, whileEnabled } from './client/settings.js'
import { baseName, dirName, extName } from './client/path-utils.js'

window.__ModuleLoader__.load({
  id: '@local/dsh-git',
  factory(require) {
    installReact(require('react'))
    return {
      inject,
      apply,
      __test: {
        parseUnifiedDiff,
        splitDiffHunks,
        diffCharSegments,
        buildDiffMinimap,
        buildFileTree,
        collectFilesUnder,
        buildCommitGraph,
        flattenCommitFileRows,
        visibleIndexRange,
        languageForPath,
        languageForHint,
        highlightCodeLines,
        highlightDiffLines,
        mergeHighlightSegments,
        renderMarkdown,
        mdInline,
        letterOf,
        makeSettingRefs,
        whileEnabled,
        baseName,
        dirName,
        extName,
      },
    }
  },
})
