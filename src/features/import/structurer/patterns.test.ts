import { describe, expect, it } from 'vitest'
import {
  findDate,
  findEmails,
  findPhones,
  findUrls,
  isLocation,
  stripBullet,
  toTitleCase,
} from './patterns'
import { lookupSection } from './sections'

describe('findDate', () => {
  it.each([
    ['Engineer | Jan 2020 – Present', 'Jan 2020 – Present'],
    ['June 2019 - Aug 2021', 'June 2019 - Aug 2021'],
    ['2017 – 2021', '2017 – 2021'],
    ['03/2019 to 05/2022', '03/2019 to 05/2022'],
    ['Summer 2022', 'Summer 2022'],
    ["Sep '21 – Present", "Sep '21 – Present"],
    ['Expected 2026', 'Expected 2026'],
    ['B.S. Economics, 2021', '2021'],
  ])('finds the date in %j', (text, expected) => {
    expect(findDate(text)?.value).toBe(expected)
  })

  it.each([
    'Grew revenue by 2000 units across 4 regions over the course of the year',
    '300+ stars',
  ])('ignores %j', (text) => {
    expect(findDate(text)).toBeUndefined()
  })
})

describe('stripBullet', () => {
  it.each([
    ['• Built things', 'Built things'],
    ['- Built things', 'Built things'],
    ['1. Built things', 'Built things'],
    [' Built things', 'Built things'],
    ['➢Built things', 'Built things'],
  ])('strips %j', (text, expected) => {
    expect(stripBullet(text)).toBe(expected)
  })

  it.each(['Built things', '-5% churn', '2019 - 2021'])('leaves %j alone', (text) => {
    expect(stripBullet(text)).toBeUndefined()
  })
})

describe('contact patterns', () => {
  const line = 'jane.doe@mail.com | +1 (555) 010-0199 | linkedin.com/in/janedoe | github.com/jd'

  it('finds emails, phones and urls without mixing them up', () => {
    expect(findEmails(line)).toEqual(['jane.doe@mail.com'])
    expect(findPhones(line)).toEqual(['+1 (555) 010-0199'])
    expect(findUrls(line)).toEqual(['linkedin.com/in/janedoe', 'github.com/jd'])
  })

  it('does not read date ranges as phone numbers', () => {
    expect(findPhones('2019 - 2021 | 2015-2017')).toEqual([])
  })

  it.each([
    ['New York, NY', true],
    ['London, United Kingdom', true],
    ['Remote', true],
    ['Pune, Maharashtra, India', true],
    ['Berlin (Remote)', false],
    ['Senior Analyst', false],
    ['Suite 100, NY', false],
    ['Engineer, Acme', false],
    ['B.S. Computer Science, State University', false],
  ])('isLocation(%j) = %s', (text, expected) => {
    expect(isLocation(text)).toBe(expected)
  })
})

describe('sections and casing', () => {
  it.each([
    ['WORK EXPERIENCE', 'experience'],
    ['Professional Summary:', 'summary'],
    ['Technical Skills', 'skills'],
    ['Licenses & Certifications', 'certifications'],
    ['Volunteering', 'custom'],
    ['Acme Corp', undefined],
  ])('lookupSection(%j) = %s', (text, expected) => {
    expect(lookupSection(text)).toBe(expected)
  })

  it('title-cases all-caps text only', () => {
    expect(toTitleCase('WORK EXPERIENCE')).toBe('Work Experience')
    expect(toTitleCase('Work experience')).toBe('Work experience')
  })
})
