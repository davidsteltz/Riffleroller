import React from 'react';
import {
  IN_DEV_MONOGRAPH_SPECS,
  getInDevMonographSpec,
  type InDevDeckType,
  type InDevMonographSpec,
  type MonographPaletteToken,
  type MonographSuitGlyphSpec,
} from '../data/inDevMonographSpecs';
import { LaTigraSuitGlyph } from './LaTigraArt';
import { MasorahSuitGlyph } from './MasorahCardPlate';

export {
  IN_DEV_MONOGRAPH_SPECS,
  getInDevMonographSpec,
  type InDevDeckType,
  type InDevMonographSpec,
  type MonographPaletteToken,
  type MonographSuitGlyphSpec,
};

export const InDevSuitGlyph: React.FC<{
  deckType: InDevDeckType;
  suit: string;
  className?: string;
}> = ({ deckType, suit, className = 'h-6 w-6' }) => {
  if (deckType === 'la-tigra') {
    return <LaTigraSuitGlyph suit={suit} className={className} />;
  }
  if (deckType === 'masorah') {
    return <MasorahSuitGlyph suit={suit} className={className} />;
  }

  if (deckType === 'hesse') {
    const stroke = '#24221F';
    const accent = '#B6985C';
    if (suit === 'Wands') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4.5 L16.85 26.5 L15.15 26.5 Z" stroke={stroke} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M10.5 11.5 L16 5.5 L21.5 11.5" stroke={accent} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (suit === 'Cups') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M8 10.5 C8 18.2 12.2 21.5 16 21.5 C19.8 21.5 24 18.2 24 10.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="7.5" y1="25" x2="24.5" y2="25" stroke={accent} strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    }
    if (suit === 'Swords') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <line x1="16" y1="4" x2="16" y2="27.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          <polygon points="16,17.2 24,20.5 16,23.8 8,20.5" stroke={accent} strokeWidth="1.35" strokeLinejoin="round" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="10.2" stroke={stroke} strokeWidth="1.15" />
        <circle cx="16" cy="16" r="6.8" stroke={accent} strokeWidth="1.1" />
        <line x1="16" y1="12" x2="16" y2="20" stroke={stroke} strokeWidth="1.05" strokeLinecap="round" />
        <line x1="12" y1="16" x2="20" y2="16" stroke={stroke} strokeWidth="1.05" strokeLinecap="round" />
        <circle cx="16" cy="16" r="1.25" fill={accent} />
      </svg>
    );
  }

  if (deckType === 'edo') {
    const ink = '#191614';
    const gold = '#B68932';
    const vermilion = '#B33224';
    const jade = '#2E7A6A';
    if (suit === 'Spades') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4 C12.6 9.6 7 13.8 7 18.6 C7 21.8 9.6 23.8 12.6 23.8 C14.3 23.8 15.3 23.1 16 22 C16.7 23.1 17.7 23.8 19.4 23.8 C22.4 23.8 25 21.8 25 18.6 C25 13.8 19.4 9.6 16 4 Z" fill={ink} />
          <path d="M16 7.5 L16 20 M12.6 14 L16 11 L19.4 14" stroke={gold} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 22.5 L12.4 27.5 H19.6 Z" fill={ink} stroke={gold} strokeWidth="0.7" />
        </svg>
      );
    }
    if (suit === 'Hearts') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.8 C14.2 24.8 6.4 18.5 6.4 12 C6.4 8.2 9.2 5.6 12.4 5.6 C14.3 5.6 15.4 6.6 16 7.9 C16.6 6.6 17.7 5.6 19.6 5.6 C22.8 5.6 25.6 8.2 25.6 12 C25.6 18.5 17.8 24.8 16 26.8 Z" fill={vermilion} stroke={ink} strokeWidth="1.1" />
          <circle cx="16" cy="14" r="3" fill="none" stroke={gold} strokeWidth="1.2" />
          <circle cx="16" cy="14" r="1" fill={gold} />
        </svg>
      );
    }
    if (suit === 'Clubs') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="10" r="4.5" fill={ink} stroke={jade} strokeWidth="1.1" />
          <circle cx="10.4" cy="17.2" r="4.4" fill={ink} stroke={jade} strokeWidth="1.1" />
          <circle cx="21.6" cy="17.2" r="4.4" fill={ink} stroke={jade} strokeWidth="1.1" />
          <circle cx="16" cy="14.8" r="2.2" fill={gold} />
          <path d="M16 18.2 L12.6 27.2 H19.4 Z" fill={ink} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.2 25.4,16 16,27.8 6.6,16" fill={jade} stroke={ink} strokeWidth="1.15" />
        <polygon points="16,8.2 21.8,16 16,23.8 10.2,16" fill="none" stroke={gold} strokeWidth="1.2" />
        <circle cx="16" cy="16" r="2.1" fill={vermilion} stroke={gold} strokeWidth="0.7" />
      </svg>
    );
  }

  if (deckType === 'observatory-52') {
    const cobalt = '#243C5A';
    const terra = '#BA5A3E';
    const malachite = '#2C7A70';
    if (suit === 'Spades') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4.2 C12.5 9.8 7.5 13.6 7.5 18.4 C7.5 21.4 9.9 23.4 12.8 23.4 C14.3 23.4 15.3 22.8 16 21.9 C16.7 22.8 17.7 23.4 19.2 23.4 C22.1 23.4 24.5 21.4 24.5 18.4 C24.5 13.6 19.5 9.8 16 4.2 Z" fill={cobalt} />
          <path d="M10.5 16.5 C12.5 13.5 19.5 13.5 21.5 16.5" stroke={malachite} strokeWidth="1.3" strokeLinecap="round" />
          <line x1="16" y1="21.5" x2="11.5" y2="27.5" stroke={cobalt} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="16" y1="21.5" x2="20.5" y2="27.5" stroke={cobalt} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    }
    if (suit === 'Hearts') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.5 C14.4 24.6 6.5 18.5 6.5 12 C6.5 8.2 9.4 5.6 12.6 5.6 C14.4 5.6 15.5 6.6 16 7.9 C16.5 6.6 17.6 5.6 19.4 5.6 C22.6 5.6 25.5 8.2 25.5 12 C25.5 18.5 17.6 24.6 16 26.5 Z" fill={terra} />
          <path d="M16 10.5 V17.5 M12.5 14 H19.5" stroke="#F6E6C8" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );
    }
    if (suit === 'Clubs') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="10" r="4.3" stroke={cobalt} strokeWidth="1.6" fill={malachite} fillOpacity="0.22" />
          <circle cx="10.6" cy="17.2" r="4.2" stroke={cobalt} strokeWidth="1.6" fill={malachite} fillOpacity="0.22" />
          <circle cx="21.4" cy="17.2" r="4.2" stroke={cobalt} strokeWidth="1.6" fill={malachite} fillOpacity="0.22" />
          <circle cx="16" cy="14.8" r="1.8" fill={terra} />
          <path d="M16 18.5 L12.8 27 H19.2 Z" fill={cobalt} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.5 25,16 16,27.5 7,16" fill={terra} fillOpacity="0.16" stroke={terra} strokeWidth="1.5" />
        <ellipse cx="16" cy="16" rx="10.5" ry="4.4" transform="rotate(-26 16 16)" stroke={cobalt} strokeWidth="1.2" />
        <circle cx="16" cy="16" r="2.2" fill={malachite} />
      </svg>
    );
  }

  if (deckType === 'encore') {
    const obsidian = '#1D1030';
    const dancheong = '#B8326E';
    const celadon = '#227C8E';
    const brass = '#B58E46';
    if (suit === 'Spades') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4.2 C12.6 9.8 7.5 13.8 7.5 18.5 C7.5 21.5 9.8 23.6 12.8 23.6 C14.3 23.6 15.3 22.9 16 21.8 C16.7 22.9 17.7 23.6 19.2 23.6 C22.2 23.6 24.5 21.5 24.5 18.5 C24.5 13.8 19.4 9.8 16 4.2 Z" fill={obsidian} stroke={celadon} strokeWidth="0.9" />
          <path d="M16 8.5 V20.5 M12.2 15.5 H19.8" stroke={brass} strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="16" cy="25.8" r="2.1" stroke={dancheong} strokeWidth="1.3" />
        </svg>
      );
    }
    if (suit === 'Hearts') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.5 C14.2 24.7 6.5 18.5 6.5 12 C6.5 8.2 9.4 5.7 12.6 5.7 C14.4 5.7 15.5 6.7 16 8 C16.5 6.7 17.6 5.7 19.4 5.7 C22.6 5.7 25.5 8.2 25.5 12 C25.5 18.5 17.8 24.7 16 26.5 Z" fill={dancheong} stroke={obsidian} strokeWidth="1" />
          <path d="M12.5 13.2 Q16 9.5 19.5 13.2 Q16 17.5 12.5 13.2 Z" fill="none" stroke={brass} strokeWidth="1.1" />
        </svg>
      );
    }
    if (suit === 'Clubs') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M6.5 11.5 Q16 6.2 25.5 11.5" stroke={celadon} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="16" cy="11.5" r="3.9" fill={obsidian} stroke={brass} strokeWidth="0.9" />
          <circle cx="10.8" cy="17.8" r="3.9" fill={obsidian} stroke={brass} strokeWidth="0.9" />
          <circle cx="21.2" cy="17.8" r="3.9" fill={obsidian} stroke={brass} strokeWidth="0.9" />
          <path d="M16 19.2 L13 27 H19 Z" fill={obsidian} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.2 25,16 16,27.8 7,16" fill={celadon} fillOpacity="0.18" stroke={obsidian} strokeWidth="1.35" />
        <polygon points="16,8.8 21,16 16,23.2 11,16" stroke={dancheong} strokeWidth="1.25" />
        <circle cx="16" cy="16" r="1.9" fill={brass} />
      </svg>
    );
  }

  if (deckType === 'wilder') {
    const thicket = '#233322';
    const rose = '#963F40';
    const bronze = '#9A7438';
    if (suit === 'Spades') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4.2 C12.4 9.8 7.4 13.8 7.4 18.6 C7.4 21.6 9.8 23.6 12.8 23.6 C14.3 23.6 15.3 22.9 16 21.9 C16.7 22.9 17.7 23.6 19.2 23.6 C22.2 23.6 24.6 21.6 24.6 18.6 C24.6 13.8 19.6 9.8 16 4.2 Z" fill={thicket} />
          <path d="M16 9 V20.5 M16 13 L12.5 11 M16 16 L19.5 14" stroke={bronze} strokeWidth="1.15" strokeLinecap="round" />
          <path d="M16 22.2 L12.8 27.5 H19.2 Z" fill={thicket} />
        </svg>
      );
    }
    if (suit === 'Hearts') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.5 C14.2 24.6 6.4 18.4 6.4 12 C6.4 8.2 9.2 5.6 12.4 5.6 C14.3 5.6 15.4 6.6 16 7.9 C16.6 6.6 17.7 5.6 19.6 5.6 C22.8 5.6 25.6 8.2 25.6 12 C25.6 18.4 17.8 24.6 16 26.5 Z" fill={rose} stroke={thicket} strokeWidth="0.9" />
          <circle cx="16" cy="14" r="2.7" fill="none" stroke="#F8F6EA" strokeWidth="1.15" />
          <circle cx="16" cy="14" r="0.9" fill={bronze} />
        </svg>
      );
    }
    if (suit === 'Clubs') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="9.8" r="4.3" fill={thicket} />
          <circle cx="10.4" cy="17" r="4.2" fill={thicket} />
          <circle cx="21.6" cy="17" r="4.2" fill={thicket} />
          <circle cx="16" cy="14.5" r="2.1" fill={bronze} />
          <path d="M16 18 C15.2 22.5 13.6 25.5 12.5 27.2 H19.5 C18.4 25.5 16.8 22.5 16 18 Z" fill={thicket} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.2 25,16 16,27.8 7,16" fill={rose} fillOpacity="0.16" stroke={bronze} strokeWidth="1.4" />
        <path d="M16 20.8 C13.8 18.5 13.8 13.5 16.2 12 C18.2 10.8 19 13.2 17.5 14.6" stroke={thicket} strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  if (deckType === 'quiet-hours') {
    const navy = '#18283B';
    const slate = '#476482';
    const lumen = '#C98324';
    if (suit === 'Spades') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4.2 C12.5 9.8 7.5 13.8 7.5 18.6 C7.5 21.6 9.8 23.6 12.8 23.6 C14.3 23.6 15.3 22.9 16 21.8 C16.7 22.9 17.7 23.6 19.2 23.6 C22.2 23.6 24.5 21.6 24.5 18.6 C24.5 13.8 19.5 9.8 16 4.2 Z" fill={navy} />
          <circle cx="16" cy="15.5" r="2.1" fill={lumen} />
          <path d="M16 22.2 L12.8 27.5 H19.2 Z" fill={navy} />
        </svg>
      );
    }
    if (suit === 'Hearts') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.5 C14.2 24.6 6.4 18.5 6.4 12 C6.4 8.2 9.2 5.6 12.4 5.6 C14.3 5.6 15.4 6.6 16 7.9 C16.6 6.6 17.7 5.6 19.6 5.6 C22.8 5.6 25.6 8.2 25.6 12 C25.6 18.5 17.8 24.6 16 26.5 Z" fill={lumen} stroke={navy} strokeWidth="1.05" />
          <circle cx="16" cy="13.8" r="2.8" fill="#F6EEDB" opacity="0.85" />
          <circle cx="16" cy="13.8" r="1.2" fill={navy} />
        </svg>
      );
    }
    if (suit === 'Clubs') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="9.8" r="4.3" fill={navy} stroke={slate} strokeWidth="0.9" />
          <circle cx="10.4" cy="17" r="4.2" fill={navy} stroke={slate} strokeWidth="0.9" />
          <circle cx="21.6" cy="17" r="4.2" fill={navy} stroke={slate} strokeWidth="0.9" />
          <circle cx="16" cy="14.5" r="1.9" fill={lumen} />
          <path d="M16 18.2 L12.8 27 H19.2 Z" fill={navy} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.2 25,16 16,27.8 7,16" fill={navy} fillOpacity="0.1" stroke={navy} strokeWidth="1.35" />
        <path d="M16 9.5 L17.6 14.4 L22.5 16 L17.6 17.6 L16 22.5 L14.4 17.6 L9.5 16 L14.4 14.4 Z" fill={lumen} />
      </svg>
    );
  }

  if (deckType === 'audubon') {
    const pine = '#263D2A';
    const iron = '#26211C';
    const ochre = '#A86F32';
    if (suit === 'Spades') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4.2 C12.4 9.8 7.5 13.8 7.5 18.6 C7.5 21.6 9.8 23.6 12.8 23.6 C14.3 23.6 15.3 22.9 16 21.9 C16.7 22.9 17.7 23.6 19.2 23.6 C22.2 23.6 24.5 21.6 24.5 18.6 C24.5 13.8 19.6 9.8 16 4.2 Z" fill={iron} />
          <path d="M16 7.8 V21.2 M11.8 16 H20.2" stroke="#FAE4C1" strokeWidth="1.05" strokeLinecap="round" />
          <path d="M16 22.4 L12.8 27.5 H19.2 Z" fill={iron} />
        </svg>
      );
    }
    if (suit === 'Hearts') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.5 C14.2 24.6 6.4 18.5 6.4 12 C6.4 8.2 9.2 5.6 12.4 5.6 C14.3 5.6 15.4 6.6 16 7.9 C16.6 6.6 17.7 5.6 19.6 5.6 C22.8 5.6 25.6 8.2 25.6 12 C25.6 18.5 17.8 24.6 16 26.5 Z" fill={ochre} stroke={iron} strokeWidth="1" />
          <path d="M16 10 C13.8 12.6 13.8 16.4 16 19 C18.2 16.4 18.2 12.6 16 10 Z" fill="#FAF2E0" stroke={pine} strokeWidth="0.9" />
        </svg>
      );
    }
    if (suit === 'Clubs') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="9.8" r="4.3" fill={pine} stroke={iron} strokeWidth="0.85" />
          <circle cx="10.4" cy="17" r="4.2" fill={pine} stroke={iron} strokeWidth="0.85" />
          <circle cx="21.6" cy="17" r="4.2" fill={pine} stroke={iron} strokeWidth="0.85" />
          <line x1="16" y1="6.2" x2="16" y2="27.2" stroke={ochre} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.2 25,16 16,27.8 7,16" fill="none" stroke={iron} strokeWidth="1.35" />
        <polygon points="16,8.2 21.5,16 16,23.8 10.5,16" fill={ochre} fillOpacity="0.25" stroke={pine} strokeWidth="1.05" />
        <line x1="11" y1="16" x2="21" y2="16" stroke={iron} strokeWidth="0.9" />
        <line x1="16" y1="10" x2="16" y2="22" stroke={iron} strokeWidth="0.9" />
      </svg>
    );
  }

  if (deckType === 'amenhotep') {
    const lapis = '#1C446E';
    const carnelian = '#AF3E25';
    const faience = '#237882';
    const gold = '#B48934';
    if (suit === 'Spades') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4.2 C12.4 9.8 7.5 13.8 7.5 18.6 C7.5 21.6 9.8 23.6 12.8 23.6 C14.3 23.6 15.3 22.9 16 21.9 C16.7 22.9 17.7 23.6 19.2 23.6 C22.2 23.6 24.5 21.6 24.5 18.6 C24.5 13.8 19.6 9.8 16 4.2 Z" fill={lapis} stroke={gold} strokeWidth="0.9" />
          <ellipse cx="16" cy="15.8" rx="3" ry="4.4" fill={faience} stroke={gold} strokeWidth="0.9" />
          <path d="M16 22.4 L12.8 27.5 H19.2 Z" fill={lapis} />
        </svg>
      );
    }
    if (suit === 'Hearts') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.5 C14.2 24.6 6.4 18.5 6.4 12 C6.4 8.2 9.2 5.6 12.4 5.6 C14.3 5.6 15.4 6.6 16 7.9 C16.6 6.6 17.7 5.6 19.6 5.6 C22.8 5.6 25.6 8.2 25.6 12 C25.6 18.5 17.8 24.6 16 26.5 Z" fill={carnelian} stroke={gold} strokeWidth="1" />
          <circle cx="16" cy="13.8" r="2.6" fill={gold} />
        </svg>
      );
    }
    if (suit === 'Clubs') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 5.5 C13.5 9.5 13.5 14 16 17.5 C18.5 14 18.5 9.5 16 5.5 Z" fill={lapis} stroke={gold} strokeWidth="0.8" />
          <path d="M14.2 17.2 C9.8 16.5 6.8 13.5 6.5 10.2 C9.8 10.8 12.6 13.5 14.2 17.2 Z" fill={faience} stroke={gold} strokeWidth="0.8" />
          <path d="M17.8 17.2 C22.2 16.5 25.2 13.5 25.5 10.2 C22.2 10.8 19.4 13.5 17.8 17.2 Z" fill={faience} stroke={gold} strokeWidth="0.8" />
          <path d="M16 18 L13 27 H19 Z" fill={lapis} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.2 25,16 16,27.8 7,16" fill={faience} stroke={gold} strokeWidth="1.25" />
        <polygon points="16,8.4 21,16 16,23.6 11,16" fill={carnelian} stroke={gold} strokeWidth="0.9" />
        <circle cx="16" cy="16" r="1.9" fill={gold} />
      </svg>
    );
  }

  if (deckType === 'urnes') {
    const timber = '#241D18';
    const iron = '#42474D';
    const brass = '#9E7836';
    if (suit === 'Spades') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4.2 C12.4 9.8 7.5 13.8 7.5 18.6 C7.5 21.6 9.8 23.6 12.8 23.6 C14.3 23.6 15.3 22.9 16 21.9 C16.7 22.9 17.7 23.6 19.2 23.6 C22.2 23.6 24.5 21.6 24.5 18.6 C24.5 13.8 19.6 9.8 16 4.2 Z" fill={timber} stroke={iron} strokeWidth="1" />
          <line x1="16" y1="8.5" x2="16" y2="26.5" stroke={brass} strokeWidth="1.25" />
          <line x1="12" y1="16.5" x2="20" y2="16.5" stroke={brass} strokeWidth="1.25" />
        </svg>
      );
    }
    if (suit === 'Hearts') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.5 C14.2 24.6 6.4 18.5 6.4 12 C6.4 8.2 9.2 5.6 12.4 5.6 C14.3 5.6 15.4 6.6 16 7.9 C16.6 6.6 17.7 5.6 19.6 5.6 C22.8 5.6 25.6 8.2 25.6 12 C25.6 18.5 17.8 24.6 16 26.5 Z" fill="none" stroke={timber} strokeWidth="2.1" />
          <path d="M16 24.2 C14.6 22.6 8.4 17.4 8.4 12.2 C8.4 9.5 10.4 7.7 12.6 7.7 C14.2 7.7 15.4 9 16 10.5 C16.6 9 17.8 7.7 19.4 7.7 C21.6 7.7 23.6 9.5 23.6 12.2 C23.6 17.4 17.4 22.6 16 24.2 Z" fill={brass} fillOpacity="0.28" stroke={brass} strokeWidth="1.05" />
        </svg>
      );
    }
    if (suit === 'Clubs') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="9.8" r="4.2" stroke={timber} strokeWidth="1.8" />
          <circle cx="10.4" cy="17" r="4.1" stroke={timber} strokeWidth="1.8" />
          <circle cx="21.6" cy="17" r="4.1" stroke={timber} strokeWidth="1.8" />
          <circle cx="16" cy="14.5" r="2.1" fill={brass} />
          <path d="M16 18.5 L12.8 27 H19.2 Z" fill={iron} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.2 25,16 16,27.8 7,16" stroke={timber} strokeWidth="1.7" />
        <polygon points="16,9.2 21,16 16,22.8 11,16" stroke={brass} strokeWidth="1.2" />
        <circle cx="16" cy="6.6" r="1" fill={iron} />
        <circle cx="16" cy="25.4" r="1" fill={iron} />
        <circle cx="9.4" cy="16" r="1" fill={iron} />
        <circle cx="22.6" cy="16" r="1" fill={iron} />
      </svg>
    );
  }

  if (deckType === 'grimm') {
    const blackthorn = '#1B2923';
    const oxblood = '#802222';
    const brass = '#8C6834';
    if (suit === 'Spades') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4.2 C12.4 9.8 7.5 13.8 7.5 18.6 C7.5 21.6 9.8 23.6 12.8 23.6 C14.3 23.6 15.3 22.9 16 21.9 C16.7 22.9 17.7 23.6 19.2 23.6 C22.2 23.6 24.5 21.6 24.5 18.6 C24.5 13.8 19.6 9.8 16 4.2 Z" fill={blackthorn} />
          <path d="M18.2 12.6 A3.6 3.6 0 1 0 18.2 18.8 A2.8 2.8 0 1 1 18.2 12.6 Z" fill={brass} />
          <path d="M16 22.2 L12.8 27.5 H19.2 Z" fill={blackthorn} />
        </svg>
      );
    }
    if (suit === 'Hearts') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.5 C14.2 24.6 6.4 18.5 6.4 12 C6.4 8.2 9.2 5.6 12.4 5.6 C14.3 5.6 15.4 6.6 16 7.9 C16.6 6.6 17.7 5.6 19.6 5.6 C22.8 5.6 25.6 8.2 25.6 12 C25.6 18.5 17.8 24.6 16 26.5 Z" fill={oxblood} stroke={blackthorn} strokeWidth="1.05" />
          <path d="M10.5 10.5 L21.5 18.5 M21.5 10.5 L10.5 18.5" stroke={brass} strokeWidth="1" opacity="0.85" />
        </svg>
      );
    }
    if (suit === 'Clubs') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <polygon points="16,4.5 22,12 10,12" fill={blackthorn} />
          <polygon points="16,9.5 24,18.5 8,18.5" fill={blackthorn} />
          <rect x="14.6" y="18.5" width="2.8" height="8.5" fill={brass} stroke={blackthorn} strokeWidth="0.7" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.2 25,16 16,27.8 7,16" fill={brass} fillOpacity="0.16" stroke={blackthorn} strokeWidth="1.35" />
        <circle cx="16" cy="13" r="3" stroke={oxblood} strokeWidth="1.3" />
        <path d="M16 16 V22.5 M16 20 H19" stroke={blackthorn} strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  if (deckType === 'sweetgrass') {
    const cedar = '#3B4D36';
    const quill = '#9E342C';
    const braid = '#B3822C';
    if (suit === 'Wands') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <line x1="16" y1="5" x2="16" y2="27" stroke={cedar} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M16 6 L12.5 10.5 M16 6 L19.5 10.5 M12.8 15.5 H19.2 M12.8 20.5 H19.2" stroke={braid} strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );
    }
    if (suit === 'Cups') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M8.5 11.5 C8.5 18.8 12.2 21.8 16 21.8 C19.8 21.8 23.5 18.8 23.5 11.5 Z" fill="#FAF4E8" stroke={cedar} strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="16" cy="15.5" r="2.2" fill={quill} />
          <path d="M16 21.8 V26.5 M12 26.5 H20" stroke={braid} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    }
    if (suit === 'Swords') {
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4 L18 8 L17.4 20 H14.6 L14 8 Z" fill={cedar} />
          <path d="M9.5 19.5 Q16 21.8 22.5 19.5" stroke={braid} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="16" y1="20.5" x2="16" y2="27" stroke={quill} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="10.2" stroke={braid} strokeWidth="1.7" />
        <circle cx="16" cy="16" r="7.2" stroke={cedar} strokeWidth="1.1" />
        <path d="M16 10.5 L17.8 14.2 L21.5 16 L17.8 17.8 L16 21.5 L14.2 17.8 L10.5 16 L14.2 14.2 Z" fill={quill} />
      </svg>
    );
  }

  // Harvey — Quilt & Silk (Wands, Cups, Swords, Pentacles)
  const slate = '#262834';
  const brass = '#A8833B';
  const madder = '#B33D32';
  const teal = '#2A6D78';
  if (suit === 'Wands') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,4.2 18.4,10 16,27.6 13.6,10" fill={madder} stroke={slate} strokeWidth="1" />
        <path d="M12.2 11.2 L16 7.4 L19.8 11.2" stroke={brass} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (suit === 'Cups') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M8.5 9.5 H23.5 L21.2 18.2 C20.2 20.6 18.2 21.8 16 21.8 C13.8 21.8 11.8 20.6 10.8 18.2 Z" fill={teal} stroke={slate} strokeWidth="1.1" />
        <polygon points="16,11.5 19.2,15.5 16,19.5 12.8,15.5" fill={madder} stroke="#FAF4E8" strokeWidth="0.7" />
        <path d="M16 21.8 V26.5 M12 26.5 H20" stroke={brass} strokeWidth="1.45" strokeLinecap="round" />
      </svg>
    );
  }
  if (suit === 'Swords') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <polygon points="16,3.8 18,9.5 17.2,20.2 14.8,20.2 14,9.5" fill={slate} />
        <polygon points="16,17.2 23.2,20.4 16,23.6 8.8,20.4" fill={brass} fillOpacity="0.24" stroke={brass} strokeWidth="1.25" />
        <line x1="16" y1="21" x2="16" y2="27.2" stroke={madder} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="10.2" stroke={slate} strokeWidth="1.3" />
      <polygon points="16,7.5 18.3,13.7 24.5,16 18.3,18.3 16,24.5 13.7,18.3 7.5,16 13.7,13.7" fill={brass} stroke={slate} strokeWidth="0.85" />
      <polygon points="16,11.4 19.5,16 16,20.6 12.5,16" fill={teal} />
    </svg>
  );
};

export const InDevMonographPanel: React.FC<{ deckType: InDevDeckType }> = ({ deckType }) => {
  const spec = IN_DEV_MONOGRAPH_SPECS[deckType];
  const isHesse = deckType === 'hesse';

  return (
    <div
      data-testid={isHesse ? 'hesse-overture-spec' : `in-dev-monograph-${spec.slug}`}
      data-in-dev-monograph={spec.deckType}
      className="mt-3.5 space-y-3 rounded-xl border border-[#B6985C]/30 bg-[#14110D] p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF5E8]/10 pb-2">
        <span
          data-testid={isHesse ? 'hesse-stage-status' : `in-dev-stage-status-${spec.slug}`}
          className="inline-flex items-center rounded border border-[#B6985C]/45 bg-[#B6985C]/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6CE9A]"
        >
          {spec.statusLabel}
        </span>
        <span className="font-mono text-[10px] tracking-[0.05em] text-[#A89E8E]">
          {spec.backDimensions}
        </span>
      </div>

      <p className="text-[12px] leading-snug text-[#D8CEBC]">{spec.conceptBlurb}</p>

      <div>
        <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#CFA962]">
          Stock &amp; Foil Palette
        </h3>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          {spec.palette.map((token) => (
            <div
              key={`${spec.deckType}-${token.hex}`}
              className="flex items-center gap-2 rounded-lg border border-[#FAF5E8]/10 bg-[#0D0B08] px-2 py-1.5"
            >
              <span
                aria-hidden="true"
                className="h-5 w-5 shrink-0 rounded border border-[#FAF5E8]/20 shadow-inner"
                style={{ backgroundColor: token.hex }}
              />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[11px] font-medium text-[#EFE6D2]">
                  {token.name}{' '}
                  <span className="font-mono text-[10px] text-[#9E9484]">· {token.hex}</span>
                </p>
                <p className="truncate text-[10px] text-[#9E9484]">{token.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#CFA962]">
          {spec.suitSectionHeading}
        </h3>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          {spec.suits.map((item) => (
            <div
              key={`${spec.deckType}-${item.suit}`}
              className="flex items-center gap-2 rounded-lg border border-[#DCD5C7]/40 bg-[#F4F0E6] px-2.5 py-1.5 text-[#24221F]"
            >
              <InDevSuitGlyph
                deckType={spec.deckType}
                suit={item.suit}
                className="h-6 w-6 shrink-0"
              />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] font-semibold tracking-tight text-[#24221F]">
                  {item.suit}
                </p>
                <p className="text-[10px] text-[#4B463F]">{item.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
