import { useState } from 'react'
import {
  ACCENTS,
  DENSITIES,
  FONT_SCALE,
  PRESETS,
  SIDEBAR_WIDTHS,
  THEMES,
  THEME_IDS,
  TONES,
  type Density,
  type Layout,
  type PaperSize,
  type SidebarWidth,
  type Tone,
  type VariantStyle,
} from '../../domain'
import './design.css'

const DENSITY_LABELS: Record<Density, string> = {
  compact: 'Compact',
  normal: 'Normal',
  airy: 'Airy',
}

const SIDEBAR_LABELS: Record<SidebarWidth, string> = {
  narrow: 'Narrow',
  medium: 'Medium',
  wide: 'Wide',
}

const LAYOUT_OPTIONS: { id: Layout; label: string }[] = [
  { id: 'single', label: 'One column' },
  { id: 'sidebar', label: 'Two columns' },
]

export type StyleChange = (patch: Partial<VariantStyle>, coalesceKey?: string) => void

interface DesignPanelProps {
  style: VariantStyle
  tone: Tone
  onChange: StyleChange
  onApplyPreset: (preset: Tone) => void
}

/** Look and layout of the active version: a sector preset, then fine-tuning. */
export function DesignPanel({ style, tone, onChange, onApplyPreset }: DesignPanelProps) {
  const [preset, setPreset] = useState<Tone>(tone)
  const percent = Math.round(style.fontScale * 100)

  return (
    <section className="design" aria-labelledby="design-title">
      <h2 id="design-title" className="panel-title">
        Design
      </h2>

      <div className="design__preset">
        <label className="design__field">
          <span>Sector preset</span>
          <select value={preset} onChange={(e) => setPreset(e.target.value as Tone)}>
            {TONES.map((t) => (
              <option key={t} value={t}>
                {PRESETS[t].label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="button button--small"
          onClick={() => onApplyPreset(preset)}
          title="Sets the tone, look and section order. Hidden content and your edits stay."
        >
          Apply
        </button>
        <p className="design__hint">{PRESETS[preset].description}</p>
      </div>

      <Choice
        legend="Theme"
        options={THEME_IDS.map((id) => ({
          id,
          label: THEMES[id].label,
          title: THEMES[id].description,
        }))}
        value={style.theme}
        onSelect={(theme) => onChange({ theme })}
      />

      <fieldset className="design__group">
        <legend>Accent colour</legend>
        <div className="design__swatches">
          {ACCENTS.map((accent) => (
            <button
              key={accent.id}
              type="button"
              className="design__swatch"
              style={{ background: accent.hex }}
              aria-label={accent.label}
              aria-pressed={style.accent.toLowerCase() === accent.hex}
              title={accent.label}
              onClick={() => onChange({ accent: accent.hex })}
            />
          ))}
        </div>
      </fieldset>

      <Choice
        legend="Spacing"
        options={DENSITIES.map((id) => ({ id, label: DENSITY_LABELS[id] }))}
        value={style.density}
        onSelect={(density) => onChange({ density })}
      />

      <label className="design__field">
        <span>
          Text size{' '}
          <span className="design__value" aria-hidden="true">
            {percent}%
          </span>
        </span>
        <input
          type="range"
          min={FONT_SCALE.min}
          max={FONT_SCALE.max}
          step={FONT_SCALE.step}
          value={style.fontScale}
          aria-valuetext={`${percent}%`}
          onChange={(e) => onChange({ fontScale: Number(e.target.value) }, 'style.fontScale')}
        />
      </label>

      <Choice
        legend="Layout"
        options={LAYOUT_OPTIONS}
        value={style.layout}
        onSelect={(layout) => onChange({ layout })}
      />
      {style.layout === 'sidebar' && (
        <Choice
          legend="Sidebar width"
          options={SIDEBAR_WIDTHS.map((id) => ({ id, label: SIDEBAR_LABELS[id] }))}
          value={style.sidebarWidth}
          onSelect={(sidebarWidth) => onChange({ sidebarWidth })}
        />
      )}

      <label className="design__field">
        <span>Paper</span>
        <select
          value={style.paper}
          onChange={(e) => onChange({ paper: e.target.value as PaperSize })}
        >
          <option value="a4">A4</option>
          <option value="letter">US Letter</option>
        </select>
      </label>
    </section>
  )
}

interface ChoiceProps<T extends string> {
  legend: string
  options: readonly { id: T; label: string; title?: string }[]
  value: T
  onSelect: (value: T) => void
}

/** A small segmented control: one pressed button per option. */
function Choice<T extends string>({ legend, options, value, onSelect }: ChoiceProps<T>) {
  return (
    <fieldset className="design__group">
      <legend>{legend}</legend>
      <div className="design__segments">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="design__segment"
            aria-pressed={value === option.id}
            title={option.title}
            onClick={() => onSelect(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
