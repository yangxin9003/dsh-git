/** Git panel and settings-section styles, injected once by apply(). */
export const CSS = `
.dg-viewhost { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; width: 100%; max-width: 1280px; margin: 0 auto; overflow: hidden; }
.dg-viewhost > .dg-root { flex: 1 1 auto; height: auto; }
.dg-settings { display: flex; flex-direction: column; gap: 24px; max-width: 720px; color: var(--dsw-alias-label-primary); font-size: var(--dsh-content-font-size-secondary, 13px); line-height: 1.5; }
.dg-settings *, .dg-settings *::before, .dg-settings *::after { box-sizing: border-box; }
.dg-settings-head { display: flex; flex-direction: column; gap: 4px; }
.dg-settings-title { margin: 0; font-size: 16px; font-weight: 500; line-height: 24px; }
.dg-settings-intro { margin: 0; font-size: 14px; color: var(--dsw-alias-label-tertiary); line-height: 22px; }
.dg-settings-group { display: flex; flex-direction: column; }
.dg-settings-group-head { margin: 0 0 4px; font-size: 12px; font-weight: 500; color: var(--dsw-alias-label-tertiary); }
.dg-settings-row { display: flex; align-items: flex-start; gap: 20px; padding: 14px 0; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.dg-settings-row:last-child { border-bottom: 0; padding-bottom: 0; }
.dg-settings-rowtext { flex: 1 1 auto; min-width: 0; }
.dg-settings-rowtitle { font-size: 14px; font-weight: 500; line-height: 22px; }
.dg-settings-rowhint { margin-top: 2px; font-size: 13px; color: var(--dsw-alias-label-tertiary); line-height: 20px; }
.dg-settings-control { flex: none; display: flex; align-items: center; min-height: 24px; }
.dg-settings-switch { display: inline-flex; align-items: center; flex: none; width: 36px; height: 20px; padding: 2px; border: 0; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-border-l3); cursor: pointer; transition: background 0.15s ease; }
.dg-settings-switch-thumb { display: block; width: 16px; height: 16px; border-radius: 50%; corner-shape: round; background: var(--dsw-alias-label-primary-foreground); transition: transform 0.12s ease; }
.dg-settings-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary); }
.dg-settings-switch[aria-checked="true"] .dg-settings-switch-thumb { transform: translateX(16px); }
.dg-settings-switch[aria-checked="false"] .dg-settings-switch-thumb { background: var(--dsw-alias-switch-thumb); }
.dg-settings-switch:disabled { opacity: 0.45; cursor: default; }
.dg-settings-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dg-settings-note { margin: 0; font-size: 13px; color: var(--dsw-alias-label-tertiary); line-height: 20px; }
.dg-settings-error { margin: 0; font-size: 13px; color: var(--dsw-alias-state-error-primary); line-height: 20px; }
.dg-settings-row--prompt { flex-direction: column; align-items: stretch; gap: 8px; }
.dg-settings-textarea { display: block; width: 100%; min-height: 140px; padding: 8px 10px; resize: vertical; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace; font-size: 12px; line-height: 1.5; outline: none; }
.dg-settings-textarea::placeholder { color: var(--dsw-alias-label-tertiary); opacity: 0.78; }
.dg-settings-textarea:focus { border-color: var(--dsw-alias-brand-primary); }
.dg-settings-textarea:disabled { opacity: 0.55; cursor: default; }
.dg-settings-promptactions { display: flex; justify-content: flex-end; align-items: center; gap: 8px; }
.dg-root {
  --dg-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 1.5;
}
.dg-root *, .dg-root *::before, .dg-root *::after { box-sizing: border-box; }
.dg-root :where(button, input, textarea) { font: inherit; color: inherit; }
.dg-svg { width: 16px; height: 16px; display: block; flex: none; }
.dg-spacer { flex: 1 1 auto; min-width: 0; }

.dg-head {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px 8px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
  position: relative;
  z-index: 4;
}
.dg-head-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dg-heading { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 13px; flex: none; }
.dg-repo { min-width: 0; flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dg-busy { flex: none; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-iconbtn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 26px; padding: 0; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; flex: none;
}
.dg-iconbtn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dg-iconbtn:disabled { opacity: 0.4; cursor: default; }

.dg-sync-row { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; min-width: 0; }
.dg-branch-wrap { position: relative; }
.dg-branch-btn {
  display: inline-flex; align-items: center; gap: 4px; max-width: 210px;
  padding: 3px 6px; border: 0; border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2); cursor: pointer; font-size: 12px; font-weight: 500;
}
.dg-branch-btn:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dg-branch-btn .dg-svg { width: 13px; height: 13px; }
.dg-branch-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dg-branch-icon { color: var(--dsw-alias-label-secondary); }
.dg-ahead { color: var(--dsw-alias-state-success-primary); font-size: 11px; white-space: nowrap; }
.dg-behind { color: var(--dsw-alias-state-warn-label); font-size: 11px; white-space: nowrap; }
.dg-upstream { min-width: 0; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-btn-row { display: flex; gap: 2px; margin-left: auto; flex-wrap: wrap; }
.dg-btn {
  display: inline-flex; align-items: center; gap: 4px;
  height: 24px; padding: 0 7px; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  font-size: 12px; cursor: pointer; white-space: nowrap; flex: none;
}
.dg-btn .dg-svg { width: 14px; height: 14px; }
.dg-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dg-btn:disabled { opacity: 0.42; cursor: default; }
.dg-btn-primary { background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary)); color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-label-on-color, #fff)); }
.dg-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-brand-primary)); color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-label-on-color, #fff)); }
.dg-btn-ai { border: 0.5px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-primary); }
.dg-btn-danger { color: var(--dsw-alias-state-error-primary); }
.dg-btn-danger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-danger); color: var(--dsw-alias-state-error-primary); }
.dg-textbtn {
  height: 20px; padding: 0 5px; border: 0; border-radius: 4px; background: transparent;
  color: var(--dsw-alias-label-secondary); font-size: 11px; cursor: pointer; white-space: nowrap;
}
.dg-textbtn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dg-textbtn:disabled { opacity: 0.42; cursor: default; }

.dg-menu {
  position: absolute; top: calc(100% + 4px); left: 0; z-index: 30;
  width: 270px; max-width: calc(100vw - 24px);
  padding: 6px; border-radius: 8px;
  background: var(--dsw-alias-bg-overlay); border: 0.5px solid var(--dsw-alias-border-l3);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
}
.dg-menu-title { padding: 3px 6px 5px; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dg-menu-list { display: flex; flex-direction: column; max-height: 230px; overflow: auto; }
.dg-menu-item {
  display: flex; align-items: center; gap: 5px; width: 100%; padding: 4px 6px;
  border: 0; border-radius: 5px; background: transparent; text-align: left; cursor: pointer; font-size: 12px;
}
.dg-menu-item:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dg-menu-check { flex: none; width: 12px; color: var(--dsw-alias-brand-primary); }
.dg-menu-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.dg-menu-up { margin-left: auto; flex: none; max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-menu-empty { padding: 8px 6px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.dg-newbranch { display: flex; gap: 4px; align-items: center; padding-top: 6px; margin-top: 6px; border-top: 0.5px solid var(--dsw-alias-border-l1); }
.dg-input {
  flex: 1 1 auto; min-width: 0; height: 24px; padding: 0 6px;
  border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 5px;
  background: var(--dsw-alias-bg-layer-1); font-size: 12px; outline: none;
}
.dg-input:focus { border-color: var(--dsw-alias-brand-primary); }

.dg-flash { display: flex; align-items: flex-start; gap: 6px; margin: 6px 12px 0; padding: 6px 8px; border-radius: 6px; font-size: 12px; line-height: 1.45; }
.dg-flash-body { flex: 1 1 auto; min-width: 0; }
.dg-flash-heading { font-weight: 600; margin-bottom: 2px; }
.dg-flash-text { display: block; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; max-height: 180px; overflow: auto; }
.dg-flash--error { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); }
.dg-flash--ok { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent); color: var(--dsw-alias-state-success-primary); }
.dg-flash-close { flex: none; display: inline-flex; padding: 0; border: 0; background: transparent; cursor: pointer; opacity: 0.7; color: inherit; }
.dg-flash-close:hover { opacity: 1; }
.dg-flash-close .dg-svg { width: 12px; height: 12px; }

.dg-workspace { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; overflow: hidden; }
.dg-listpane, .dg-detailpane { flex: 1 1 0; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dg-hsplit, .dg-vsplit { flex: none; position: relative; z-index: 3; touch-action: none; }
.dg-hsplit { width: 5px; cursor: col-resize; }
.dg-vsplit { height: 5px; cursor: row-resize; }
.dg-hsplit::after, .dg-vsplit::after { content: ''; position: absolute; background: var(--dsw-alias-border-l1); transition: background 0.12s ease; }
.dg-hsplit::after { top: 0; bottom: 0; left: 2px; width: 1px; }
.dg-vsplit::after { left: 0; right: 0; top: 2px; height: 1px; }
.dg-hsplit:hover::after, .dg-vsplit:hover::after, .dg-hsplit:focus-visible::after, .dg-vsplit:focus-visible::after { background: var(--dsw-alias-brand-primary); }
.dg-hsplit:focus-visible, .dg-vsplit:focus-visible { outline: none; }
.dg-body { flex: 1 1 0; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dg-pane { flex: 1 1 0; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dg-pane--collapsed { flex: 0 0 auto; }
.dg-panehead { flex: none; display: flex; align-items: center; gap: 6px; padding: 5px 8px 4px 10px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 600; }
.dg-timelinepane { border-top: 0.5px solid var(--dsw-alias-border-l1); }
.dg-tl-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; }
.dg-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 2px 0 14px; }
.dg-seg { display: inline-flex; align-items: center; padding: 2px; gap: 1px; border-radius: 7px; background: var(--dsw-alias-bg-layer-2); }
.dg-seg button {
  height: 22px; padding: 0 8px; border: 0; border-radius: 5px; background: transparent;
  color: var(--dsw-alias-label-secondary); font-size: 11px; cursor: pointer; white-space: nowrap;
}
.dg-seg button[aria-pressed="true"] { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-weight: 500; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12); }
.dg-seg button:disabled { opacity: 0.42; cursor: default; }

.dg-toggle {
  display: inline-flex; align-items: center; height: 24px; padding: 0 8px; flex: none;
  border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 6px; background: transparent;
  color: var(--dsw-alias-label-secondary); font-size: 11px; cursor: pointer; white-space: nowrap;
}
.dg-toggle:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dg-toggle[aria-pressed="true"] { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l3); }
.dg-section { min-width: 0; }
.dg-section-head { display: flex; align-items: center; gap: 6px; padding: 8px 8px 4px 12px; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 600; }
.dg-count { font-weight: 400; color: var(--dsw-alias-label-tertiary); }
.dg-section-actions { margin-left: auto; display: flex; align-items: center; gap: 2px; }

.dg-row { display: flex; align-items: stretch; min-height: 26px; }
.dg-row-main {
  flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 6px;
  padding: 2px 6px 2px 10px; border: 0; background: transparent; text-align: left; cursor: pointer;
}
.dg-row-main:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dg-row[data-selected="true"] .dg-row-main { background: var(--dsw-alias-interactive-bg-active); }
.dg-row-actions { flex: none; display: flex; align-items: center; padding-right: 4px; }
.dg-row-action { width: 22px; height: 22px; opacity: 0; }
.dg-row-action .dg-svg { width: 14px; height: 14px; }
.dg-row:hover .dg-row-action, .dg-row:focus-within .dg-row-action, .dg-row[data-selected="true"] .dg-row-action { opacity: 1; }
.dg-filename { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dg-filedir { min-width: 0; flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-dirbtn { padding-left: 8px; }
.dg-dirname { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.dg-dirrow .dg-row-main { min-height: 24px; }
.dg-foldericon { color: var(--dsw-alias-label-tertiary); width: 14px; height: 14px; }
.dg-chevron { width: 12px; height: 12px; color: var(--dsw-alias-label-tertiary); transition: transform 0.12s ease; }
.dg-chevron-open { transform: rotate(90deg); }
.dg-tree { min-width: 0; }

.dg-badge {
  flex: none; display: inline-flex; align-items: center; justify-content: center;
  width: 18px; height: 16px; border-radius: 4px;
  font-family: var(--dg-mono); font-size: 10px; font-weight: 700; line-height: 1;
}
.dg-b-A { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }
.dg-b-M { color: var(--dsw-alias-state-warn-label); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); }
.dg-b-D { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 13%, transparent); }
.dg-b-R, .dg-b-C { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); }
.dg-b-U, .dg-b-T { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent); }

.dg-clean { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 30px 16px 18px; color: var(--dsw-alias-label-secondary); }
.dg-clean-icon { width: 22px; height: 22px; color: var(--dsw-alias-state-success-primary); }

.dg-tl-titlebtn { display: inline-flex; align-items: center; gap: 4px; border: 0; padding: 0; background: transparent; cursor: pointer; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dg-tl-titlebtn:hover { color: var(--dsw-alias-label-primary); }
.dg-tl-titlebtn .dg-chevron { width: 13px; height: 13px; transition: transform 0.12s ease; }
.dg-tl-titlechev--closed { transform: rotate(-90deg); }
.dg-tl-count { font-weight: 400; color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; }
.dg-tl-list { min-width: 0; }
.dg-tl-slot { position: relative; min-width: 0; }
.dg-tl-graph { position: absolute; left: 0; top: 0; pointer-events: none; overflow: visible; }
.dg-tl-commitslot:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dg-tl-commit {
  display: flex; flex-direction: column; justify-content: center; gap: 1px;
  width: 100%; height: 100%; padding: 3px 8px 3px var(--dg-tl-gutter, 26px);
  border: 0; background: transparent; text-align: left; cursor: pointer; min-width: 0;
}
.dg-tl-commit:focus-visible { outline: 1px solid var(--dsw-alias-brand-primary); outline-offset: -1px; }
.dg-tl-topline { display: flex; align-items: center; gap: 4px; min-width: 0; }
.dg-tl-subject { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.dg-tl-chevron { width: 12px; height: 12px; flex: none; color: var(--dsw-alias-label-tertiary); transition: transform 0.12s ease; }
.dg-tl-chevron--open { transform: rotate(90deg); }
.dg-tl-meta { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 11px; line-height: 1.3; color: var(--dsw-alias-label-tertiary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dg-tl-hash { flex: none; font-family: var(--dg-mono); }
.dg-tl-author { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.dg-tl-when { flex: none; }
.dg-tl-ref { flex: 0 1 auto; min-width: 0; max-width: 42%; display: inline-flex; align-items: center; gap: 2px; padding: 0 4px; height: 16px; border-radius: 999px; font-size: 10px; line-height: 1; white-space: nowrap; overflow: hidden; }
.dg-tl-ref .dg-svg { width: 10px; height: 10px; }
.dg-tl-refname { overflow: hidden; text-overflow: ellipsis; }
.dg-tl-ref--head { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); color: var(--dsw-alias-brand-primary); }
.dg-tl-ref--branch { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.dg-tl-ref--remote { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); }
.dg-tl-ref--detached { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.dg-tl-ref--tag { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); color: var(--dsw-alias-state-warn-label); }
.dg-tl-refmore { flex: none; font-size: 10px; color: var(--dsw-alias-label-tertiary); }
.dg-tl-slot > .dg-row { height: 100%; }
.dg-tl-slot > .dg-row > .dg-row-main { height: 100%; }
.dg-tl-fileslot .dg-row-main { padding-top: 0; padding-bottom: 0; }
.dg-tl-note, .dg-tl-more { display: flex; align-items: center; gap: 6px; }
.dg-tl-notetext { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-tl-more { padding-left: 12px; }
.dg-tl-morebtn { font-weight: 500; }
.dg-tl-state { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 14px 12px; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-commit-context { display: flex; align-items: center; gap: 5px; min-width: 0; padding: 2px 0 0; font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.dg-commit-context-label { flex: none; }
.dg-commit-context-hash { flex: none; font-family: var(--dg-mono); color: var(--dsw-alias-label-secondary); }
.dg-commit-context-subject { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.dg-commit { flex: none; display: flex; flex-direction: column; gap: 6px; padding: 8px 12px 10px; border-top: 0.5px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); }
.dg-textarea {
  width: 100%; min-height: 58px; max-height: 170px; resize: vertical;
  padding: 6px 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  line-height: 1.45; outline: none;
}
.dg-textarea:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
.dg-commit-row { display: flex; align-items: center; gap: 8px; }
.dg-commit-hint { flex: 1 1 auto; min-width: 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; }

.dg-detail { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.dg-detail-head { flex: none; display: flex; flex-direction: column; gap: 6px; padding: 8px 10px 8px 12px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.dg-detail-top { display: flex; align-items: center; gap: 6px; min-width: 0; }
.dg-detail-path { flex: 1 1 auto; min-width: 0; display: flex; align-items: baseline; gap: 5px; overflow: hidden; }
.dg-detail-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.dg-detail-dir { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-detail-tools { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dg-diffstats { display: inline-flex; gap: 5px; font-family: var(--dg-mono); font-size: 11px; }
.dg-stat-add { color: var(--dsw-alias-state-success-primary); }
.dg-stat-del { color: var(--dsw-alias-state-error-primary); }
.dg-confirm { display: flex; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 6px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); font-size: 12px; }

.dg-diffarea { flex: 1 1 auto; min-height: 0; min-width: 0; display: flex; align-items: stretch; overflow: hidden; }
.dg-diffarea > .dg-diffwrap { flex: 1 1 auto; min-width: 0; }
.dg-diffwrap { flex: 1 1 auto; min-height: 0; overflow: auto; }
.dg-minimap { flex: none; width: 18px; padding: 3px 3px 3px 0; display: flex; align-items: stretch; }
.dg-minimap-track { position: relative; flex: 1 1 auto; width: 100%; min-width: 0; padding: 0; border: 0; border-radius: 4px; background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 10%, transparent); cursor: pointer; overflow: hidden; }
.dg-minimap-track:hover { background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 17%, transparent); }
.dg-minimap-track:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
.dg-minimap-mark { position: absolute; left: 2px; right: 2px; min-height: 2px; border-radius: 1px; pointer-events: none; }
.dg-minimap-add { background: var(--dsw-alias-file-diff-added-marker); }
.dg-minimap-del { background: var(--dsw-alias-file-diff-deleted-marker); }
.dg-minimap-mixed { background: linear-gradient(90deg, var(--dsw-alias-file-diff-deleted-marker) 0 50%, var(--dsw-alias-file-diff-added-marker) 50% 100%); }
.dg-minimap-view { position: absolute; left: 0; right: 0; min-height: 5px; border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 32%, transparent); background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); border-radius: 4px; pointer-events: none; }
.dg-hunk-header {
  padding: 3px 10px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary);
  font-family: var(--dg-mono); font-size: 11px; white-space: pre; overflow-x: auto;
  border-top: 0.5px solid var(--dsw-alias-border-l1); border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dg-irow { display: flex; align-items: flex-start; min-height: 20px; font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; }
.dg-irow.dg-add { background: var(--dsw-alias-file-diff-added-bg); }
.dg-irow.dg-del { background: var(--dsw-alias-file-diff-deleted-bg); }
.dg-gutter { flex: none; min-width: 34px; padding: 0 5px; text-align: right; color: var(--dsw-alias-label-tertiary); user-select: none; font-variant-numeric: tabular-nums; font-size: 11px; line-height: inherit; }
.dg-irow.dg-add .dg-gutter { background: var(--dsw-alias-file-diff-added-gutter); color: var(--dsw-alias-file-diff-added-marker); }
.dg-irow.dg-del .dg-gutter { background: var(--dsw-alias-file-diff-deleted-gutter); color: var(--dsw-alias-file-diff-deleted-marker); }
.dg-marker { flex: none; width: 15px; text-align: center; color: var(--dsw-alias-label-tertiary); user-select: none; }
.dg-add .dg-marker { color: var(--dsw-alias-file-diff-added-marker); }
.dg-del .dg-marker { color: var(--dsw-alias-file-diff-deleted-marker); }
.dg-code { flex: 1 1 auto; min-width: 0; margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 2; padding-right: 10px; font-family: inherit; }
.dg-split-head { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); position: sticky; top: 0; z-index: 1; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-split-head span { padding: 3px 10px; }
.dg-split-head span + span { border-left: 0.5px solid var(--dsw-alias-border-l1); }
.dg-word-add { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 34%, transparent); border-radius: 2px; }
.dg-word-del { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, transparent); border-radius: 2px; }
.dg-root .hljs-comment, .dg-root .hljs-quote { color: var(--shiki-token-comment, #868e96); font-style: italic; }
.dg-root .hljs-keyword, .dg-root .hljs-doctag, .dg-root .hljs-selector-tag, .dg-root .hljs-template-tag,
.dg-root .hljs-template-variable, .dg-root .hljs-variable.language_, .dg-root .hljs-meta .hljs-keyword,
.dg-root .hljs-name, .dg-root .hljs-tag { color: var(--shiki-token-keyword, #d6336c); }
.dg-root .hljs-string, .dg-root .hljs-regexp, .dg-root .hljs-meta .hljs-string { color: var(--shiki-token-string, #2f9e44); }
.dg-root .hljs-number, .dg-root .hljs-literal, .dg-root .hljs-variable.constant_, .dg-root .hljs-type,
.dg-root .hljs-built_in, .dg-root .hljs-symbol, .dg-root .hljs-bullet { color: var(--shiki-token-constant, #1c7ed6); }
.dg-root .hljs-title, .dg-root .hljs-title.function_, .dg-root .hljs-title.class_, .dg-root .hljs-section { color: var(--shiki-token-function, #6741d9); }
.dg-root .hljs-attr, .dg-root .hljs-attribute, .dg-root .hljs-property, .dg-root .hljs-variable, .dg-root .hljs-params,
.dg-root .hljs-selector-attr, .dg-root .hljs-selector-class, .dg-root .hljs-selector-id { color: var(--shiki-token-parameter, #e8590c); }
.dg-root .hljs-operator, .dg-root .hljs-punctuation { color: var(--shiki-token-punctuation, #495057); }
.dg-root .hljs-link { color: var(--shiki-token-link, #1971c2); text-decoration: underline; }
.dg-root .hljs-meta { color: var(--shiki-token-comment, #868e96); }
.dg-root .hljs-addition { color: var(--shiki-token-string-expression, #2b8a3e); }
.dg-root .hljs-deletion { color: var(--dsw-alias-state-error-primary); }
.dg-root .hljs-emphasis { font-style: italic; }
.dg-root .hljs-strong { font-weight: 600; }
.dg-irow[data-diff-change="true"], .dg-srow[data-diff-change="true"] { scroll-margin-top: 30px; }
.dg-nav button { width: 24px; padding: 0; display: inline-flex; align-items: center; justify-content: center; }
.dg-nav .dg-svg { width: 13px; height: 13px; }
.dg-srow { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.dg-side { display: flex; align-items: flex-start; min-width: 0; min-height: 20px; font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; }
.dg-side + .dg-side { border-left: 0.5px solid var(--dsw-alias-border-l1); }
.dg-side.dg-add { background: var(--dsw-alias-file-diff-added-bg); }
.dg-side.dg-del { background: var(--dsw-alias-file-diff-deleted-bg); }
.dg-side.dg-add .dg-gutter { background: var(--dsw-alias-file-diff-added-gutter); color: var(--dsw-alias-file-diff-added-marker); }
.dg-side.dg-del .dg-gutter { background: var(--dsw-alias-file-diff-deleted-gutter); color: var(--dsw-alias-file-diff-deleted-marker); }
.dg-side-empty { background: transparent; }
.dg-raw { margin: 0; padding: 10px 12px; font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; white-space: pre; color: var(--dsw-alias-label-primary); }
.dg-truncated { padding: 8px 12px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dg-conflict-note { padding: 6px 12px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 12px; }

.dg-preview-scroll { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 12px 14px 24px; }
.dg-preview-text { margin: 0; font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
.dg-preview-imagewrap { flex: 1 1 auto; min-height: 0; overflow: auto; display: flex; align-items: center; justify-content: center; padding: 12px; }
.dg-preview-image { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 4px; background: repeating-conic-gradient(rgba(127, 127, 127, 0.12) 0% 25%, transparent 0% 50%) 50% / 16px 16px; }

.dg-md { font-size: 13px; line-height: 1.65; overflow-wrap: anywhere; }
.dg-md-heading { font-weight: 600; line-height: 1.3; margin: 18px 0 8px; }
.dg-md h1.dg-md-heading { font-size: 21px; padding-bottom: 6px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.dg-md h2.dg-md-heading { font-size: 18px; padding-bottom: 4px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.dg-md h3.dg-md-heading { font-size: 15px; }
.dg-md h4.dg-md-heading, .dg-md h5.dg-md-heading, .dg-md h6.dg-md-heading { font-size: 13px; }
.dg-md-p { margin: 8px 0; }
.dg-md-pre { margin: 10px 0; padding: 10px 12px; border-radius: 8px; overflow: auto; background: var(--dsw-alias-markdown-code-block, var(--dsw-alias-bg-layer-2)); font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; }
.dg-md-pre code { font-family: inherit; }
.dg-md-inlinecode { padding: 1px 4px; border-radius: 4px; background: var(--dsw-alias-markdown-inline-code, var(--dsw-alias-bg-layer-2)); font-family: var(--dg-mono); font-size: 0.92em; }
.dg-md-quote { margin: 8px 0; padding: 2px 12px; border-left: 3px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-secondary); }
.dg-md-quote > :first-child { margin-top: 4px; }
.dg-md-quote > :last-child { margin-bottom: 4px; }
.dg-md-list { margin: 8px 0; padding-left: 22px; }
.dg-md-list li { margin: 2px 0; }
.dg-md-hr { border: 0; border-top: 0.5px solid var(--dsw-alias-border-l2); margin: 14px 0; }
.dg-md-tablewrap { margin: 10px 0; overflow-x: auto; }
.dg-md table { border-collapse: collapse; font-size: 12px; }
.dg-md th, .dg-md td { border: 0.5px solid var(--dsw-alias-border-l2); padding: 4px 8px; text-align: left; vertical-align: top; }
.dg-md th { background: var(--dsw-alias-bg-layer-2); font-weight: 600; }
.dg-md a { color: var(--dsw-alias-link, var(--dsw-alias-brand-primary)); text-decoration: underline; text-underline-offset: 2px; }
.dg-md-img { max-width: 100%; border-radius: 4px; }
.dg-md > :first-child { margin-top: 0; }
.dg-md > :last-child { margin-bottom: 0; }

.dg-empty { flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 32px 24px; text-align: center; color: var(--dsw-alias-label-secondary); }
.dg-empty-inline { padding: 24px 16px; }
.dg-empty-icon { width: 28px; height: 28px; color: var(--dsw-alias-label-tertiary); }
.dg-empty-title { font-size: 14px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.dg-empty-desc { font-size: 12px; max-width: 320px; }
.dg-empty-path { font-family: var(--dg-mono); font-size: 11px; max-width: 100%; overflow-wrap: anywhere; color: var(--dsw-alias-label-tertiary); }
`
