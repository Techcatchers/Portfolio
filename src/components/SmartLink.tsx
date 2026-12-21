import type { ReactNode } from 'react';
import { placeholderKey } from '@/lib/placeholders';

interface SmartLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

/**
 * A link that never ships dead. A `[PLACEHOLDER]` href renders as plain text,
 * showing its key outside production so it is easy to spot and fill.
 */
export function SmartLink({ href, children, className }: SmartLinkProps) {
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
    <a href={href} className={className}>
      {children}
    </a>
  );
}
