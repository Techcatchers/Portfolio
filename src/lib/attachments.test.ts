import { describe, expect, it } from 'vitest';
import { attachmentReason, findPrivateAttachments } from './attachments';

describe('attachmentReason', () => {
  it.each([
    ['Rishabh CV.pdf', 'a .pdf document'],
    ['public/files/offer.DOCX', 'a .docx document'],
    ['notes/IMG_2041.HEIC', 'a .heic document'],
    ['backup.zip', 'a .zip document'],
  ])('flags %s as %s', (path, reason) => {
    expect(attachmentReason(path)).toBe(reason);
  });

  it.each([
    'public/images/rishabh-cv.png',
    'CV.jpg',
    'assets/Resume_2026.png',
    'résumé.webp',
    'docs/curriculum-vitae.md',
    'cv',
  ])('flags %s as named like a CV', (path) => {
    expect(attachmentReason(path)).toBe('named like a CV');
  });

  it.each([
    'public/images/rishabh.jpg',
    'src/components/CvLink.tsx',
    'src/lib/useResume.ts',
    'src/lib/cvss.ts',
    'public/robots.txt',
    'content/profile.json',
    '.env.example',
    'Makefile',
  ])('leaves %s alone', (path) => {
    expect(attachmentReason(path)).toBeNull();
  });
});

describe('findPrivateAttachments', () => {
  const paths = ['content/profile.json', 'Rishabh CV.pdf', 'public/paper.pdf'];

  it('lists every attachment with its reason', () => {
    expect(findPrivateAttachments(paths)).toEqual([
      { path: 'Rishabh CV.pdf', reason: 'a .pdf document' },
      { path: 'public/paper.pdf', reason: 'a .pdf document' },
    ]);
  });

  it('skips files the owner has confirmed', () => {
    expect(findPrivateAttachments(paths, ['public/paper.pdf'])).toEqual([
      { path: 'Rishabh CV.pdf', reason: 'a .pdf document' },
    ]);
  });

  it('finds nothing in an empty list', () => {
    expect(findPrivateAttachments([])).toEqual([]);
  });
});
