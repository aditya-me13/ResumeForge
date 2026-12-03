import { useEffect, useRef, useState } from 'react'
import { tightenStyle, type FitReport, type VariantStyle } from '../../domain'

export interface FitToPage {
  report: FitReport | undefined
  /** Pass to the page renderer; called after every layout. */
  onFit: (report: FitReport) => void
  fitting: boolean
  canTighten: boolean
  /** Tightens one step at a time, re-measuring in between, until the page fits. */
  start: () => void
}

/**
 * Drives "Fit to one page": each new measurement either ends the run (it fits, or nothing is left
 * to tighten) or applies the next tightening step, which re-renders and re-measures the page.
 */
export function useFitToPage(
  style: VariantStyle,
  applyStyle: (style: VariantStyle) => void,
): FitToPage {
  const [report, setReport] = useState<FitReport>()
  const [fitting, setFitting] = useState(false)
  const latest = useRef({ style, applyStyle })
  useEffect(() => {
    latest.current = { style, applyStyle }
  })

  useEffect(() => {
    if (!fitting || !report) return
    const next = report.state === 'over' ? tightenStyle(latest.current.style) : undefined
    if (next) latest.current.applyStyle(next)
    else setFitting(false)
  }, [fitting, report])

  return {
    report,
    onFit: setReport,
    fitting,
    canTighten: tightenStyle(style) !== undefined,
    start: () => setFitting(true),
  }
}
