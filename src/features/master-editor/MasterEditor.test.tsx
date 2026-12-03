import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { SAMPLE_MASTER, type MasterResume } from '../../domain'
import { MasterEditor } from './MasterEditor'

/** Latest master and coalesce keys, recorded by the harness's change handler. */
const recorded: { master: MasterResume; keys: (string | undefined)[] } = {
  master: SAMPLE_MASTER,
  keys: [],
}

function Harness() {
  const [master, setMaster] = useState<MasterResume>(SAMPLE_MASTER)
  return (
    <MasterEditor
      master={master}
      onChange={(update, key) => {
        recorded.keys.push(key)
        recorded.master = update(recorded.master)
        setMaster(recorded.master)
      }}
    />
  )
}

const setup = () => {
  recorded.master = SAMPLE_MASTER
  recorded.keys = []
  render(<Harness />)
}

const section = (title: string) =>
  screen
    .getAllByRole('group')
    .find((el) => el.querySelector('summary')?.textContent?.startsWith(title)) ??
  (() => {
    throw new Error(`section ${title} not found`)
  })()

describe('MasterEditor', () => {
  it('edits profile fields with a coalesce key per field', () => {
    setup()
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Alex M.' } })
    fireEvent.change(screen.getByLabelText('Headline'), { target: { value: '' } })
    expect(recorded.master.profile.name).toBe('Alex M.')
    expect(recorded.master.profile.headline).toBeUndefined()
    expect(recorded.keys).toEqual(['profile.name', 'profile.headline'])
  })

  it('labels entry fields by section type', () => {
    setup()
    const experience = section('Experience')
    expect(within(experience).getAllByLabelText('Role')).toHaveLength(2)
    expect(within(experience).getAllByLabelText('Company')).toHaveLength(2)
    const skills = section('Skills')
    expect(within(skills).getAllByLabelText('Category')).toHaveLength(2)
    expect(within(skills).queryByLabelText('Dates')).not.toBeInTheDocument()
  })

  it('edits a bullet wording', () => {
    setup()
    fireEvent.change(screen.getByLabelText('detail 1, wording 1'), {
      target: { value: 'GPA 3.9/4.0' },
    })
    const degree = recorded.master.sections.find((s) => s.id === 'sec-education')?.items[0]
    expect(degree?.bullets[0]?.phrasings[0]?.text).toBe('GPA 3.9/4.0')
  })

  it('adds a wording for a tone the bullet does not have yet', () => {
    setup()
    const education = section('Education')
    fireEvent.change(within(education).getByLabelText('Add a wording to detail 1'), {
      target: { value: 'academic' },
    })
    const bullet = recorded.master.sections.find((s) => s.id === 'sec-education')?.items[0]
      ?.bullets[0]
    expect(bullet?.phrasings.map((p) => p.tone)).toEqual(['neutral', 'academic'])
    expect(within(education).getByLabelText('detail 1, wording 2')).toHaveValue(
      'GPA 3.8/4.0, Dean’s List.',
    )
  })

  it('adds and removes entries and bullets', () => {
    setup()
    const projects = section('Projects')
    fireEvent.click(within(projects).getByRole('button', { name: 'Add project' }))
    expect(recorded.master.sections.find((s) => s.id === 'sec-projects')?.items).toHaveLength(2)

    fireEvent.click(
      within(projects).getAllByRole('button', { name: 'Add bullet' })[1] as HTMLElement,
    )
    expect(
      recorded.master.sections.find((s) => s.id === 'sec-projects')?.items[1]?.bullets,
    ).toHaveLength(1)

    fireEvent.click(
      within(projects).getByRole('button', {
        name: 'Remove Open-source demand forecasting library',
      }),
    )
    expect(recorded.master.sections.find((s) => s.id === 'sec-projects')?.items).toHaveLength(1)
  })

  it('adds a section of the chosen type and reorders sections', () => {
    setup()
    fireEvent.change(screen.getByLabelText('New section type'), { target: { value: 'awards' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add section' }))
    expect(recorded.master.sections.at(-1)).toMatchObject({ type: 'awards', title: 'Awards' })

    fireEvent.click(screen.getByRole('button', { name: 'Move section Skills up' }))
    expect(recorded.master.sections.map((s) => s.title).slice(-3)).toEqual([
      'Skills',
      'Education',
      'Awards',
    ])
  })

  it('adds and edits profile links', () => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: 'Add link' }))
    const labels = screen.getAllByLabelText('Link label')
    fireEvent.change(labels.at(-1) as HTMLElement, { target: { value: 'Portfolio' } })
    expect(recorded.master.profile.links.at(-1)?.label).toBe('Portfolio')
  })
})
