import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SmartLink } from './SmartLink';

describe('SmartLink', () => {
  it('renders a real URL as a link', () => {
    render(<SmartLink href="https://pypi.org/project/lyrics-extractor/">View on PyPI</SmartLink>);
    expect(screen.getByRole('link', { name: 'View on PyPI' })).toHaveAttribute(
      'href',
      'https://pypi.org/project/lyrics-extractor/',
    );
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
