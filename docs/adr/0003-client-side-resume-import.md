# ADR 0003: Client-side resume import with a review step

- Status: accepted
- Date: 2026-12-04

## Context

Most users already have a resume as PDF, DOCX or PPTX. Parsing must work offline in the browser and
cope with very different layouts. No parser is always right.

## Decision

- **Extract, then structure.** Format-specific extractors produce the same `RawLine` list (text plus
  bold, font size, list level and style hints). A single, pure structurer turns lines into a master
  resume. New formats only need a new extractor.
- **PDF via pdf.js**, with our own layout pass: rows in reading order, right-aligned dates kept on
  their row, two-column layouts read column by column. Bold means "a font other than the body font"
  (pdf.js no longer exposes font names).
- **DOCX and PPTX are read from their XML with JSZip.** This keeps bold, sizes and list levels, which
  mammoth drops, and avoids a dependency.
- **Every line gets a type and a confidence score.** Low-confidence lines are highlighted, and the
  user can change any line's type. Corrections re-run the structurer, so the preview updates
  immediately.
- Parsers are lazy-loaded, so the initial bundle does not grow.

## Consequences

- Imports are never silently wrong: uncertain lines are flagged and quick to fix.
- Scanned (image-only) PDFs are detected and the user is asked to paste text. OCR may come later.
- Old binary `.doc`/`.ppt` files are not supported; users are asked to re-save them.
