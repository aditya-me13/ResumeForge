import type { Bullet, Item, MasterResume, Section, Tone } from './types'

/**
 * A fictional master resume used for development, demos and tests.
 * Stable, human-readable ids keep test expectations readable.
 */

const bullet = (id: string, phrasings: [string, Tone?][], tags: string[] = []): Bullet => ({
  id,
  phrasings: phrasings.map(([text, tone], i) => ({ id: `${id}-p${i + 1}`, text, tone })),
  tags,
})

const item = (fields: Omit<Item, 'tags'> & { tags?: string[] }): Item => ({ tags: [], ...fields })

const section = (fields: Section): Section => fields

export const SAMPLE_MASTER: MasterResume = {
  profile: {
    name: 'Alex Morgan',
    headline: 'Data & Strategy Analyst',
    email: 'alex.morgan@example.com',
    phone: '+1 555 0100',
    location: 'New York, NY',
    links: [
      { id: 'link-linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/example' },
      { id: 'link-github', label: 'GitHub', url: 'https://github.com/example' },
    ],
  },
  sections: [
    section({
      id: 'sec-summary',
      type: 'summary',
      title: 'Summary',
      items: [
        item({
          id: 'item-summary',
          heading: '',
          bullets: [
            bullet('b-summary', [
              ['Analyst with 4 years of experience turning data into decisions.', 'neutral'],
              [
                'Analyst with 4 years of experience in financial modelling, valuation and investment research.',
                'finance',
              ],
              [
                'Analyst-engineer with 4 years of experience building data pipelines and analytics products.',
                'tech',
              ],
            ]),
          ],
        }),
      ],
    }),
    section({
      id: 'sec-experience',
      type: 'experience',
      title: 'Experience',
      items: [
        item({
          id: 'item-northwind',
          heading: 'Senior Analyst',
          subheading: 'Northwind Capital',
          dates: 'Jun 2023 – Present',
          location: 'New York, NY',
          bullets: [
            bullet(
              'b-nw-model',
              [
                [
                  'Built a three-statement model used to evaluate 12 acquisition targets.',
                  'finance',
                ],
                [
                  'Automated the deal-model refresh in Python, cutting turnaround from 2 days to 2 hours.',
                  'tech',
                ],
              ],
              ['modelling', 'python'],
            ),
            bullet(
              'b-nw-dashboard',
              [['Designed a portfolio KPI dashboard adopted by 3 investment teams.', 'neutral']],
              ['dashboards'],
            ),
            bullet(
              'b-nw-diligence',
              [['Led commercial due diligence on a $40M SaaS acquisition.', 'finance']],
              ['m&a'],
            ),
          ],
        }),
        item({
          id: 'item-contoso',
          heading: 'Data Analyst',
          subheading: 'Contoso Retail',
          dates: 'Jul 2021 – May 2023',
          location: 'Boston, MA',
          bullets: [
            bullet(
              'b-co-pipeline',
              [['Built SQL and dbt pipelines that unified sales data from 200 stores.', 'tech']],
              ['sql', 'dbt'],
            ),
            bullet(
              'b-co-pricing',
              [
                ['Ran pricing experiments that lifted gross margin by 1.8%.', 'neutral'],
                [
                  'Quantified pricing elasticity across 4,000 SKUs, adding $2.1M in annual gross profit.',
                  'finance',
                ],
              ],
              ['experimentation'],
            ),
          ],
        }),
      ],
    }),
    section({
      id: 'sec-projects',
      type: 'projects',
      title: 'Projects',
      items: [
        item({
          id: 'item-forecast',
          heading: 'Open-source demand forecasting library',
          dates: '2024',
          bullets: [
            bullet(
              'b-forecast',
              [['Python library for hierarchical forecasting with 300+ GitHub stars.', 'tech']],
              ['python'],
            ),
          ],
        }),
      ],
    }),
    section({
      id: 'sec-education',
      type: 'education',
      title: 'Education',
      items: [
        item({
          id: 'item-degree',
          heading: 'B.S. Economics, minor in Computer Science',
          subheading: 'State University',
          dates: '2017 – 2021',
          bullets: [bullet('b-degree', [['GPA 3.8/4.0, Dean’s List.', 'neutral']])],
        }),
      ],
    }),
    section({
      id: 'sec-skills',
      type: 'skills',
      title: 'Skills',
      items: [
        item({
          id: 'item-skills-tech',
          heading: 'Technical',
          bullets: [bullet('b-skills-tech', [['Python, SQL, dbt, Airflow, Tableau', 'neutral']])],
        }),
        item({
          id: 'item-skills-fin',
          heading: 'Finance',
          bullets: [
            bullet('b-skills-fin', [['DCF, LBO, comparable companies, Excel/VBA', 'neutral']]),
          ],
        }),
      ],
    }),
  ],
}
