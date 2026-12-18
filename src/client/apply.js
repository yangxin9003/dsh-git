/** Client-side composition: settings, sidebar entry, conversation view and settings section. */

import { NS, GIT_ID, GIT_KIND, GIT_VIEW_ID, SETTINGS_ENTRY } from './constants.js'
import { makeSettingRefs, whileEnabled } from './settings.js'
import { CSS } from './styles.js'
import { zh, en } from './locales.js'
import { GitIcon } from './components/icons.jsx'
import { createGitBody } from './components/git-body.jsx'
import { createGitView } from './components/git-view.jsx'
import { createGitSettingsSection } from './components/settings-section.jsx'

export const inject = ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight', 'configForms', 'sessions']

/**
 * Register the Git plugin's browser UI.
 * @param {any} ctx - client plugin context.
 * @param {any} config - Host-synced volatile setting references.
 */
export function apply(ctx, config) {
  const settingRefs = makeSettingRefs(config)
  const settingsForm = ctx.configForms.get(SETTINGS_ENTRY)
  const GitBody = createGitBody(ctx, settingRefs, settingsForm)
  const GitView = createGitView(ctx, GitBody)
  const GitSettingsSection = createGitSettingsSection(ctx, settingsForm)
  const t = ctx.locale.bind(NS)
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-git: dictionaries')
  ctx.effect(() => {
    const style = document.createElement('style')
    style.setAttribute('data-dsh-git', '')
    style.textContent = CSS
    document.head.appendChild(style)
    return () => style.remove()
  }, 'dsh-git: styles')
  const watch = (key, register) => whileEnabled(
    () => settingRefs[key].get() === true,
    settingRefs[key].subscribe,
    register,
  )
  ctx.effect(() => watch('sidebarWorkspace', () => {
    const disposeType = ctx.sidebarRightTabs.register({
      id: GIT_ID,
      kind: GIT_KIND,
      keepMounted: true,
      title: () => t('title'),
      guide: [{
        id: 'git',
        order: 15,
        title: () => t('guideTitle'),
        description: () => t('guideDescription'),
        icon: GitIcon,
      }],
    })
    const disposeBody = ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
      name: 'sidebar.right.pane.tab', key: GIT_ID, locale: NS,
    }, GitBody))
    return () => {
      disposeBody()
      disposeType()
    }
  }), 'dsh-git: sidebar workspace')
  ctx.effect(() => watch('conversationTab', () => ctx.slots.inject('conversation.view', () => ctx.slots.register({
    name: 'conversation.view',
    id: GIT_VIEW_ID,
    order: 20,
    locale: NS,
    label: () => t('title'),
  }, GitView))), 'dsh-git: conversation view')
  ctx.effect(() => ctx.configForms.whileServed([SETTINGS_ENTRY], () => ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: SETTINGS_ENTRY,
    order: 30,
    locale: NS,
    label: () => t('settingsTitle'),
  }, GitSettingsSection))), 'dsh-git: settings section')
  ctx.effect(() => ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
    name: 'settings.section.icon',
    id: SETTINGS_ENTRY,
    locale: NS,
  }, GitIcon)), 'dsh-git: settings section icon')
}
