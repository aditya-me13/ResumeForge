import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('renders the app name and version footer', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'ResumeForge' })).toBeInTheDocument()
    expect(screen.getByText(/^v\d+\.\d+\.\d+$/)).toBeInTheDocument()
  })

  it('switches the preview between sample variants', () => {
    render(<App />)
    expect(screen.getByRole('article', { name: 'Balanced resume preview' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Finance' }))

    expect(screen.getByRole('button', { name: 'Finance' })).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByText(
        'Quantified pricing elasticity across 4,000 SKUs, adding $2.1M in annual gross profit.',
      ),
    ).toBeInTheDocument()
  })
})
