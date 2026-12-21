/**
 * The owner's personal attachments (the CV and other documents shared while we work)
 * never go into this public repository. Each one has a public link, and the site uses
 * that link instead. A file is committed only after the owner confirms it, by listing it
 * in attachments-allowed.json.
 */

/** Formats attachments usually come in. The site itself never needs any of them. */
const DOCUMENT_EXTENSIONS = new Set([
  'pdf',
  'doc',
  'docx',
  'rtf',
  'odt',
  'pages',
  'key',
  'numbers',
  'ppt',
  'pptx',
  'xls',
  'xlsx',
  'heic',
  'heif',
  'zip',
  'rar',
  '7z',
]);

/** "CV", "resume" or "curriculum vitae" as a word in the file name, in any case. */
const CV_NAME = /(?:^|[^\p{L}\d])(?:cv|r[eé]sum[eé]|curriculum[\s_-]*vitae)(?:$|[^\p{L}\d])/iu;

export interface AttachmentHit {
  path: string;
  reason: string;
}

/** Why a path looks like a personal attachment, or null when it does not. */
export function attachmentReason(path: string): string | null {
  const name = path.split('/').pop() ?? path;
  const dot = name.lastIndexOf('.');
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
  if (DOCUMENT_EXTENSIONS.has(extension)) {
    return `a .${extension} document`;
  }
  const stem = dot > 0 ? name.slice(0, dot) : name;
  if (CV_NAME.test(stem)) {
    return 'named like a CV';
  }
  return null;
}

/** Every path that looks like a personal attachment and is not on the owner's allowed list. */
export function findPrivateAttachments(
  paths: readonly string[],
  allowed: readonly string[] = [],
): AttachmentHit[] {
  const ok = new Set(allowed);
  return paths.flatMap((path) => {
    const reason = ok.has(path) ? null : attachmentReason(path);
    return reason === null ? [] : [{ path, reason }];
  });
}
