import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import IntroVideoModal from '@/components/portofolio/IntroVideoModal';
import HeroSection from '@/components/portofolio/HeroSection';
import { LanguageProvider } from '@/lib/LanguageContext';
import { ThemeProvider } from '@/lib/ThemeContext';

// HTMLMediaElement.play is not implemented in jsdom.
beforeEach(() => {
  window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
  window.HTMLMediaElement.prototype.pause = vi.fn();
});

function renderModal(props = {}) {
  const onClose = vi.fn();
  const utils = render(
    <LanguageProvider>
      <ThemeProvider>
        <IntroVideoModal open onClose={onClose} {...props} />
      </ThemeProvider>
    </LanguageProvider>
  );
  return { ...utils, onClose };
}

describe('IntroVideoModal', () => {
  it('does not render when closed', () => {
    render(
      <LanguageProvider>
        <ThemeProvider>
          <IntroVideoModal open={false} onClose={() => {}} />
        </ThemeProvider>
      </LanguageProvider>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders the 720p source with a poster and native controls', () => {
    renderModal();
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const video = /** @type {HTMLVideoElement} */ (dialog.querySelector('video'));
    expect(video).toBeTruthy();
    expect(video.getAttribute('src')).toBe('/media/intro/qoidlab-intro-720.mp4');
    expect(video.getAttribute('poster')).toBe('/media/intro/qoidlab-intro-poster.webp');
    expect(video.hasAttribute('controls')).toBe(true);
    expect(video.hasAttribute('playsinline')).toBe(true);
  });

  it('closes on Escape and calls onClose exactly once', () => {
    const { onClose } = renderModal();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on backdrop click but not on panel click', () => {
    const { onClose } = renderModal();
    const closeBtn = screen.getByRole('button', { name: /close video/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);

    onClose.mockClear();
    const video = screen.getByRole('dialog').querySelector('video');
    fireEvent.click(video);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('locks body scroll while open and restores it on unmount', () => {
    const { unmount } = renderModal();
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('falls back to the full-quality link when the video errors', () => {
    renderModal();
    const video = screen.getByRole('dialog').querySelector('video');
    act(() => {
      fireEvent.error(video);
    });
    const link = screen.getByRole('link', { name: /full-quality/i });
    expect(link.getAttribute('href')).toBe('/media/intro/qoidlab-intro.mp4');
  });
});

describe('HeroSection intro button', () => {
  it('opens the video modal from the hero CTA row', () => {
    render(
      <LanguageProvider>
        <ThemeProvider>
          <HeroSection />
        </ThemeProvider>
      </LanguageProvider>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /watch intro/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByRole('dialog').querySelector('video').getAttribute('src')
    ).toBe('/media/intro/qoidlab-intro-720.mp4');
  });
});
