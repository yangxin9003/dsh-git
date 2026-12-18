/** Public ids and defaults shared by the client modules and the Host Config schema. */
export const NS = 'dshGit'
export const GIT_ID = '@local/dsh-git'
export const GIT_KIND = 'git'
export const GIT_VIEW_ID = 'git'
export const SETTINGS_ENTRY = 'dsh-git'
export const SETTING_DEFAULTS = Object.freeze({
  conversationTab: false,
  sidebarWorkspace: true,
  defaultFullFile: true,
  defaultDiffMode: 'split',
  defaultLayout: 'tree',
  syntaxHighlight: true,
  autoRefresh: true,
  aiCommitPrompt: '',
})
