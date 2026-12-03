# 0004: Text-based PDF export with react-pdf

- Status: accepted
- Date: 2026-12-04

## Context

The PDF is the product's output. It has to look like the page on screen, download in one click
from a static site, and stay readable by applicant tracking systems (ATS), which extract the text.

## Decision

- Build the PDF in the browser with `@react-pdf/renderer` from the same `ResolvedResume` and
  `pageTokens(style)` as the on-screen page. No print dialog and no screenshots.
- Use the PDF built-in fonts (Times for serif themes, Helvetica for sans themes). They need no
  download and encode text as real characters.
- Turn hyphenation off so every word reaches the ATS whole.
- Load the library lazily on the first download, keeping the first page load small.
- A test renders real PDFs in Node and reads them back with pdf.js and the app's own importer,
  checking reading order, paper size and that the structure survives.

## Consequences

- Built-in fonts cover Latin text (WinAnsi). Names or content in other scripts need an embedded
  font (a later decision: bundle font files with the app).
- Screen and PDF use slightly different font metrics (Georgia vs Times, Helvetica Neue vs
  Helvetica), so line breaks can differ a little; sizes, spacing and layout match.
- In the two-column layout, the sidebar is read before the main column. That matches what most
  ATS parsers expect from a sidebar resume, but one column remains the safest choice.
