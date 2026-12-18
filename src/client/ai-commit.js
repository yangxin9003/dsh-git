/**
 * Resolve the instruction sent by the AI commit button.
 * An empty custom prompt falls back to the localized built-in prompt.
 * `{count}` expands to the number of currently staged files.
 *
 * @param {unknown} customPrompt - value stored in the aiCommitPrompt setting.
 * @param {string} fallbackPrompt - localized built-in prompt template.
 * @param {number} count - currently staged file count.
 * @returns {string}
 */
export function resolveAiCommitPrompt(customPrompt, fallbackPrompt, count) {
  const custom = typeof customPrompt === 'string' ? customPrompt.trim() : ''
  return (custom || fallbackPrompt).replace(/\{count\}/g, String(count))
}
