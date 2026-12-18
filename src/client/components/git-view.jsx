import { React } from '../react.js'

/**
 * Conversation-view occurrence of the Git panel. It receives the session id
 * from the conversation.view slot and fits the shared GitBody to the resident
 * conversation scrollport (minus the composer).
 */
export function createGitView(ctx, GitBody) {
    function GitView(props) {
      const hostRef = React.useRef(null)
      const viewInfo = React.useMemo(() => ({
        tab: {
          visible: true,
          actions: {
            openResource: (address) => { ctx.sidebarRight.openResource(address) },
          },
        },
        panel: { id: 'conversation-git' },
      }), [])
      const useTabInfo = React.useCallback(() => viewInfo, [viewInfo])

      React.useLayoutEffect(() => {
        const host = hostRef.current
        if (!host) return undefined
        const scroller = host.closest('[data-conversation-scroll]')
        if (!scroller) return undefined
        let frame = 0
        const fit = () => {
          frame = 0
          const seat = scroller.querySelector('[data-composer-seat]')
          const top = host.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
          const seatHeight = seat ? seat.getBoundingClientRect().height : 0
          const available = Math.max(240, Math.floor(scroller.clientHeight - top - seatHeight - 4))
          if (Math.abs(host.offsetHeight - available) > 1) host.style.height = available + 'px'
        }
        const schedule = () => {
          if (frame) return
          frame = window.requestAnimationFrame(fit)
        }
        scroller.scrollTop = 0
        fit()
        schedule()
        const observer = new ResizeObserver(schedule)
        observer.observe(scroller)
        const seat = scroller.querySelector('[data-composer-seat]')
        if (seat) observer.observe(seat)
        window.addEventListener('resize', schedule)
        return () => {
          if (frame) window.cancelAnimationFrame(frame)
          observer.disconnect()
          window.removeEventListener('resize', schedule)
          host.style.height = ''
        }
      }, [])

      return (
        <div ref={hostRef} className="dg-viewhost" data-dsh-git-view="">
          <GitBody sessionId={props.sessionId} useTabInfo={useTabInfo} />
        </div>
      )
    }
  return GitView
}
