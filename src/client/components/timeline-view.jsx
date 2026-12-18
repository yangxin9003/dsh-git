import { React } from '../react.js'
import { laneColor, TL_LANE_OFFSET, TL_LANE_WIDTH, TL_OVERSCAN_ROWS, visibleIndexRange } from '../timeline.js'

/* --------------------------------------------------------------------- */
/* Commit graph rails and the windowed timeline list                     */
/* --------------------------------------------------------------------- */

/**
 * One commit row's slice of the multi-lane graph. Rails coming from
 * lanes above bend into the node, and parent lanes bend out below it, so
 * every row can be drawn independently inside the virtual list.
 */
export function CommitGraph({ graph, height, gutterWidth, head, merge, first }) {
  if (!graph) return null
  const x = lane => TL_LANE_OFFSET + lane * TL_LANE_WIDTH
  const nodeY = Math.round(height / 2)
  const lane = graph.lane
  const nodeHash = graph.before[lane]
  const mergeIns = []
  for (let index = 0; index < graph.before.length; index += 1) {
    if (index !== lane && graph.before[index] !== null && graph.before[index] === nodeHash) mergeIns.push(index)
  }
  const parentTargets = Array.from(new Set(graph.parentLanes.filter(target => target !== lane)))
  const shapes = []
  for (let index = 0; index < graph.before.length; index += 1) {
    if (index === lane || graph.before[index] === null || mergeIns.includes(index)) continue
    shapes.push(
      <line key={`rail-${index}`} x1={x(index)} x2={x(index)} y1="0" y2={height}
        stroke={laneColor(index)} strokeWidth="1.6" />,
    )
  }
  if (nodeHash != null && !first) {
    shapes.push(<line key="node-top" x1={x(lane)} x2={x(lane)} y1="0" y2={nodeY}
      stroke={laneColor(lane)} strokeWidth="1.6" />)
  }
  if (graph.after[lane] != null) {
    shapes.push(<line key="node-bottom" x1={x(lane)} x2={x(lane)} y1={nodeY} y2={height}
      stroke={laneColor(lane)} strokeWidth="1.6" />)
  }
  for (const target of parentTargets) {
    if (graph.after[target] == null) continue
    shapes.push(
      <path key={`out-${target}`}
        d={`M ${x(lane)} ${nodeY} C ${x(lane)} ${height} ${x(target)} ${nodeY} ${x(target)} ${height}`}
        stroke={laneColor(target)} strokeWidth="1.6" fill="none" />,
    )
  }
  for (const from of mergeIns) {
    shapes.push(
      <path key={`in-${from}`}
        d={`M ${x(from)} 0 C ${x(from)} ${nodeY} ${x(lane)} 0 ${x(lane)} ${nodeY}`}
        stroke={laneColor(from)} strokeWidth="1.6" fill="none" />,
    )
  }
  shapes.push(
    <circle key="node" cx={x(lane)} cy={nodeY} r="4.2" stroke={laneColor(lane)} strokeWidth="1.8"
      fill={head ? laneColor(lane) : 'var(--dsw-alias-bg-base)'} />,
  )
  if (merge && !head) {
    shapes.push(<circle key="node-core" cx={x(lane)} cy={nodeY} r="1.4" fill={laneColor(lane)} />)
  }
  return (
    <svg className="dg-tl-graph" width={gutterWidth} height={height} aria-hidden="true">
      {shapes}
    </svg>
  )
}

/** Straight lane rails that continue through an expanded commit's files. */
export function LaneRails({ lanes, height, gutterWidth }) {
  if (!lanes || lanes.length === 0) return null
  return (
    <svg className="dg-tl-graph" width={gutterWidth} height={height} aria-hidden="true">
      {lanes.map((hash, lane) => hash ? (
        <line key={lane} x1={TL_LANE_OFFSET + lane * TL_LANE_WIDTH} x2={TL_LANE_OFFSET + lane * TL_LANE_WIDTH}
          y1="0" y2={height} stroke={laneColor(lane)} strokeWidth="1.6" />
      ) : null)}
    </svg>
  )
}

/**
 * Only the rows intersecting the scroll viewport are mounted. Row heights
 * are fixed by the timeline, so offsets are a prefix sum and no DOM
 * measurement is needed while scrolling.
 */
export function VirtualList({ rows, scrollRef, className, renderRow }) {
  const rootRef = React.useRef(null)
  const offsets = React.useMemo(() => {
    const next = new Array(rows.length + 1)
    next[0] = 0
    for (let index = 0; index < rows.length; index += 1) next[index + 1] = next[index] + rows[index].height
    return next
  }, [rows])
  const total = offsets[rows.length]
  const [range, setRange] = React.useState(() => [0, 0])
  const rangeRef = React.useRef(range)

  const measure = React.useCallback(() => {
    const scrollEl = scrollRef && scrollRef.current
    const root = rootRef.current
    if (!scrollEl || !root) return
    const top = scrollEl.getBoundingClientRect().top - root.getBoundingClientRect().top
    const bottom = top + scrollEl.clientHeight
    const [start, end] = visibleIndexRange(offsets, top, bottom, TL_OVERSCAN_ROWS)
    const previous = rangeRef.current
    if (previous[0] !== start || previous[1] !== end) {
      rangeRef.current = [start, end]
      setRange([start, end])
    }
  }, [offsets, scrollRef])

  React.useLayoutEffect(() => { measure() })

  React.useEffect(() => {
    const scrollEl = scrollRef && scrollRef.current
    if (!scrollEl) return undefined
    let frame = 0
    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => { frame = 0; measure() })
    }
    scrollEl.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    let observer = null
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(schedule)
      observer.observe(scrollEl)
    }
    measure()
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      scrollEl.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (observer) observer.disconnect()
    }
  }, [scrollRef, measure])

  const [start, end] = range
  const slice = end > start ? rows.slice(start, end) : []
  return (
    <div ref={rootRef} className={className} style={{ height: total, position: 'relative' }}>
      {start > 0 ? <div aria-hidden="true" style={{ height: offsets[start] }} /> : null}
      {slice.map(row => <React.Fragment key={row.key}>{renderRow(row)}</React.Fragment>)}
    </div>
  )
}
