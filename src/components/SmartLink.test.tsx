import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NEW_TAB_NOTE_ID } from '@/lib/links';
import { SmartLink } from './SmartLink';

describe('SmartLink', () => {
  it('renders a real URL as a link', () => {
    render(<SmartLink href="https://pypi.org/project/lyrics-extractor/">View on PyPI</SmartLink>);
    expect(screen.getByRole('link', { name: 'View on PyPI' })).toHaveAttribute(
      'href',
      'https://pypi.org/project/lyrics-extractor/',
    );
  });

  it('opens another site in a new tab, and says so without changing its name', () => {
    render(
      <SmartLink href="https://github.com/techcatchers" aria-label="GitHub profile">
        <svg />
      </SmartLink>,
    );
    const link = screen.getByRole('link', { name: 'GitHub profile' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
    expect(link).toHaveAttribute('aria-describedby', NEW_TAB_NOTE_ID);
  });

  it('keeps a link within the page in this tab', () => {
    render(<SmartLink href="#research">Read the paper</SmartLink>);
    const link = screen.getByRole('link', { name: 'Read the paper' });
    for (const name of ['target', 'rel', 'aria-describedby'])
      expect(link).not.toHaveAttribute(name);
  });

  it('renders a placeholder as text, never as a dead link', () => {
    const { container } = render(<SmartLink href="[ARXIV_URL]">Read on arXiv</SmartLink>);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(container.querySelector('[data-placeholder="ARXIV_URL"]')).toHaveTextContent(
      'Read on arXiv',
    );
  });

  it('shows the placeholder key outside production so it is easy to fill', () => {
    render(<SmartLink href="[VAULTIE_TRAILER_URL]">Watch the trailer</SmartLink>);
    expect(screen.getByText('[VAULTIE_TRAILER_URL]')).toBeInTheDocument();
  });
});
