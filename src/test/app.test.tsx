import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Header from '../../components/Header';
import Inquiry from '../../components/Inquiry';
import Booking from '../../components/Booking';
import Footer from '../../components/Footer';
import Contact from '../../components/Contact';

describe('Header Component', () => {
  const mockNavigate = vi.fn();
  const mockSetLanguage = vi.fn();
  const mockContent = {
    topBanner: "Let's create something permanent, shall we?",
    nav: {
      info: 'Info & Contact',
      booking: 'Booking',
      about: 'About Me',
      gallery: 'Gallery',
    }
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the branding logo and navigation links', () => {
    render(
      <Header 
        navigate={mockNavigate} 
        content={mockContent} 
        setLanguage={mockSetLanguage} 
        currentLanguage="en" 
      />
    );

    // Assert branding logo is visible
    expect(screen.getByText('Sentiment')).toBeInTheDocument();
    
    // Assert navigation links are rendered
    expect(screen.getByText('About Me')).toBeInTheDocument();
    expect(screen.getByText('Gallery')).toBeInTheDocument();
    expect(screen.getByText('BOOK NOW')).toBeInTheDocument();
  });

  it('triggers language change when switcher buttons are clicked', () => {
    render(
      <Header 
        navigate={mockNavigate} 
        content={mockContent} 
        setLanguage={mockSetLanguage} 
        currentLanguage="en" 
      />
    );

    const huButtons = screen.getAllByText('HU');
    fireEvent.click(huButtons[0]);
    expect(mockSetLanguage).toHaveBeenCalledWith('hu');

    const enButtons = screen.getAllByText('EN');
    fireEvent.click(enButtons[0]);
    expect(mockSetLanguage).toHaveBeenCalledWith('en');
  });

  it('calls navigate with the correct page on link clicks', () => {
    render(
      <Header 
        navigate={mockNavigate} 
        content={mockContent} 
        setLanguage={mockSetLanguage} 
        currentLanguage="en" 
      />
    );

    const aboutLink = screen.getByText('About Me');
    fireEvent.click(aboutLink);
    expect(mockNavigate).toHaveBeenCalledWith('about', undefined);

    const galleryLink = screen.getByText('Gallery');
    fireEvent.click(galleryLink);
    expect(mockNavigate).toHaveBeenCalledWith('gallery', undefined);
  });

  it('exposes real page URLs for copied links and new tabs', () => {
    render(<Header navigate={mockNavigate} content={mockContent} setLanguage={mockSetLanguage} currentLanguage="en" />);

    expect(screen.getByRole('link', { name: 'About Me' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'Gallery' })).toHaveAttribute('href', '/gallery');
    expect(screen.getByRole('link', { name: 'Info & Contact' })).toHaveAttribute('href', '/info');
    expect(screen.getByRole('link', { name: 'BOOK NOW' })).toHaveAttribute('href', '/booking');
    expect(screen.getByRole('link', { name: 'Sentiment' })).toHaveAttribute('href', '/');
  });

  it.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }])(
    'leaves modified navigation clicks to the browser: %j', (modifier) => {
      let preventedByHeader = true;
      render(
        <div onClick={(event) => {
          preventedByHeader = event.defaultPrevented;
          event.preventDefault();
        }}>
          <Header navigate={mockNavigate} content={mockContent} setLanguage={mockSetLanguage} currentLanguage="en" />
        </div>
      );

      fireEvent.click(screen.getByRole('link', { name: 'About Me' }), modifier);

      expect(preventedByHeader).toBe(false);
      expect(mockNavigate).not.toHaveBeenCalled();
    }
  );
});

describe('Inquiry Component', () => {
  const mockNavigate = vi.fn();
  const mockContent = {
    title: 'Begin a Conversation',
    body: 'Your story is unique, and your tattoo should be too.',
    button: 'Book Now',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders inquiry content correctly', () => {
    render(<Inquiry navigate={mockNavigate} content={mockContent} />);

    expect(screen.getByText('Begin a Conversation')).toBeInTheDocument();
    expect(screen.getByText('Your story is unique, and your tattoo should be too.')).toBeInTheDocument();
    expect(screen.getByText('Book Now')).toBeInTheDocument();
  });

  it('calls navigate to booking when the CTA is clicked', () => {
    render(<Inquiry navigate={mockNavigate} content={mockContent} />);

    const bookBtn = screen.getByText('Book Now');
    fireEvent.click(bookBtn);
    expect(mockNavigate).toHaveBeenCalledWith('booking');
  });
});

describe('Booking Component', () => {
  const mockContent = {
    tag: 'The Process',
    title: 'Book a Session',
    body: 'Ready to start your tattoo journey?',
    buttonText: 'Fill Form',
    formUrl: 'https://example.com/form',
  };

  it('renders correctly and links to the correct form URL', () => {
    render(<Booking content={mockContent} />);

    expect(screen.getByText('The Process')).toBeInTheDocument();
    expect(screen.getByText('Book a Session')).toBeInTheDocument();
    expect(screen.getByText('Ready to start your tattoo journey?')).toBeInTheDocument();

    const link = screen.getByText('Fill Form') as HTMLAnchorElement;
    expect(link).toBeInTheDocument();
    expect(link.href).toBe('https://example.com/form');
    expect(link.target).toBe('_blank');
  });
});

describe('Contact translations', () => {
  it.each([
    ['Location', false], ['Location', true], ['Helyszín', false], ['Helyszín', true],
  ] as const)('uses the localized location label %s on subpage=%s', (title, isSubpage) => {
    render(<Contact isSubpage={isSubpage} content={{
      tag: 'Find Me', title, address: 'Győr', instagram: 'https://www.instagram.com/clubsentiment/',
      instagramHandle: '@clubsentiment', email: 'info@sentiment.hu',
    }} />);

    expect(screen.getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
  });
});

describe('Footer Component', () => {
  const mockContent = {
    copyright: '© 2026 Sentiment. All rights reserved.',
    imprintLabel: 'Imprint',
    gtcLabel: 'General Terms',
    imprintTitle: 'Imprint Info',
    imprintPlaceholder: 'This is the imprint of Sentiment Studio.',
    gtcTitle: 'Terms & Conditions',
    gtcContent: 'These are the general terms of the tattoo studio.',
  };

  it('renders copyright, links, and opens/closes modals properly', async () => {
    render(<Footer content={mockContent} />);

    expect(screen.getByText('© 2026 Sentiment. All rights reserved.')).toBeInTheDocument();

    // Verify modal is not open initially
    expect(screen.queryByText('Imprint Info')).not.toBeInTheDocument();

    // Click Imprint button to open modal
    const imprintBtn = screen.getByText('Imprint');
    fireEvent.click(imprintBtn);

    // Verify imprint modal is open
    expect(screen.getByText('Imprint Info')).toBeInTheDocument();
    expect(screen.getByText('This is the imprint of Sentiment Studio.')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Imprint Info' })).toHaveAttribute('open');

    // Click close button
    const closeBtn = screen.getByLabelText('Close modal');
    fireEvent.click(closeBtn);

    await waitFor(() => expect(screen.queryByText('Imprint Info')).not.toBeInTheDocument());

    // Verify modal content disappears
    expect(screen.queryByText('Imprint Info')).not.toBeInTheDocument();
  });

  it('clears the modal after a native close event and can reopen it', () => {
    render(<Footer content={mockContent} />);
    fireEvent.click(screen.getByRole('button', { name: 'General Terms' }));
    const dialog = screen.getByRole('dialog', { name: 'Terms & Conditions' });

    fireEvent(dialog, new Event('close'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Imprint' }));
    expect(screen.getByRole('dialog', { name: 'Imprint Info' })).toHaveAttribute('open');
  });
});
