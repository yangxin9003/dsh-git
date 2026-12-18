import { React } from '../react.js'
import { NS } from '../constants.js'

/** Git's Settings section; edits the Host Config through the shared settings form. */
export function createGitSettingsSection(ctx, settingsForm) {
  const t = ctx.locale.bind(NS)

    function SettingsRow({ title, hint, children }) {
      return (
        <div className="dg-settings-row">
          <div className="dg-settings-rowtext">
            <div className="dg-settings-rowtitle">{title}</div>
            <div className="dg-settings-rowhint">{hint}</div>
          </div>
          <div className="dg-settings-control">{children}</div>
        </div>
      )
    }

    /** A plain accessible switch matching the DSH theme tokens. */
    function SettingsSwitch({ label, checked, disabled, onChange }) {
      return (
        <button type="button" role="switch" aria-label={label} aria-checked={checked}
          className="dg-settings-switch" disabled={disabled} onClick={() => onChange(!checked)}>
          <span className="dg-settings-switch-thumb" aria-hidden="true" />
        </button>
      )
    }

    /**
     * Git's own DSH settings section. It edits the Host Config fields
     * through the shared settings form: the accepted value comes back via
     * the same mirror that feeds the panel's synced setting references.
     */
    function GitSettingsSection() {
      const [, setLocaleTick] = React.useState(0)
      React.useEffect(() => ctx.locale.subscribe(() => setLocaleTick(value => value + 1)), [])
      const subscribe = React.useCallback(listener => settingsForm.subscribe(listener), [])
      const snapshot = React.useSyncExternalStore(
        subscribe,
        () => settingsForm.getSnapshot(),
        () => settingsForm.getSnapshot(),
      )
      const [writing, setWriting] = React.useState(null)
      const [writeError, setWriteError] = React.useState(null)
      const value = snapshot.value || {}
      const storedPrompt = typeof value.aiCommitPrompt === 'string' ? value.aiCommitPrompt : ''
      const [promptDraft, setPromptDraft] = React.useState(storedPrompt)
      React.useEffect(() => { setPromptDraft(storedPrompt) }, [storedPrompt])
      const writable = snapshot.status === 'ready' && snapshot.writable === true
      const disabled = !writable || writing !== null

      const change = (field, next) => {
        setWriteError(null)
        setWriting(field)
        let pending
        try {
          pending = settingsForm.set(field, next)
        } catch (error) {
          pending = Promise.reject(error)
        }
        void Promise.resolve(pending).then((accepted) => {
          if (accepted !== true) setWriteError(t('settingsWriteFailed'))
        }, (error) => {
          setWriteError(t('settingsWriteFailed') + ' ' + ((error && error.message) || String(error)))
        }).then(() => { setWriting(current => current === field ? null : current) })
      }

      const promptDirty = promptDraft !== storedPrompt
      const savePrompt = () => {
        if (disabled || !promptDirty) return
        change('aiCommitPrompt', promptDraft)
      }
      const resetPrompt = () => {
        if (disabled) return
        setPromptDraft('')
        if (storedPrompt !== '') change('aiCommitPrompt', '')
      }

      const header = (
        <header className="dg-settings-head">
          <h2 className="dg-settings-title">{t('settingsTitle')}</h2>
          <p className="dg-settings-intro">{t('settingsIntro')}</p>
        </header>
      )
      if (snapshot.status === 'loading') {
        return <section className="dg-settings"><header className="dg-settings-head">
          <h2 className="dg-settings-title">{t('settingsTitle')}</h2>
        </header><p className="dg-settings-note">{t('settingsLoading')}</p></section>
      }
      if (snapshot.status === 'unavailable') {
        return <section className="dg-settings"><header className="dg-settings-head">
          <h2 className="dg-settings-title">{t('settingsTitle')}</h2>
        </header><p className="dg-settings-error" role="alert">{t('settingsUnavailable')}</p></section>
      }

      const currentDiffMode = value.defaultDiffMode === 'inline' || value.defaultDiffMode === 'raw'
        ? value.defaultDiffMode : 'split'
      const currentLayout = value.defaultLayout === 'flat' ? 'flat' : 'tree'
      return (
        <section className="dg-settings" data-dsh-git-settings>
          {header}
          {writeError ? <p className="dg-settings-error" role="alert">{writeError}</p> : null}
          {!writable ? <p className="dg-settings-note">{t('settingsReadOnly')}</p> : null}
          <div className="dg-settings-group">
            <h3 className="dg-settings-group-head">{t('settingsGroupEntry')}</h3>
            <SettingsRow title={t('settingConversationTab')} hint={t('settingConversationTabHint')}>
              <SettingsSwitch label={t('settingConversationTab')} checked={value.conversationTab === true}
                disabled={disabled} onChange={next => change('conversationTab', next)} />
            </SettingsRow>
            <SettingsRow title={t('settingSidebarWorkspace')} hint={t('settingSidebarWorkspaceHint')}>
              <SettingsSwitch label={t('settingSidebarWorkspace')} checked={value.sidebarWorkspace !== false}
                disabled={disabled} onChange={next => change('sidebarWorkspace', next)} />
            </SettingsRow>
          </div>
          <div className="dg-settings-group">
            <h3 className="dg-settings-group-head">{t('settingsGroupDisplay')}</h3>
            <SettingsRow title={t('settingDiffMode')} hint={t('settingDiffModeHint')}>
              <div className="dg-seg" role="group" aria-label={t('settingDiffMode')}>
                <button type="button" aria-pressed={currentDiffMode === 'split'} disabled={disabled}
                  onClick={() => change('defaultDiffMode', 'split')}>{t('split')}</button>
                <button type="button" aria-pressed={currentDiffMode === 'inline'} disabled={disabled}
                  onClick={() => change('defaultDiffMode', 'inline')}>{t('inline')}</button>
                <button type="button" aria-pressed={currentDiffMode === 'raw'} disabled={disabled}
                  onClick={() => change('defaultDiffMode', 'raw')}>{t('raw')}</button>
              </div>
            </SettingsRow>
            <SettingsRow title={t('settingFullFile')} hint={t('settingFullFileHint')}>
              <SettingsSwitch label={t('settingFullFile')} checked={value.defaultFullFile !== false}
                disabled={disabled} onChange={next => change('defaultFullFile', next)} />
            </SettingsRow>
            <SettingsRow title={t('settingSyntax')} hint={t('settingSyntaxHint')}>
              <SettingsSwitch label={t('settingSyntax')} checked={value.syntaxHighlight !== false}
                disabled={disabled} onChange={next => change('syntaxHighlight', next)} />
            </SettingsRow>
            <SettingsRow title={t('settingLayout')} hint={t('settingLayoutHint')}>
              <div className="dg-seg" role="group" aria-label={t('settingLayout')}>
                <button type="button" aria-pressed={currentLayout === 'tree'} disabled={disabled}
                  onClick={() => change('defaultLayout', 'tree')}>{t('tree')}</button>
                <button type="button" aria-pressed={currentLayout === 'flat'} disabled={disabled}
                  onClick={() => change('defaultLayout', 'flat')}>{t('flat')}</button>
              </div>
            </SettingsRow>
          </div>
          <div className="dg-settings-group">
            <h3 className="dg-settings-group-head">{t('settingsGroupBehavior')}</h3>
            <SettingsRow title={t('settingAutoRefresh')} hint={t('settingAutoRefreshHint')}>
              <SettingsSwitch label={t('settingAutoRefresh')} checked={value.autoRefresh !== false}
                disabled={disabled} onChange={next => change('autoRefresh', next)} />
            </SettingsRow>
          </div>
          <div className="dg-settings-group">
            <h3 className="dg-settings-group-head">{t('settingsGroupAiCommit')}</h3>
            <div className="dg-settings-row dg-settings-row--prompt">
              <div className="dg-settings-rowtext">
                <div className="dg-settings-rowtitle">{t('settingAiCommitPrompt')}</div>
                <div className="dg-settings-rowhint">{t('settingAiCommitPromptHint')}</div>
              </div>
              <textarea className="dg-settings-textarea" rows={7} spellCheck={false}
                maxLength={20000}
                aria-label={t('settingAiCommitPrompt')}
                placeholder={t('aiCommitPrompt')}
                value={promptDraft}
                disabled={disabled}
                onChange={event => setPromptDraft(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                    event.preventDefault()
                    savePrompt()
                  }
                }} />
              <div className="dg-settings-promptactions">
                <button type="button" className="dg-btn" disabled={disabled || (!storedPrompt && !promptDraft)}
                  onClick={resetPrompt}>{t('aiCommitPromptReset')}</button>
                <button type="button" className="dg-btn dg-btn-primary" disabled={disabled || !promptDirty}
                  onClick={savePrompt}>
                  {writing === 'aiCommitPrompt' ? t('aiCommitPromptSaving') : t('aiCommitPromptSave')}
                </button>
              </div>
            </div>
          </div>
        </section>
      )
    }
  return GitSettingsSection
}
