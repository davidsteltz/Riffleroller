import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BEN_DAY_FACE_PAPER_HEX,
  BEN_DAY_RASTER_PLATES,
  getBenDayRasterPlate,
  getBenDaySuitInk,
  getBenDayMajorTitle,
  getBenDayPipCoordinates,
  getBenDayPipSizeClass,
} from './benDayLayout';
import type { PlayingCard } from './decks';

test('Ben-Day paper stock matches sampled Tarot 78 tone', () => {
  assert.equal(BEN_DAY_FACE_PAPER_HEX, '#F4EFE4');
});

test('Ben-Day raster plates map all 22 Major Arcana (0–XXI) and painted Aces', () => {
  assert.equal(BEN_DAY_RASTER_PLATES['major:0'], '/assets/aistudio/00_The_Fool_d73d65a2.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:1'], '/assets/aistudio/01_The_Magician_4165ce31.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:2'], '/assets/aistudio/02_The_High_Priestess_844d565e.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:3'], '/assets/aistudio/03_The_Empress_bf728361.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:4'], '/assets/aistudio/04_The_Emperor_07b12267.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:5'], '/assets/aistudio/05_The_Hierophant_1c7a07ee.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:6'], '/assets/aistudio/06_The_Lovers_d846deb4.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:7'], '/assets/aistudio/07_The_Chariot_6157ae95.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:8'], '/assets/aistudio/08_Strength_459fab35.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:9'], '/assets/aistudio/09_The_Hermit_3c181d2b.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:10'], '/assets/aistudio/10_Wheel_of_Fortune_815753a8.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:11'], '/assets/aistudio/11_Justice_7c60ac7d.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:12'], '/assets/aistudio/12_The_Hanged_Man_63bd8c66.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:13'], '/assets/aistudio/13_Death_5e109600.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:14'], '/assets/aistudio/14_Temperance_65a4afa8.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:15'], '/assets/aistudio/15_The_Devil_aafb150e.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:16'], '/assets/aistudio/16_The_Tower_a636275d.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:17'], '/assets/aistudio/17_The_Star_dc015aaa.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:18'], '/assets/aistudio/18_The_Moon_70f68f04.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:19'], '/assets/aistudio/19_The_Sun_d113da15.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:20'], '/assets/aistudio/20_Judgement_9997b04b.png');
  assert.equal(BEN_DAY_RASTER_PLATES['major:21'], '/assets/aistudio/21_The_World_3a37d69e.png');

  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-0'], '/assets/aistudio/00_The_Fool_d73d65a2.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-1'], '/assets/aistudio/01_The_Magician_4165ce31.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-2'], '/assets/aistudio/02_The_High_Priestess_844d565e.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-3'], '/assets/aistudio/03_The_Empress_bf728361.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-4'], '/assets/aistudio/04_The_Emperor_07b12267.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-5'], '/assets/aistudio/05_The_Hierophant_1c7a07ee.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-6'], '/assets/aistudio/06_The_Lovers_d846deb4.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-7'], '/assets/aistudio/07_The_Chariot_6157ae95.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-8'], '/assets/aistudio/08_Strength_459fab35.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-9'], '/assets/aistudio/09_The_Hermit_3c181d2b.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-10'], '/assets/aistudio/10_Wheel_of_Fortune_815753a8.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-11'], '/assets/aistudio/11_Justice_7c60ac7d.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-12'], '/assets/aistudio/12_The_Hanged_Man_63bd8c66.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-13'], '/assets/aistudio/13_Death_5e109600.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-14'], '/assets/aistudio/14_Temperance_65a4afa8.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-15'], '/assets/aistudio/15_The_Devil_aafb150e.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-16'], '/assets/aistudio/16_The_Tower_a636275d.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-17'], '/assets/aistudio/17_The_Star_dc015aaa.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-18'], '/assets/aistudio/18_The_Moon_70f68f04.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-major-19'], '/assets/aistudio/19_The_Sun_d113da15.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-wands-a'], '/assets/aistudio/Ace_of_Wands_f07af0b9.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-cups-a'], '/assets/aistudio/Ace_of_Cups_c02a88f2.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-swords-a'], '/assets/aistudio/Ace_of_Swords_71568c67.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-pentacles-a'], '/assets/aistudio/Ace_of_Pentacles_91c711dd.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-wands-p'], '/assets/aistudio/Page_of_Wands_4015fe1c.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-cups-p'], '/assets/aistudio/Page_of_Cups_9e3db1b3.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-swords-p'], '/assets/aistudio/Page_of_Swords_fbd31b8f.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-pentacles-p'], '/assets/aistudio/Page_of_Pentacles_68268250.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-wands-kn'], '/assets/aistudio/Knight_of_Wands_dd36e5ee.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-cups-kn'], '/assets/aistudio/Knight_of_Cups_fa189954.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-swords-kn'], '/assets/aistudio/Knight_of_Swords_b464d4a5.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-pentacles-kn'], '/assets/aistudio/Knight_of_Pentacles_747981dc.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-wands-q'], '/assets/aistudio/Queen_of_Wands_60f25159.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-cups-q'], '/assets/aistudio/Queen_of_Cups_8680c333.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-swords-q'], '/assets/aistudio/Queen_of_Swords_353981dd.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-pentacles-q'], '/assets/aistudio/Queen_of_Pentacles_c1433f65.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-wands-k'], '/assets/aistudio/King_of_Wands_6f286a62.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-cups-k'], '/assets/aistudio/King_of_Cups_92be186e.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-swords-k'], '/assets/aistudio/King_of_Swords_47b8a147.png');
  assert.equal(BEN_DAY_RASTER_PLATES['bnd-pentacles-k'], '/assets/aistudio/King_of_Pentacles_e9f801e4.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Wands:1'], '/assets/aistudio/Ace_of_Wands_f07af0b9.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Cups:1'], '/assets/aistudio/Ace_of_Cups_c02a88f2.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Swords:1'], '/assets/aistudio/Ace_of_Swords_71568c67.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Pentacles:1'], '/assets/aistudio/Ace_of_Pentacles_91c711dd.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Wands:11'], '/assets/aistudio/Page_of_Wands_4015fe1c.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Cups:11'], '/assets/aistudio/Page_of_Cups_9e3db1b3.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Swords:11'], '/assets/aistudio/Page_of_Swords_fbd31b8f.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Pentacles:11'], '/assets/aistudio/Page_of_Pentacles_68268250.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Wands:12'], '/assets/aistudio/Knight_of_Wands_dd36e5ee.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Cups:12'], '/assets/aistudio/Knight_of_Cups_fa189954.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Swords:12'], '/assets/aistudio/Knight_of_Swords_b464d4a5.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Pentacles:12'], '/assets/aistudio/Knight_of_Pentacles_747981dc.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Wands:13'], '/assets/aistudio/Queen_of_Wands_60f25159.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Cups:13'], '/assets/aistudio/Queen_of_Cups_8680c333.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Swords:13'], '/assets/aistudio/Queen_of_Swords_353981dd.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Pentacles:13'], '/assets/aistudio/Queen_of_Pentacles_c1433f65.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Wands:14'], '/assets/aistudio/King_of_Wands_6f286a62.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Cups:14'], '/assets/aistudio/King_of_Cups_92be186e.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Swords:14'], '/assets/aistudio/King_of_Swords_47b8a147.png');
  assert.equal(BEN_DAY_RASTER_PLATES['Pentacles:14'], '/assets/aistudio/King_of_Pentacles_e9f801e4.png');
});

test('getBenDayRasterPlate resolves plates for painted majors and null for others', () => {
  const fool: PlayingCard = {
    id: 'bnd-major-0',
    deckType: 'ben-day',
    name: 'The Fool',
    shortRank: '0',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 0,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(fool), '/assets/aistudio/00_The_Fool_d73d65a2.png');

  const magician: PlayingCard = {
    id: 'bnd-major-1',
    deckType: 'ben-day',
    name: 'The Magician',
    shortRank: 'I',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 1,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(magician), '/assets/aistudio/01_The_Magician_4165ce31.png');

  const priestess: PlayingCard = {
    id: 'bnd-major-2',
    deckType: 'ben-day',
    name: 'The High Priestess',
    shortRank: 'II',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 2,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(priestess), '/assets/aistudio/02_The_High_Priestess_844d565e.png');

  const empress: PlayingCard = {
    id: 'bnd-major-3',
    deckType: 'ben-day',
    name: 'The Empress',
    shortRank: 'III',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 3,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(empress), '/assets/aistudio/03_The_Empress_bf728361.png');

  const emperor: PlayingCard = {
    id: 'bnd-major-4',
    deckType: 'ben-day',
    name: 'The Emperor',
    shortRank: 'IV',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 4,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(emperor), '/assets/aistudio/04_The_Emperor_07b12267.png');

  const hierophant: PlayingCard = {
    id: 'bnd-major-5',
    deckType: 'ben-day',
    name: 'The Hierophant',
    shortRank: 'V',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 5,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(hierophant), '/assets/aistudio/05_The_Hierophant_1c7a07ee.png');

  const lovers: PlayingCard = {
    id: 'bnd-major-6',
    deckType: 'ben-day',
    name: 'The Lovers',
    shortRank: 'VI',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 6,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(lovers), '/assets/aistudio/06_The_Lovers_d846deb4.png');

  const chariot: PlayingCard = {
    id: 'bnd-major-7',
    deckType: 'ben-day',
    name: 'The Chariot',
    shortRank: 'VII',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 7,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(chariot), '/assets/aistudio/07_The_Chariot_6157ae95.png');

  const strength: PlayingCard = {
    id: 'bnd-major-8',
    deckType: 'ben-day',
    name: 'Strength',
    shortRank: 'VIII',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 8,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(strength), '/assets/aistudio/08_Strength_459fab35.png');

  const hermit: PlayingCard = {
    id: 'bnd-major-9',
    deckType: 'ben-day',
    name: 'The Hermit',
    shortRank: 'IX',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 9,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(hermit), '/assets/aistudio/09_The_Hermit_3c181d2b.png');

  const wheel: PlayingCard = {
    id: 'bnd-major-10',
    deckType: 'ben-day',
    name: 'Wheel of Fortune',
    shortRank: 'X',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 10,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(wheel), '/assets/aistudio/10_Wheel_of_Fortune_815753a8.png');

  const justice: PlayingCard = {
    id: 'bnd-major-11',
    deckType: 'ben-day',
    name: 'Justice',
    shortRank: 'XI',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 11,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(justice), '/assets/aistudio/11_Justice_7c60ac7d.png');

  const hangedMan: PlayingCard = {
    id: 'bnd-major-12',
    deckType: 'ben-day',
    name: 'The Hanged Man',
    shortRank: 'XII',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 12,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(hangedMan), '/assets/aistudio/12_The_Hanged_Man_63bd8c66.png');

  const death: PlayingCard = {
    id: 'bnd-major-13',
    deckType: 'ben-day',
    name: 'Death',
    shortRank: 'XIII',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 13,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(death), '/assets/aistudio/13_Death_5e109600.png');

  const temperance: PlayingCard = {
    id: 'bnd-major-14',
    deckType: 'ben-day',
    name: 'Temperance',
    shortRank: 'XIV',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 14,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(temperance), '/assets/aistudio/14_Temperance_65a4afa8.png');

  const devil: PlayingCard = {
    id: 'bnd-major-15',
    deckType: 'ben-day',
    name: 'The Devil',
    shortRank: 'XV',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 15,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(devil), '/assets/aistudio/15_The_Devil_aafb150e.png');

  const tower: PlayingCard = {
    id: 'bnd-major-16',
    deckType: 'ben-day',
    name: 'The Tower',
    shortRank: 'XVI',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 16,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(tower), '/assets/aistudio/16_The_Tower_a636275d.png');

  const star: PlayingCard = {
    id: 'bnd-major-17',
    deckType: 'ben-day',
    name: 'The Star',
    shortRank: 'XVII',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 17,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(star), '/assets/aistudio/17_The_Star_dc015aaa.png');

  const moon: PlayingCard = {
    id: 'bnd-major-18',
    deckType: 'ben-day',
    name: 'The Moon',
    shortRank: 'XVIII',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 18,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(moon), '/assets/aistudio/18_The_Moon_70f68f04.png');

  const sun: PlayingCard = {
    id: 'bnd-major-19',
    deckType: 'ben-day',
    name: 'The Sun',
    shortRank: 'XIX',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 19,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(sun), '/assets/aistudio/19_The_Sun_d113da15.png');

  const judgement: PlayingCard = {
    id: 'bnd-major-20',
    deckType: 'ben-day',
    name: 'Judgement',
    shortRank: 'XX',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 20,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(judgement), '/assets/aistudio/20_Judgement_9997b04b.png');

  const world: PlayingCard = {
    id: 'bnd-major-21',
    deckType: 'ben-day',
    name: 'The World',
    shortRank: 'XXI',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 21,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(world), '/assets/aistudio/21_The_World_3a37d69e.png');

  const aceCups: PlayingCard = {
    id: 'bnd-cups-a',
    deckType: 'ben-day',
    name: 'Ace of Cups',
    shortRank: 'A',
    suit: 'Cups',
    suitSymbol: '☽',
    colorTone: 'indigo',
    numericValue: 1,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(aceCups), '/assets/aistudio/Ace_of_Cups_c02a88f2.png');

  const acePentacles: PlayingCard = {
    id: 'bnd-pentacles-a',
    deckType: 'ben-day',
    name: 'Ace of Pentacles',
    shortRank: 'A',
    suit: 'Pentacles',
    suitSymbol: '❖',
    colorTone: 'emerald',
    numericValue: 1,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(acePentacles), '/assets/aistudio/Ace_of_Pentacles_91c711dd.png');

  const aceWands: PlayingCard = {
    id: 'bnd-wands-a',
    deckType: 'ben-day',
    name: 'Ace of Wands',
    shortRank: 'A',
    suit: 'Wands',
    suitSymbol: '✦',
    colorTone: 'gold',
    numericValue: 1,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(aceWands), '/assets/aistudio/Ace_of_Wands_f07af0b9.png');

  const aceSwords: PlayingCard = {
    id: 'bnd-swords-a',
    deckType: 'ben-day',
    name: 'Ace of Swords',
    shortRank: 'A',
    suit: 'Swords',
    suitSymbol: '⚔',
    colorTone: 'dark',
    numericValue: 1,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(aceSwords), '/assets/aistudio/Ace_of_Swords_71568c67.png');

  const kingCups: PlayingCard = {
    id: 'bnd-cups-k',
    deckType: 'ben-day',
    name: 'King of Cups',
    shortRank: 'K',
    suit: 'Cups',
    suitSymbol: '☽',
    colorTone: 'indigo',
    numericValue: 14,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(kingCups), '/assets/aistudio/King_of_Cups_92be186e.png');

  const kingPentacles: PlayingCard = {
    id: 'bnd-pentacles-k',
    deckType: 'ben-day',
    name: 'King of Pentacles',
    shortRank: 'K',
    suit: 'Pentacles',
    suitSymbol: '❖',
    colorTone: 'emerald',
    numericValue: 14,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(kingPentacles), '/assets/aistudio/King_of_Pentacles_e9f801e4.png');

  const kingWands: PlayingCard = {
    id: 'bnd-wands-k',
    deckType: 'ben-day',
    name: 'King of Wands',
    shortRank: 'K',
    suit: 'Wands',
    suitSymbol: '✦',
    colorTone: 'gold',
    numericValue: 14,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(kingWands), '/assets/aistudio/King_of_Wands_6f286a62.png');

  const kingSwords: PlayingCard = {
    id: 'bnd-swords-k',
    deckType: 'ben-day',
    name: 'King of Swords',
    shortRank: 'K',
    suit: 'Swords',
    suitSymbol: '⚔',
    colorTone: 'dark',
    numericValue: 14,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(kingSwords), '/assets/aistudio/King_of_Swords_47b8a147.png');

  const knightCups: PlayingCard = {
    id: 'bnd-cups-kn',
    deckType: 'ben-day',
    name: 'Knight of Cups',
    shortRank: 'Kn',
    suit: 'Cups',
    suitSymbol: '☽',
    colorTone: 'indigo',
    numericValue: 12,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(knightCups), '/assets/aistudio/Knight_of_Cups_fa189954.png');

  const knightPentacles: PlayingCard = {
    id: 'bnd-pentacles-kn',
    deckType: 'ben-day',
    name: 'Knight of Pentacles',
    shortRank: 'Kn',
    suit: 'Pentacles',
    suitSymbol: '❖',
    colorTone: 'emerald',
    numericValue: 12,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(knightPentacles), '/assets/aistudio/Knight_of_Pentacles_747981dc.png');

  const knightWands: PlayingCard = {
    id: 'bnd-wands-kn',
    deckType: 'ben-day',
    name: 'Knight of Wands',
    shortRank: 'Kn',
    suit: 'Wands',
    suitSymbol: '✦',
    colorTone: 'gold',
    numericValue: 12,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(knightWands), '/assets/aistudio/Knight_of_Wands_dd36e5ee.png');

  const knightSwords: PlayingCard = {
    id: 'bnd-swords-kn',
    deckType: 'ben-day',
    name: 'Knight of Swords',
    shortRank: 'Kn',
    suit: 'Swords',
    suitSymbol: '⚔',
    colorTone: 'dark',
    numericValue: 12,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(knightSwords), '/assets/aistudio/Knight_of_Swords_b464d4a5.png');

  const pageWands: PlayingCard = {
    id: 'bnd-wands-p',
    deckType: 'ben-day',
    name: 'Page of Wands',
    shortRank: 'P',
    suit: 'Wands',
    suitSymbol: '✦',
    colorTone: 'gold',
    numericValue: 11,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(pageWands), '/assets/aistudio/Page_of_Wands_4015fe1c.png');

  const pageCups: PlayingCard = {
    id: 'bnd-cups-p',
    deckType: 'ben-day',
    name: 'Page of Cups',
    shortRank: 'P',
    suit: 'Cups',
    suitSymbol: '☽',
    colorTone: 'indigo',
    numericValue: 11,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(pageCups), '/assets/aistudio/Page_of_Cups_9e3db1b3.png');

  const pageSwords: PlayingCard = {
    id: 'bnd-swords-p',
    deckType: 'ben-day',
    name: 'Page of Swords',
    shortRank: 'P',
    suit: 'Swords',
    suitSymbol: '⚔',
    colorTone: 'dark',
    numericValue: 11,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(pageSwords), '/assets/aistudio/Page_of_Swords_fbd31b8f.png');

  const pagePentacles: PlayingCard = {
    id: 'bnd-pentacles-p',
    deckType: 'ben-day',
    name: 'Page of Pentacles',
    shortRank: 'P',
    suit: 'Pentacles',
    suitSymbol: '❖',
    colorTone: 'emerald',
    numericValue: 11,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(pagePentacles), '/assets/aistudio/Page_of_Pentacles_68268250.png');

  const queenWands: PlayingCard = {
    id: 'bnd-wands-q',
    deckType: 'ben-day',
    name: 'Queen of Wands',
    shortRank: 'Q',
    suit: 'Wands',
    suitSymbol: '✦',
    colorTone: 'gold',
    numericValue: 13,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(queenWands), '/assets/aistudio/Queen_of_Wands_60f25159.png');

  const queenCups: PlayingCard = {
    id: 'bnd-cups-q',
    deckType: 'ben-day',
    name: 'Queen of Cups',
    shortRank: 'Q',
    suit: 'Cups',
    suitSymbol: '☽',
    colorTone: 'indigo',
    numericValue: 13,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(queenCups), '/assets/aistudio/Queen_of_Cups_8680c333.png');

  const queenSwords: PlayingCard = {
    id: 'bnd-swords-q',
    deckType: 'ben-day',
    name: 'Queen of Swords',
    shortRank: 'Q',
    suit: 'Swords',
    suitSymbol: '⚔',
    colorTone: 'dark',
    numericValue: 13,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(queenSwords), '/assets/aistudio/Queen_of_Swords_353981dd.png');

  const queenPentacles: PlayingCard = {
    id: 'bnd-pentacles-q',
    deckType: 'ben-day',
    name: 'Queen of Pentacles',
    shortRank: 'Q',
    suit: 'Pentacles',
    suitSymbol: '❖',
    colorTone: 'emerald',
    numericValue: 13,
    isMajorArcana: false,
  };
  assert.equal(getBenDayRasterPlate(queenPentacles), '/assets/aistudio/Queen_of_Pentacles_c1433f65.png');

  // Minor arcana card
  const twoWands: PlayingCard = {
    id: 'bnd-wands-2',
    deckType: 'ben-day',
    name: 'Two of Wands',
    shortRank: '2',
    suit: 'Wands',
    suitSymbol: '✦',
    colorTone: 'gold',
    numericValue: 2,
  };
  assert.equal(getBenDayRasterPlate(twoWands), null);

  // Card from another deck
  const otherDeckCard: PlayingCard = {
    id: 'tarot-major-0',
    deckType: 'tarot',
    name: 'The Fool',
    shortRank: '0',
    suit: 'Major Arcana',
    suitSymbol: '✧',
    colorTone: 'gold',
    numericValue: 0,
    isMajorArcana: true,
  };
  assert.equal(getBenDayRasterPlate(otherDeckCard), null);
});

test('getBenDaySuitInk provides distinctive 4-color process palette', () => {
  assert.equal(getBenDaySuitInk('Wands').hex, '#E05A36');
  assert.equal(getBenDaySuitInk('Cups').hex, '#1F6FA8');
  assert.equal(getBenDaySuitInk('Swords').hex, '#6E3E8C');
  assert.equal(getBenDaySuitInk('Pentacles').hex, '#D99426');
  assert.equal(getBenDaySuitInk('Major Arcana').hex, '#1F3A5C');
});

test('getBenDayMajorTitle formats canonical Roman/English titles', () => {
  assert.equal(getBenDayMajorTitle(0), 'THE FOOL');
  assert.equal(getBenDayMajorTitle(1), 'THE MAGICIAN');
  assert.equal(getBenDayMajorTitle(2), 'THE HIGH PRIESTESS');
  assert.equal(getBenDayMajorTitle(3), 'THE EMPRESS');
});

test('getBenDayPipCoordinates provides balanced coordinates for ranks 2–10', () => {
  for (let rank = 2; rank <= 10; rank++) {
    const coords = getBenDayPipCoordinates(rank);
    assert.equal(coords.length, rank);
    // Ensure all coords are within card bounding box
    for (const [x, y] of coords) {
      assert.ok(x >= 20 && x <= 80, `x coord ${x} should be in 20..80 range`);
      assert.ok(y >= 20 && y <= 80, `y coord ${y} should be in 20..80 range`);
    }
    assert.ok(getBenDayPipSizeClass(rank).length > 0);
  }
});
