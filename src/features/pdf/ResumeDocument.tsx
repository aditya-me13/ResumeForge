import { Document, Font, Link, Page, Text, View } from '@react-pdf/renderer'
import {
  pageTokens,
  type ResolvedItem,
  type ResolvedResume,
  type ResolvedSection,
} from '../../domain'
import { PDF_PAGE_SIZE, pdfStyles, type PdfStyles } from './pdfStyles'

// Never split words: hyphenated fragments make the text harder for applicant tracking systems.
Font.registerHyphenationCallback((word) => [word])

export const PDF_CREATOR = 'ResumeForge'

/**
 * The resume as a real-text PDF, built from the same resolved resume and theme tokens as the page
 * on screen. Reading order follows the page: header, sidebar (in two columns), then main column.
 */
export function ResumeDocument({ resume }: { resume: ResolvedResume }) {
  const tokens = pageTokens(resume.style)
  const s = pdfStyles(tokens)
  const sidebar = resume.style.layout === 'sidebar'
  const name = resume.profile.name || 'Resume'

  return (
    <Document
      title={`${name} – ${resume.variantName}`}
      author={resume.profile.name}
      subject="Resume"
      creator={PDF_CREATOR}
      producer={PDF_CREATOR}
    >
      <Page size={PDF_PAGE_SIZE[resume.style.paper]} style={s.page}>
        <Header resume={resume} s={s} />
        {sidebar ? (
          <View style={s.columns}>
            <View style={s.sideColumn}>
              <Sections sections={resume.sections.filter((x) => x.column === 'side')} s={s} side />
            </View>
            <View style={s.mainColumn}>
              <Sections sections={resume.sections.filter((x) => x.column === 'main')} s={s} />
            </View>
          </View>
        ) : (
          <Sections sections={resume.sections} s={s} />
        )}
      </Page>
    </Document>
  )
}

function Header({ resume, s }: { resume: ResolvedResume; s: PdfStyles }) {
  const { profile } = resume
  const contact = [profile.email, profile.phone, profile.location].filter((c): c is string => !!c)
  return (
    <View style={s.header}>
      <Text style={s.name}>{profile.name || 'Your name'}</Text>
      {profile.headline && <Text style={s.headline}>{profile.headline}</Text>}
      {(contact.length > 0 || profile.links.length > 0) && (
        <View style={s.contact}>
          {contact.map((c) => (
            <Text key={c} style={s.contactEntry}>
              {c}
            </Text>
          ))}
          {profile.links.map((link) => (
            <Link key={link.id} src={link.url} style={s.contactEntry}>
              {link.label || link.url}
            </Link>
          ))}
        </View>
      )}
    </View>
  )
}

interface SectionsProps {
  sections: ResolvedSection[]
  s: PdfStyles
  side?: boolean
}

function Sections({ sections, s, side = false }: SectionsProps) {
  return (
    <>
      {sections.map((section, index) => (
        <View key={section.id} style={index === 0 ? [s.section, s.firstSection] : s.section}>
          {/* Keep a title with the start of its first entry. */}
          <Text style={s.sectionTitle} minPresenceAhead={24}>
            {section.title}
          </Text>
          {section.items.map((item) => (
            <SectionItem key={item.id} item={item} type={section.type} s={s} side={side} />
          ))}
        </View>
      ))}
    </>
  )
}

interface ItemProps {
  item: ResolvedItem
  type: ResolvedSection['type']
  s: PdfStyles
  side: boolean
}

function SectionItem({ item, type, s, side }: ItemProps) {
  if (type === 'summary') {
    return <Text style={s.paragraph}>{item.bullets.map((b) => b.text).join(' ')}</Text>
  }
  if (type === 'skills') {
    return (
      <Text style={s.paragraph}>
        {item.heading && <Text style={s.bold}>{item.heading}: </Text>}
        {item.bullets.map((b) => b.text).join(', ')}
      </Text>
    )
  }

  const row = side ? s.stacked : s.row
  return (
    <View style={s.item}>
      <View style={row} wrap={false}>
        <Text style={s.heading}>{item.heading}</Text>
        {item.dates && <Text>{item.dates}</Text>}
      </View>
      {(item.subheading || item.location) && (
        <View style={row} wrap={false}>
          {item.subheading && <Text style={s.sub}>{item.subheading}</Text>}
          {item.location && <Text style={s.sub}>{item.location}</Text>}
        </View>
      )}
      {item.bullets.map((b) => (
        <View key={b.id} style={s.bulletRow} wrap={false}>
          <Text style={s.bulletMark}>•</Text>
          <Text style={s.bulletText}>{b.text}</Text>
        </View>
      ))}
    </View>
  )
}
