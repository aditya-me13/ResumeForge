import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_STYLE, type FitReport, type VariantStyle } from '../../domain'
import { DesignPanel } from './DesignPanel'
import { FitMeter } from './FitMeter'
import { useFitToPage } from './useFitToPage'

const renderPanel = (style: VariantStyle = { ...DEFAULT_STYLE }) => {
  const onChange = vi.fn<(patch: Partial<VariantStyle>, key?: string) => void>()
  const onApplyPreset = vi.fn<(preset: string) => void>()
  render(
    <DesignPanel style={style} tone="neutral" onChange={onChange} onApplyPreset={onApplyPreset} />,
  )
  return { onChange, onApplyPreset }
}

const group = (name: string) => within(screen.getByRole('group', { name }))

describe('DesignPanel', () => {
  it('marks the current choices as pressed', () => {
    renderPanel({ ...DEFAULT_STYLE, theme: 'modern', density: 'compact' })
    expect(group('Theme').getByRole('button', { name: 'Modern' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(group('Spacing').getByRole('button', { name: 'Compact' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Navy' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('reports theme, accent, spacing, layout and paper changes', () => {
    const { onChange } = renderPanel()
    fireEvent.click(group('Theme').getByRole('button', { name: 'Executive' }))
    fireEvent.click(screen.getByRole('button', { name: 'Teal' }))
    fireEvent.click(group('Spacing').getByRole('button', { name: 'Airy' }))
    fireEvent.click(group('Layout').getByRole('button', { name: 'Two columns' }))
    fireEvent.change(screen.getByRole('combobox', { name: 'Paper' }), {
      target: { value: 'letter' },
    })
    expect(onChange.mock.calls.map(([patch]) => patch)).toEqual([
      { theme: 'executive' },
      { accent: '#0f6b6b' },
      { density: 'airy' },
      { layout: 'sidebar' },
      { paper: 'letter' },
    ])
  })

  it('coalesces text size changes into one undo step', () => {
    const { onChange } = renderPanel()
    fireEvent.change(screen.getByRole('slider', { name: /Text size/ }), {
      target: { value: '1.1' },
    })
    expect(onChange).toHaveBeenCalledWith({ fontScale: 1.1 }, 'style.fontScale')
  })

  it('offers sidebar width only in the two-column layout', () => {
    renderPanel()
    expect(screen.queryByRole('group', { name: 'Sidebar width' })).not.toBeInTheDocument()
    render(
      <DesignPanel
        style={{ ...DEFAULT_STYLE, layout: 'sidebar' }}
        tone="neutral"
        onChange={() => undefined}
        onApplyPreset={() => undefined}
      />,
    )
    expect(screen.getByRole('group', { name: 'Sidebar width' })).toBeInTheDocument()
  })

  it('applies the chosen sector preset', () => {
    const { onApplyPreset } = renderPanel()
    fireEvent.change(screen.getByRole('combobox', { name: 'Sector preset' }), {
      target: { value: 'tech' },
    })
    expect(screen.getByText('Clean sans-serif; skills and projects up front')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
    expect(onApplyPreset).toHaveBeenCalledWith('tech')
  })
})

const report = (state: FitReport['state'], fill: number, pages = 1): FitReport => ({
  state,
  fill,
  pages,
})

describe('FitMeter', () => {
  it('shows how full a fitting page is, without a fit button', () => {
    render(<FitMeter report={report('fits', 0.8)} canTighten fitting={false} onFit={() => {}} />)
    expect(screen.getByText('Fits on one page')).toBeInTheDocument()
    expect(screen.getByText('80% full')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('offers to fit an overflowing page', () => {
    const onFit = vi.fn<() => void>()
    render(<FitMeter report={report('over', 1.2, 2)} canTighten fitting={false} onFit={onFit} />)
    expect(screen.getByText('2 pages · 120% of one page')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Fit to one page' }))
    expect(onFit).toHaveBeenCalledOnce()
  })

  it('disables fitting when nothing is left to tighten', () => {
    render(
      <FitMeter
        report={report('over', 1.2, 2)}
        canTighten={false}
        fitting={false}
        onFit={() => {}}
      />,
    )
    expect(screen.getByRole('button', { name: 'Fit to one page' })).toBeDisabled()
  })
})

describe('useFitToPage', () => {
  it('tightens step by step until the page fits', () => {
    let style: VariantStyle = { ...DEFAULT_STYLE, density: 'airy' }
    const applied: VariantStyle[] = []
    const { result, rerender } = renderHook(() =>
      useFitToPage(style, (next) => {
        applied.push(next)
        style = next
      }),
    )

    act(() => result.current.onFit(report('over', 1.2, 2)))
    act(() => result.current.start())
    expect(applied.at(-1)?.density).toBe('normal')

    rerender()
    act(() => result.current.onFit(report('over', 1.1, 2)))
    expect(applied.at(-1)?.density).toBe('compact')

    rerender()
    act(() => result.current.onFit(report('tight', 0.98)))
    expect(applied).toHaveLength(2)
    expect(result.current.fitting).toBe(false)
  })

  it('stops when nothing is left to tighten', () => {
    const style: VariantStyle = { ...DEFAULT_STYLE, density: 'compact', fontScale: 0.85 }
    const apply = vi.fn<(s: VariantStyle) => void>()
    const { result } = renderHook(() => useFitToPage(style, apply))
    expect(result.current.canTighten).toBe(false)
    act(() => result.current.onFit(report('over', 1.2, 2)))
    act(() => result.current.start())
    expect(apply).not.toHaveBeenCalled()
    expect(result.current.fitting).toBe(false)
  })
})
