import { React } from '../react.js'

/* --------------------------------------------------------------------- */
/* Icons                                                                  */
/* --------------------------------------------------------------------- */

export function SvgIcon({ children, ...rest }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor"
      strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      className="dg-svg" {...rest}>
      {children}
    </svg>
  )
}

export function GitIcon(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="4" cy="3" r="1.6" />
      <circle cx="4" cy="13" r="1.6" />
      <circle cx="12" cy="6" r="1.6" />
      <path d="M4 4.6v6.8" />
      <path d="M12 7.6c0 2.2-2 3.1-4 3.1H4" />
    </SvgIcon>
  )
}

export function RefreshIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M13.2 6.4A5.6 5.6 0 0 0 3 6.2" />
      <path d="M3 2.8v3.4h3.4" />
      <path d="M2.8 9.6A5.6 5.6 0 0 0 13 9.8" />
      <path d="M13 13.2v-3.4h-3.4" />
    </SvgIcon>
  )
}

export function BackIcon(props) {
  return <SvgIcon {...props}><path d="M9.8 3.2 5 8l4.8 4.8" /><path d="M5.2 8H13" /></SvgIcon>
}

export function ChevronRightIcon(props) {
  return <SvgIcon {...props}><path d="m6 3.4 4.6 4.6L6 12.6" /></SvgIcon>
}

export function ChevronDownIcon(props) {
  return <SvgIcon {...props}><path d="m3.4 6 4.6 4.6L12.6 6" /></SvgIcon>
}

export function PlusIcon(props) {
  return <SvgIcon {...props}><path d="M8 3.2v9.6" /><path d="M3.2 8h9.6" /></SvgIcon>
}

export function MinusIcon(props) {
  return <SvgIcon {...props}><path d="M3.2 8h9.6" /></SvgIcon>
}

export function EyeIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M1.6 8S4 3.6 8 3.6 14.4 8 14.4 8 12 12.4 8 12.4 1.6 8 1.6 8Z" />
      <circle cx="8" cy="8" r="1.9" />
    </SvgIcon>
  )
}

export function FolderIcon(props) {
  return <SvgIcon {...props}><path d="M1.8 4.4c0-.7.5-1.2 1.2-1.2h3l1.4 1.6h5.6c.7 0 1.2.5 1.2 1.2v6c0 .7-.5 1.2-1.2 1.2H3c-.7 0-1.2-.5-1.2-1.2Z" /></SvgIcon>
}

export function FileIcon(props) {
  return <SvgIcon {...props}><path d="M4 1.8h4.6L12 5.2v9H4Z" /><path d="M8.4 1.8v3.6H12" /></SvgIcon>
}

export function CheckIcon(props) {
  return <SvgIcon {...props}><path d="m2.8 8.6 3.4 3.2 7-7.2" /></SvgIcon>
}

export function WarningIcon(props) {
  return <SvgIcon {...props}><path d="M8 2.2 14.6 13.4H1.4Z" /><path d="M8 6.2v3.4" /><circle cx="8" cy="11.4" r=".5" fill="currentColor" /></SvgIcon>
}

export function TrashIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M2.8 4.2h10.4" />
      <path d="M6.2 4.2V2.8h3.6v1.4" />
      <path d="M4.2 4.4 4.8 13h6.4l.6-8.6" />
    </SvgIcon>
  )
}

export function CloseIcon(props) {
  return <SvgIcon {...props}><path d="m3.6 3.6 8.8 8.8" /><path d="m12.4 3.6-8.8 8.8" /></SvgIcon>
}

export function ArrowUpIcon(props) {
  return <SvgIcon {...props}><path d="M8 13V3" /><path d="m4.5 6.5 3.5-3.5 3.5 3.5" /></SvgIcon>
}

export function ArrowDownIcon(props) {
  return <SvgIcon {...props}><path d="M8 3v10" /><path d="m4.5 9.5 3.5 3.5 3.5-3.5" /></SvgIcon>
}

export function TagIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M2.4 2.6v4l6.8 6.8a1 1 0 0 0 1.4 0l2.6-2.6a1 1 0 0 0 0-1.4L6.4 2.6Z" />
      <circle cx="5.2" cy="5.2" r=".8" fill="currentColor" stroke="none" />
    </SvgIcon>
  )
}

export function SparklesIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="m7.3 2.2.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4Z" />
      <path d="m11.8 9.1.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5.5-1.3Z" />
    </SvgIcon>
  )
}
