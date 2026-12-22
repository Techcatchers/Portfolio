import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startDecks } from '@/client/decks';
import { startMenu } from '@/client/menu';
import { startSeen } from '@/client/seen';
import { fillCareerYears } from '@/client/years';
import { progressStore } from '@/lib/progress';
import { CareerYears } from './CareerYears';
import { DeckButtons } from './DeckButtons';
import { Menu } from './Menu';
import { SeenCounter, SeenMark } from './SeenCounter';
import { SECTION_IDS } from './sections';

/** The visitor's progress, as if they had seen these sections. */
function setSeen(seen: string[]) {
  progressStore.update(() => ({ seen }));
}

/** jsdom has no matchMedia; this one answers `matches` and records listeners. */
function stubMatchMedia(matches: (query: string) => boolean) {
  const listeners = new Map<string, () => void>();
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matches(query),
    media: query,
    addEventListener: (_: string, listener: () => void) => listeners.set(query, listener),
    removeEventListener: () => listeners.delete(query),
  }));
  return listeners;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('DeckButtons', () => {
  function renderDeck({ scrollLeft = 0, scrollWidth = 2000, clientWidth = 400 } = {}) {
    const deck = document.createElement('ol');
    deck.id = 'roles';
    deck.innerHTML = '<li></li><li></li>';
    Object.defineProperties(deck, {
      scrollLeft: { value: scrollLeft, configurable: true, writable: true },
      scrollWidth: { value: scrollWidth, configurable: true },
      clientWidth: { value: clientWidth, configurable: true },
    });
    deck.style.columnGap = '16px';
    vi.spyOn(deck.querySelector('li') as HTMLElement, 'getBoundingClientRect').mockReturnValue({
      width: 340,
    } as DOMRect);
    const scrollBy = vi.fn();
    deck.scrollBy = scrollBy;
    document.body.append(deck);
    render(<DeckButtons deckId="roles" prevLabel="Previous role" nextLabel="Next role" />);
    startDecks();
    return { deck, scrollBy };
  }

  afterEach(() => {
    document.getElementById('roles')?.remove();
  });

  it('moves the deck one card and its gap, smoothly', () => {
    stubMatchMedia(() => false);
    const { scrollBy } = renderDeck();
    fireEvent.click(screen.getByRole('button', { name: 'Next role' }));
    expect(scrollBy).toHaveBeenCalledWith({ left: 356, behavior: 'smooth' });
  });

  it('jumps instead of gliding when the visitor asks for reduced motion', () => {
    stubMatchMedia((query) => query.includes('reduce'));
    const { scrollBy } = renderDeck({ scrollLeft: 800 });
    fireEvent.click(screen.getByRole('button', { name: 'Previous role' }));
    expect(scrollBy).toHaveBeenCalledWith({ left: -356, behavior: 'auto' });
  });

  it('turns a button inactive at its end, and keeps it focusable', () => {
    stubMatchMedia(() => false);
    const { deck, scrollBy } = renderDeck();
    const previous = screen.getByRole('button', { name: 'Previous role' });
    const next = screen.getByRole('button', { name: 'Next role' });
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    expect(previous).not.toBeDisabled();
    fireEvent.click(previous);
    expect(scrollBy).not.toHaveBeenCalled();

    deck.scrollLeft = 1600;
    fireEvent.scroll(deck);
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(previous).toHaveAttribute('aria-disabled', 'false');
    fireEvent.click(next);
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('shows both buttons inactive when every card fits', () => {
    stubMatchMedia(() => false);
    renderDeck({ scrollWidth: 400 });
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveAttribute('aria-disabled', 'true');
    }
  });

  it('does nothing without its deck', () => {
    render(<DeckButtons deckId="missing" prevLabel="Previous" nextLabel="Next" />);
    startDecks();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: 'Next' })).toHaveAttribute('aria-disabled', 'false');
  });
});

describe('Menu', () => {
  function renderMenu() {
    stubMatchMedia(() => false);
    render(
      <>
        <Menu openIcon={<span>open</span>} closeIcon={<span>close</span>}>
          <a href="#work">Experience</a>
        </Menu>
        <p>Outside</p>
      </>,
    );
    startMenu();
    const details = document.querySelector('details') as HTMLDetailsElement;
    const open = () => {
      details.open = true;
    };
    return { details, open };
  }

  it('is a disclosure with a named button, so it works without the script', () => {
    const { details } = renderMenu();
    expect(details.tagName).toBe('DETAILS');
    expect(details.querySelector('summary')).toHaveTextContent(/Open menu/);
    expect(details.querySelector('summary')).toHaveTextContent(/Close menu/);
    expect(details.open).toBe(false);
  });

  it('closes on Escape and gives focus back to its button', () => {
    const { details, open } = renderMenu();
    open();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(details.querySelector('summary'));
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.keyDown(document, { key: 'Enter' });
    expect(details.open).toBe(false);
  });

  it('closes when a link is chosen, on the dimmed backdrop, or on a tap outside', () => {
    const { details, open } = renderMenu();
    open();
    fireEvent.click(screen.getByRole('link', { name: 'Experience' }));
    expect(details.open).toBe(false);
    open();
    const sheet = details.querySelector('.menu-sheet') as Element;
    fireEvent.click(sheet);
    fireEvent.pointerDown(sheet);
    expect(details.open).toBe(true);
    // The backdrop is the details element's own ::before, so a tap on it targets details.
    fireEvent.pointerDown(details);
    expect(details.open).toBe(false);
    open();
    fireEvent.pointerDown(screen.getByText('Outside'));
    expect(details.open).toBe(false);
  });
});

describe('Menu on a wide window', () => {
  it('closes when the media query starts to match', () => {
    let wide = false;
    const listeners = new Map<string, () => void>();
    vi.stubGlobal('matchMedia', (query: string) => ({
      get matches() {
        return wide;
      },
      addEventListener: (_: string, listener: () => void) => listeners.set(query, listener),
      removeEventListener: vi.fn(),
    }));
    render(
      <Menu openIcon={null} closeIcon={null}>
        <a href="#top">Top</a>
      </Menu>,
    );
    startMenu();
    const details = document.querySelector('details') as HTMLDetailsElement;
    details.open = true;
    wide = true;
    listeners.get('(min-width: 1024px)')?.();
    expect(details.open).toBe(false);
  });

  it('does nothing on a page without a menu, such as the 404 page', () => {
    expect(startMenu).not.toThrow();
  });
});

describe('seen sections', () => {
  beforeEach(() => {
    setSeen([]);
  });

  it('counts the sections seen, with a pip for each', () => {
    render(<SeenCounter />);
    startSeen();
    expect(screen.getByText(`0 of ${String(SECTION_IDS.length)} seen`)).toBeInTheDocument();
    setSeen(['research', 'work', 'retired-id']);
    expect(screen.getByText(`2 of ${String(SECTION_IDS.length)} seen`)).toBeInTheDocument();
    expect(document.querySelectorAll('.pip[data-on]')).toHaveLength(2);
  });

  it('says "sections seen" in the menu, and marks each seen section', () => {
    render(
      <>
        <SeenCounter long />
        <SeenMark id="work" />
      </>,
    );
    startSeen();
    expect(screen.getByText('Seen')).not.toBeVisible();
    setSeen(['work']);
    expect(screen.getByText(/1 of \d sections seen/)).toBeInTheDocument();
    expect(screen.getByText('Seen')).toBeVisible();
  });

  it('marks a section seen once enough of it has been on screen', () => {
    const observed: Element[] = [];
    const unobserved: Element[] = [];
    let report: IntersectionObserverCallback = () => undefined;
    class FakeObserver {
      constructor(callback: IntersectionObserverCallback) {
        report = callback;
      }
      observe(element: Element) {
        observed.push(element);
      }
      unobserve(element: Element) {
        unobserved.push(element);
      }
      disconnect = vi.fn();
    }
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    for (const id of ['research', 'work']) {
      const section = document.createElement('section');
      section.id = id;
      document.body.append(section);
    }
    setSeen(['work']);
    startSeen();
    expect(observed.map((element) => element.id)).toEqual(['research']);

    const entry = (ratio: number, height: number) =>
      ({
        target: observed[0],
        intersectionRatio: ratio,
        intersectionRect: { height },
      }) as unknown as IntersectionObserverEntry;
    report([entry(0.1, 50)], {} as IntersectionObserver);
    expect(progressStore.getSnapshot().seen).toEqual(['work']);
    report([entry(0.7, 500)], {} as IntersectionObserver);
    expect(progressStore.getSnapshot().seen).toEqual(['work', 'research']);
    expect(unobserved.map((element) => element.id)).toEqual(['research']);
    document.getElementById('research')?.remove();
    document.getElementById('work')?.remove();
  });

  it('does nothing where IntersectionObserver is missing', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    expect(startSeen).not.toThrow();
  });
});

describe('CareerYears', () => {
  it("fills {years} from the visitor's own month, so the count climbs by itself", () => {
    render(
      <p>
        <CareerYears text="{years}+ years" start="2019-07" buildMonth="2026-12" />
      </p>,
    );
    // From the build, for search engines and visitors without JavaScript.
    expect(screen.getByText('7+ years')).toBeInTheDocument();
    fillCareerYears(new Date('2027-08-15T00:00:00Z'));
    expect(screen.getByText('8+ years')).toBeInTheDocument();
  });
});
