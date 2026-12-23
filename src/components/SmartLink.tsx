import type { ReactNode } from 'react';
import { isOutside, NEW_TAB } from '@/lib/links';
import { placeholderKey } from '@/lib/placeholders';

interface SmartLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  /** Names a link that shows only a logo. */
  'aria-label'?: string;
  title?: string;
}

/**
 * Every link to another site goes through here, and opens in a new tab. It never ships
 * dead: a `[PLACEHOLDER]` href renders as plain text, showing its key outside production
 * so it is easy to spot and fill.
 */
export function SmartLink({ href, children, className, ...names }: SmartLinkProps) {
  const key = placeholderKey(href);
  if (key !== null) {
    return (
      <span className={className} data-placeholder={key} title="Link coming soon">
        {children}
        {process.env.NODE_ENV !== 'production' && (
          <span className="ml-1 font-mono text-xs text-red-700 dark:text-red-300">[{key}]</span>
        )}
      </span>
    );
  }
  return (
    <a href={href} className={className} {...names} {...(isOutside(href) ? NEW_TAB : {})}>
      {children}
    </a>
  );
}
