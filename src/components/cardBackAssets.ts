import React, { createContext, useMemo } from 'react';
import type { CardBackId } from '../engine/cardBacks';
import cardBackFiligree from '../assets/images/standard_filigree_back.svg';
import cardBackGuilloche from '../assets/images/back_guilloche_banknote.webp';
import cardBackMarbled from '../assets/images/back_marbled_endpaper.webp';
import spanishCardBack from '../assets/images/spanish_card_back.svg';
import cardBackAzulejo from '../assets/images/back_azulejo_tile.webp';
import cardBackCourtyard from '../assets/images/back_courtyard_iron.webp';
import astralCardBack from '../assets/images/astral_card_back.svg';
import tarotCardBack from '../assets/images/tarot_card_back_1797436999247.webp';
import cardBackArmillary from '../assets/images/back_armillary_astrolabe.webp';
import cardBackBotanical from '../assets/images/back_botanical_knotwork.webp';
import pastoralCardBack from '../assets/images/pastoral_card_back.svg';
import euchreCardBack from '../assets/images/euchre_card_back.svg';
import cardBackObservatory from '../assets/images/back_observatory_starchart.webp';
import cardBackDamask from '../assets/images/back_parlor_damask.webp';
import decoCardBack from '../assets/images/deco_card_back.svg';
import thothCardBack from '../assets/images/thoth_card_back_engraved.webp';
import cardBackRose from '../assets/images/back_stained_glass_rose_v3_1798208599006.jpg';
import cardBackAlchemical from '../assets/images/back_alchemical_armillary_v3_1798208952806.jpg';
import cardBackZiggurat from '../assets/images/back_draftsmans_ziggurat_det.jpg';
import adirondackCardBack from '../assets/images/adk_card_back.svg';
import thousandIslandsCardBack from '../assets/images/ti_card_back.svg';
import tarijaCardBack from '../assets/images/tarija_alpaca_back_v2.svg';
import laTigraCardBack from '../assets/images/la_tigra_card_back.svg';
import venetiaCardBack from '../assets/images/venetia_card_back.svg';
import cimarronCardBack from '../assets/images/cimarron_card_back.svg';
import masorahCardBack from '../assets/images/masorah_card_back.svg';
import observatory52CardBack from '../assets/images/observatory_card_back.svg';
import grimmCardBack from '../assets/images/grimm_card_back.svg';
import wonderlandCardBack from '../assets/images/wonderland_card_back.svg';
import wilderCardBack from '../assets/images/wilder_back_v2_final.jpg';
import thumbStandard from '../assets/images/thumbs/thumb_standard.webp';
import thumbSpanish from '../assets/images/thumbs/thumb_spanish.webp';
import thumbEuchre from '../assets/images/thumbs/thumb_euchre.webp';
import thumbTarot from '../assets/images/thumbs/thumb_tarot.webp';
import thumbBotanical from '../assets/images/thumbs/thumb_botanical.webp';
import thumbThoth from '../assets/images/thumbs/thumb_thoth.webp';
import thumbAdirondack from '../assets/images/thumbs/thumb_adirondack.webp';
import thumbThousandIslands from '../assets/images/thumbs/thumb_thousand-islands.webp';
import thumbTarija from '../assets/images/thumbs/thumb_tarija.webp';
import thumbLaTigra from '../assets/images/thumbs/thumb_la-tigra.webp';
import thumbVenetia from '../assets/images/thumbs/thumb_venetia.webp';
import thumbCimarron from '../assets/images/thumbs/thumb_cimarron.webp';
import thumbMasorah from '../assets/images/thumbs/thumb_masorah.webp';
import thumbObservatory52 from '../assets/images/thumbs/thumb_observatory-52.webp';
import thumbGrimm from '../assets/images/thumbs/thumb_grimm.webp';
import thumbWonderland from '../assets/images/thumbs/thumb_wonderland.webp';

export const CARD_BACK_FILIGREE = cardBackFiligree;
export const ADIRONDACK_CARD_BACK = adirondackCardBack;
export const THOUSAND_ISLANDS_CARD_BACK = thousandIslandsCardBack;
export const TARIJA_CARD_BACK = tarijaCardBack;
export const LA_TIGRA_CARD_BACK = laTigraCardBack;
export const EDO_CARD_BACK = '/assets/aistudio/Card_Back_afb34b71.png';
export const VENETIA_CARD_BACK = venetiaCardBack;
export const PROVIDENCE_CARD_BACK = '/assets/aistudio/Card_Back_0ed1c878.png';
export const CIMARRON_CARD_BACK = cimarronCardBack;
export const MASORAH_CARD_BACK = masorahCardBack;
export const OBSERVATORY_52_CARD_BACK = observatory52CardBack;
export const GRIMM_CARD_BACK = grimmCardBack;
export const WONDERLAND_CARD_BACK = wonderlandCardBack;
export const ENCORE_CARD_BACK = '/assets/aistudio/Card_Back_84674634.png';
export const WILDER_CARD_BACK = wilderCardBack;
export const BEN_DAY_CARD_BACK = '/assets/aistudio/Card_Back_3f9d7ce4.jpg';
export const QUIET_HOURS_CARD_BACK = '/assets/aistudio/Quiet_Hours_Card_Back_1ddfe1d0.jpeg';
export const AUDUBON_CARD_BACK = '/assets/aistudio/Card_Back_049f5b66.png';
export const AMENHOTEP_CARD_BACK = '/assets/aistudio/Card_Back_7d9abb05.png';
export const URNES_CARD_BACK = '/assets/aistudio/Card_Back_ed555527.png';
export const MIZAN_CARD_BACK = '/assets/aistudio/Card_Back_33b3448b.png';
export const SPANISH_CARD_BACK = spanishCardBack;
export const PASTORAL_CARD_BACK = pastoralCardBack;
export const ASTRAL_CARD_BACK = astralCardBack;
export const TAROT_CARD_BACK = astralCardBack;
export const DECO_CARD_BACK = decoCardBack;
export const THOTH_CARD_BACK = decoCardBack;
export const EUCHRE_CARD_BACK = euchreCardBack;

export interface CardBackPreferenceValue {
  cardBack: CardBackId;
  matchDeckCardBack: boolean;
}

export const CardBackPreferenceContext = createContext<CardBackPreferenceValue | null>(null);

export const CardBackPreferenceProvider: React.FC<{
  cardBack: CardBackId;
  matchDeckCardBack: boolean;
  children: React.ReactNode;
}> = ({ cardBack, matchDeckCardBack, children }) => {
  const value = useMemo(
    () => ({ cardBack, matchDeckCardBack }),
    [cardBack, matchDeckCardBack]
  );
  return React.createElement(CardBackPreferenceContext.Provider, { value }, children);
};

export interface CardBackArtMeta {
  src: string;
  bgClass: string;
  scaleClass: string;
  thumbScaleClass: string;
  fallbackClass: string;
  medallionBacking: string;
  medallionSurface?: 'dark' | 'paper';
  medallionSizeClass?: string;
}

export const CARD_BACK_ART_META: Record<CardBackId, CardBackArtMeta> = {
  standard: {
    src: CARD_BACK_FILIGREE,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#13382B] to-[#0A1F18]',
    medallionBacking: '#061610',
    medallionSizeClass: 'h-[5.5%]',
  },
  guilloche: {
    src: cardBackGuilloche,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#1C3B61] to-[#11243C]',
    medallionBacking: '#132944',
  },
  marbled: {
    src: cardBackMarbled,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#3B5D53] to-[#213832]',
    medallionBacking: '#334E47',
  },
  adirondack: {
    src: ADIRONDACK_CARD_BACK,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#2A2621] to-[#141210]',
    medallionBacking: '#141210',
    medallionSizeClass: 'h-[5.8%]',
  },
  'thousand-islands': {
    src: THOUSAND_ISLANDS_CARD_BACK,
    bgClass: 'bg-[#F4EDE0]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#223B50] to-[#11202D]',
    medallionBacking: '#261B13',
    medallionSizeClass: 'h-[6.4%]',
  },
  tarija: {
    src: TARIJA_CARD_BACK,
    bgClass: 'bg-[#F1E5CD]',
    scaleClass: 'scale-[1.03]',
    thumbScaleClass: 'scale-[1.02]',
    fallbackClass: 'from-[#6C523D] to-[#2D251F]',
    medallionBacking: '#18100C',
    medallionSizeClass: 'h-[10.2%]',
  },
  'la-tigra': {
    src: LA_TIGRA_CARD_BACK,
    bgClass: 'bg-[#F6F0DF]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#174736] to-[#0B2A1F]',
    medallionBacking: '#0B2A1F',
    medallionSizeClass: 'h-[7.8%]',
  },
  mizan: {
    src: MIZAN_CARD_BACK,
    bgClass: 'bg-[#EFE6D2]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-[1.01]',
    fallbackClass: 'from-[#2B5B6E] to-[#13223D]',
    medallionBacking: '#362718',
    medallionSurface: 'paper',
    medallionSizeClass: 'h-[7.6%]',
  },
  edo: {
    src: EDO_CARD_BACK,
    bgClass: 'bg-[#050505]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#12100E] to-[#050505]',
    medallionBacking: '#050505',
    medallionSizeClass: 'h-[7.2%]',
  },
  venetia: {
    src: VENETIA_CARD_BACK,
    bgClass: 'bg-[#DFCEB0]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#4E1618] to-[#1A1C1B]',
    medallionBacking: '#111211',
    medallionSizeClass: 'h-[7.6%]',
  },
  providence: {
    src: PROVIDENCE_CARD_BACK,
    bgClass: 'bg-[#F1E8D1]',
    scaleClass: 'scale-[1.015]',
    thumbScaleClass: 'scale-[1.015]',
    fallbackClass: 'from-[#4E2441] to-[#0C1829]',
    medallionBacking: '#0B1728',
    medallionSizeClass: 'h-[7.2%]',
  },
  cimarron: {
    src: CIMARRON_CARD_BACK,
    bgClass: 'bg-[#F1EAD7]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#C46B4C] to-[#1E163B]',
    medallionBacking: '#140F2A',
    medallionSizeClass: 'h-[8.0%]',
  },
  masorah: {
    src: MASORAH_CARD_BACK,
    bgClass: 'bg-[#F2E5C3]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#142A54] to-[#7E2228]',
    medallionBacking: '#0B1B3B',
    medallionSizeClass: 'h-[7.8%]',
  },
  'observatory-52': {
    src: OBSERVATORY_52_CARD_BACK,
    bgClass: 'bg-[#F9EACB]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#2C4464] to-[#C86D51]',
    medallionBacking: '#172538',
    medallionSizeClass: 'h-[8.2%]',
  },
  grimm: {
    src: GRIMM_CARD_BACK,
    bgClass: 'bg-[#F6F0DA]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#263B34] to-[#0E1715]',
    medallionBacking: '#0E1715',
    medallionSizeClass: 'h-[7.6%]',
  },
  wonderland: {
    src: WONDERLAND_CARD_BACK,
    bgClass: 'bg-[#F5EED8]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#153B42] to-[#081A1E]',
    medallionBacking: '#081A1E',
    medallionSizeClass: 'h-[7.8%]',
  },
  encore: {
    src: ENCORE_CARD_BACK,
    bgClass: 'bg-[#0F1326]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#221447] to-[#0D1124]',
    medallionBacking: '#170C33',
    medallionSizeClass: 'h-[8.8%]',
  },
  wilder: {
    src: WILDER_CARD_BACK,
    bgClass: 'bg-[#1C261B]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#253523] to-[#121A11]',
    medallionBacking: '#1B261A',
    medallionSizeClass: 'h-[7.8%]',
  },
  'ben-day': {
    src: BEN_DAY_CARD_BACK,
    bgClass: 'bg-[#F2EBD9]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#B63B6C] to-[#1C2438]',
    medallionBacking: '#192030',
    medallionSizeClass: 'h-[7.8%]',
  },
  'quiet-hours': {
    src: QUIET_HOURS_CARD_BACK,
    bgClass: 'bg-[#F6F1E4]',
    scaleClass: 'scale-[1.015]',
    thumbScaleClass: 'scale-[1.015]',
    fallbackClass: 'from-[#18283B] to-[#0C1520]',
    medallionBacking: '#132132',
    medallionSizeClass: 'h-[7.8%]',
  },
  audubon: {
    src: AUDUBON_CARD_BACK,
    bgClass: 'bg-[#F5EFE0]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#3B563D] to-[#1E2E22]',
    medallionBacking: '#2E4731',
    medallionSurface: 'paper',
    medallionSizeClass: 'h-[7.8%]',
  },
  amenhotep: {
    src: AMENHOTEP_CARD_BACK,
    bgClass: 'bg-[#E9DFC8]',
    scaleClass: 'scale-100',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#265363] to-[#18272C]',
    medallionBacking: '#203E47',
    medallionSizeClass: 'h-[7.2%]',
  },
  urnes: {
    src: URNES_CARD_BACK,
    bgClass: 'bg-[#1D1611]',
    scaleClass: 'scale-[1.035]',
    thumbScaleClass: 'scale-[1.035]',
    fallbackClass: 'from-[#2B231D] to-[#120E0B]',
    medallionBacking: '#1D1611',
    medallionSizeClass: 'h-[7.2%]',
  },
  spanish: {
    src: SPANISH_CARD_BACK,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#5A111A] to-[#2F070C]',
    medallionBacking: '#0C0708',
    medallionSizeClass: 'h-[5.0%]',
  },
  azulejo: {
    src: cardBackAzulejo,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#1B4F91] to-[#0F2E57]',
    medallionBacking: '#9A5B1C',
  },
  courtyard: {
    src: cardBackCourtyard,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#7E2C1B] to-[#4A170D]',
    medallionBacking: '#5C351E',
  },
  euchre: {
    src: EUCHRE_CARD_BACK,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#361341] to-[#1B0822]',
    medallionBacking: '#100214',
    medallionSizeClass: 'h-[4.8%]',
  },
  observatory: {
    src: cardBackObservatory,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#1C383B] to-[#0D1E21]',
    medallionBacking: '#2A363B',
  },
  damask: {
    src: cardBackDamask,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#473542] to-[#281E26]',
    medallionBacking: '#3A2C35',
  },
  tarot: {
    src: TAROT_CARD_BACK,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#0D244D] to-[#061229]',
    medallionBacking: '#070E20',
    medallionSizeClass: 'h-[5.0%]',
  },
  armillary: {
    src: cardBackArmillary,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#111D33] to-[#080E1B]',
    medallionBacking: '#0C1524',
  },
  botanical: {
    src: PASTORAL_CARD_BACK,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#28301D] to-[#14180F]',
    medallionBacking: '#140C07',
    medallionSizeClass: 'h-[5.2%]',
  },
  thoth: {
    src: THOTH_CARD_BACK,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#0A0A0C] to-[#040405]',
    medallionBacking: '#050505',
    medallionSizeClass: 'h-[10.5%]',
  },
  rose: {
    src: cardBackRose,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.06]',
    thumbScaleClass: 'scale-[1.05]',
    fallbackClass: 'from-[#18161B] to-[#0B0A0D]',
    medallionBacking: '#121114',
    medallionSizeClass: 'h-[11%]',
  },
  alchemical: {
    src: cardBackAlchemical,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#3A1E42] to-[#1D0E22]',
    medallionBacking: '#271A31',
    medallionSizeClass: 'h-[12%]',
  },
  ziggurat: {
    src: cardBackZiggurat,
    bgClass: 'bg-[#F6EFE0]',
    scaleClass: 'scale-[1.01]',
    thumbScaleClass: 'scale-100',
    fallbackClass: 'from-[#2E3F3D] to-[#1D2625]',
    medallionBacking: '#232F2D',
    medallionSizeClass: 'h-[12%]',
  },
};

const CARD_BACK_THUMB_SRC: Partial<Record<CardBackId, string>> = {
  standard: thumbStandard,
  spanish: thumbSpanish,
  euchre: thumbEuchre,
  tarot: thumbTarot,
  botanical: thumbBotanical,
  thoth: thumbThoth,
  adirondack: thumbAdirondack,
  'thousand-islands': thumbThousandIslands,
  tarija: thumbTarija,
  'la-tigra': thumbLaTigra,
  edo: EDO_CARD_BACK,
  venetia: thumbVenetia,
  providence: PROVIDENCE_CARD_BACK,
  cimarron: thumbCimarron,
  masorah: thumbMasorah,
  'observatory-52': thumbObservatory52,
  grimm: thumbGrimm,
  wonderland: thumbWonderland,
  encore: ENCORE_CARD_BACK,
  wilder: wilderCardBack,
  'ben-day': BEN_DAY_CARD_BACK,
  'quiet-hours': QUIET_HOURS_CARD_BACK,
  audubon: AUDUBON_CARD_BACK,
  amenhotep: AMENHOTEP_CARD_BACK,
  urnes: URNES_CARD_BACK,
  mizan: MIZAN_CARD_BACK,
};

export function getCardBackAssetSrc(backId: CardBackId): string {
  return CARD_BACK_ART_META[backId].src;
}

export function getCardBackThumbSrc(backId: CardBackId): string {
  return CARD_BACK_THUMB_SRC[backId] ?? CARD_BACK_ART_META[backId].src;
}

export function getCardBackThumbScaleClass(backId: CardBackId): string {
  return CARD_BACK_ART_META[backId].thumbScaleClass;
}
