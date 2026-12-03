import type { FitReport } from '../../domain'

interface FitMeterProps {
  report: FitReport | undefined
  /** Whether a further tightening step is possible. */
  canTighten: boolean
  fitting: boolean
  onFit: () => void
}

const MESSAGES: Record<FitReport['state'], string> = {
  fits: 'Fits on one page',
  tight: 'One page, nearly full',
  over: 'Runs over one page',
}

/** Shows how full the page is, and offers to tighten spacing and text size until it fits. */
export function FitMeter({ report, canTighten, fitting, onFit }: FitMeterProps) {
  if (!report) return null
  const percent = Math.round(report.fill * 100)
  const over = report.state === 'over'

  return (
    <div className={`fit-meter fit-meter--${report.state}`}>
      <output className="fit-meter__text">
        <strong>{MESSAGES[report.state]}</strong>
        <span>{over ? `${report.pages} pages · ${percent}% of one page` : `${percent}% full`}</span>
      </output>
      <div className="fit-meter__bar" aria-hidden="true">
        <span style={{ width: `${Math.min(100, percent)}%` }} />
      </div>
      {over && (
        <button
          type="button"
          className="button button--small button--primary"
          onClick={onFit}
          disabled={!canTighten || fitting}
          title={
            canTighten
              ? 'Tightens spacing, then text size, until the page fits'
              : 'Spacing and text size are already at their smallest; hide some content instead'
          }
        >
          {fitting ? 'Fitting…' : 'Fit to one page'}
        </button>
      )}
    </div>
  )
}
