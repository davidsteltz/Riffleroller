import React, { useContext, useEffect, useId, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { isTarotDeck, type DeckType, type PlayingCard } from '../engine/decks';
import { formatCardAriaLabel, formatCardShortLabel } from '../engine/brailleAccessibility';
import { EmbossedBrailleMargin } from './EmbossedBrailleMark';
import { CARD_BACKS, DECK_DEFAULT_CARD_BACKS, type CardBackId } from '../engine/cardBacks';
import { useOfflineParlor } from '../engine/offlineParlor';
import { OfflineFallbackPlate } from './OfflineFallbackPlate';
import { BautaMajorPlate, findBautaPlateForPlayingCard } from './BautaCardTemplate';
import { LOOFF_RASTER_PLATES, LooffCardPlate, getLooffRasterPlate } from './LooffCardPlate';
import {
  CimarronCardPlate,
  CimarronSuitGlyph,
  getCimarronRasterPlate,
} from './CimarronCardPlate';
import {
  BenDayCardPlate,
  BenDaySuitGlyph,
  getBenDayRasterPlate,
} from './BenDayCardPlate';
import {
  MizanCardPlate,
  getMizanRasterPlate,
} from './MizanCardPlate';
import {
  MasorahCardPlate,
  getMasorahRasterPlate,
} from './MasorahCardPlate';
import { CardPlateImage } from './CardPlateImage';
import { getTarotCardPlateFullRes } from './TarotArt';
import { getThothCardPlateFullRes } from './ThothArt';
import {
  TAROT_78_CARD_FORMAT,
  getCardBackPlateSpec,
  getDeckFaceGroundColor,
  getTarotSealTokens,
  getTarot78BackAccentToken,
  isTarot78BackLayout,
  isTarot78Format,
  shouldSuppressBackMonogram,
} from '../engine/cardFormat';
import {
  isProgrammaticNumberCard,
  type CardPipRenderMode,
} from '../engine/cardCompactLayout';
import { TarotWaxSeal } from './TarotWaxSeal';
import { Tarot78BackFrame } from './Tarot78BackFrame';
import {
  ASTRAL_CARD_BACK,
  CARD_BACK_ART_META,
  CARD_BACK_FILIGREE,
  CardBackPreferenceContext,
  CardBackPreferenceProvider,
  DECO_CARD_BACK,
  EUCHRE_CARD_BACK,
  PASTORAL_CARD_BACK,
  SPANISH_CARD_BACK,
  TAROT_CARD_BACK,
  THOTH_CARD_BACK,
  getCardBackAssetSrc,
  getCardBackThumbScaleClass,
} from './cardBackAssets';
import jokerGrandArt from '../assets/images/joker_grand_parlor_1797871496628.webp';
import jokerHarlequinArt from '../assets/images/joker_velvet_harlequin_1797871496626.webp';
import euchreJokerGrandArt from '../assets/images/euchre_joker_grand_1797926937310.webp';
import euchreJokerHarlequinArt from '../assets/images/euchre_joker_harlequin_1797926937571.webp';
import spanishJokerGrandArt from '../assets/images/spanish_joker_grand_1797926939468.webp';
import spanishJokerHarlequinArt from '../assets/images/spanish_joker_harlequin_1797926938933.webp';
import tarotJokerGrandArt from '../assets/images/tarot_joker_grand_1797926941461.webp';
import tarotJokerHarlequinArt from '../assets/images/tarot_joker_harlequin_1797926941765.webp';
import thothJokerGrandArt from '../assets/images/ferriss_v2_joker_counterfeit_sun.webp';
import thothJokerHarlequinArt from '../assets/images/ferriss_v2_joker_meridian_jester.webp';
import mizanJokerGrandArt from '../assets/images/mizan_joker_al_jabrs_paradox.webp';
import mizanJokerHarlequinArt from '../assets/images/mizan_joker_eccentric_shamsa.webp';
import benDayJokerGrandArt from '../assets/images/ben_day_joker_wild_panel.webp';
import benDayJokerHarlequinArt from '../assets/images/ben_day_joker_plot_twist.webp';
import { RRMonogramMark } from './RRMonogramMark';
import kingDiamondsUprightArt from '../assets/images/king_diamonds_upright_1797901130660.webp';
import courtQueenArt from '../assets/images/court_queen_woodcut_1797871496684.webp';
import courtJackArt from '../assets/images/court_jack_woodcut_1797871499963.webp';
import spanishCaballoArt from '../assets/images/spanish_caballo_woodcut_1797871502034.webp';
import spanishSotaArt from '../assets/images/spanish_sota_woodcut_1797874137836.webp';
import spanishReyArt from '../assets/images/spanish_rey_woodcut_1797874138572.webp';
import aceSpadesArt from '../assets/images/ace_spades_eye_rr_1797925057235.webp';
import aceHeartsArt from '../assets/images/ace_hearts_woodcut_1797923082636.webp';
import aceClubsArt from '../assets/images/ace_clubs_woodcut_1797923085751.webp';
import aceDiamondsArt from '../assets/images/ace_diamonds_woodcut_1797923084409.webp';
import jackSpadesArt from '../assets/images/jack_spades_woodcut_1797877302209.webp';
import queenSpadesArt from '../assets/images/queen_spades_woodcut_1797877302931.webp';
import kingSpadesArt from '../assets/images/king_spades_woodcut_1797877304744.webp';
import jackHeartsArt from '../assets/images/jack_hearts_woodcut_1797877303039.webp';
import queenHeartsArt from '../assets/images/queen_hearts_woodcut_1797877304086.webp';
import kingHeartsArt from '../assets/images/king_hearts_woodcut_1797877305107.webp';
import jackClubsArt from '../assets/images/jack_clubs_woodcut_1797877320847.webp';
import queenClubsArt from '../assets/images/queen_clubs_woodcut_1797877319199.webp';
import kingClubsArt from '../assets/images/king_clubs_woodcut_1797877321745.webp';
import sotaCopasArt from '../assets/images/sota_copas_woodcut_1797877320337.webp';
import caballoCopasArt from '../assets/images/caballo_copas_woodcut_1797877322021.webp';
import reyCopasArt from '../assets/images/rey_copas_woodcut_1797877321796.webp';
import sotaEspadasArt from '../assets/images/sota_espadas_woodcut_1797877336068.webp';
import caballoEspadasArt from '../assets/images/caballo_espadas_woodcut_1797877336123.webp';
import reyEspadasArt from '../assets/images/rey_espadas_woodcut_1797877337275.webp';
import sotaBastosArt from '../assets/images/sota_bastos_woodcut_1797877338498.webp';
import caballoBastosArt from '../assets/images/caballo_bastos_woodcut_1797877336750.webp';
import reyBastosArt from '../assets/images/rey_bastos_woodcut_1797877338138.webp';
import euchreAceSpadesArt from '../assets/images/euchre_ace_spades_1797901131791.webp';
import euchreAceHeartsArt from '../assets/images/euchre_ace_hearts_1797924010079.webp';
import euchreAceClubsArt from '../assets/images/euchre_ace_clubs_1797924010603.webp';
import euchreAceDiamondsArt from '../assets/images/euchre_ace_diamonds_1797924012647.webp';
import spanishAceOrosArt from '../assets/images/spanish_ace_oros_1797924059322.webp';
import spanishAceCopasArt from '../assets/images/spanish_ace_copas_1797924060128.webp';
import spanishAceEspadasArt from '../assets/images/spanish_ace_espadas_1797924061751.webp';
import spanishAceBastosArt from '../assets/images/spanish_ace_bastos_1797924070324.webp';
import euchreJackSpadesArt from '../assets/images/euchre_jack_spades_1797901131383.webp';
import euchreQueenSpadesArt from '../assets/images/euchre_queen_spades_1797901132472.webp';
import euchreKingSpadesArt from '../assets/images/euchre_king_spades_1797901133051.webp';
import euchreJackHeartsArt from '../assets/images/euchre_jack_hearts_1797901145904.webp';
import euchreQueenHeartsArt from '../assets/images/euchre_queen_hearts_1797901147014.webp';
import euchreKingHeartsArt from '../assets/images/euchre_king_hearts_1797901146403.webp';
import euchreJackClubsArt from '../assets/images/euchre_jack_clubs_1797901146769.webp';
import euchreQueenClubsArt from '../assets/images/euchre_queen_clubs_1797901148453.webp';
import euchreKingClubsArt from '../assets/images/euchre_king_clubs_1797901148140.webp';
import euchreJackDiamondsArt from '../assets/images/euchre_jack_diamonds_1797901161411.webp';
import euchreQueenDiamondsArt from '../assets/images/euchre_queen_diamonds_1797901162218.webp';
import euchreKingDiamondsArt from '../assets/images/euchre_king_diamonds_1797901162228.webp';
import { TarotIllustration } from './TarotArt';
import { ThothEsotericGlyph, ThothIllustration, ThothSuitGlyph } from './ThothArt';
import { CourtPortraitFrame } from './CourtPortraitFrame';
import { EuchreAceEmblem, SpanishAceEmblem } from './AceWoodblockEmblems';
import { CardFaceHiddenContext, useCardFaceHidden, useImageRenderHints } from './ImageLoadingContext';
import adkAceSpadesArt from '../assets/images/adk_euchre_ace_spades_1798346051134.jpg';
import adkAceHeartsArt from '../assets/images/adk_euchre_ace_hearts_1798346051954.jpg';
import adkAceClubsArt from '../assets/images/adk_euchre_ace_clubs_1798346053434.jpg';
import adkAceDiamondsArt from '../assets/images/adk_euchre_ace_diamonds_1798346053175.jpg';
import adkJackSpadesArt from '../assets/images/adk_euchre_jack_spades_v2_1798362874760.jpg';
import adkQueenSpadesArt from '../assets/images/adk_euchre_queen_spades_1798347198221.jpg';
import adkKingSpadesArt from '../assets/images/adk_euchre_king_spades_v2_1798346882197.jpg';
import adkJackHeartsArt from '../assets/images/adk_euchre_jack_hearts_v2_1798362095331.jpg';
import adkQueenHeartsArt from '../assets/images/adk_euchre_queen_hearts_v2_1798361786925.jpg';
import adkKingHeartsArt from '../assets/images/adk_euchre_king_hearts_v3_1798346882248.jpg';
import adkJackClubsArt from '../assets/images/adk_euchre_jack_clubs_1798362061090.jpg';
import adkQueenClubsArt from '../assets/images/adk_euchre_queen_clubs_1798347200194.jpg';
import adkKingClubsArt from '../assets/images/adk_euchre_king_clubs_v2_1798346900000.jpg';
import adkJackDiamondsArt from '../assets/images/adk_euchre_jack_diamonds_v3_1798362877291.jpg';
import adkQueenDiamondsArt from '../assets/images/adk_euchre_queen_diamonds_v3_1798362505884.jpg';
import adkKingDiamondsArt from '../assets/images/adk_king_diamonds_v3_1798363705532.jpg';
import adkJokerGrandArt from '../assets/images/adk_joker_grand.jpg';
import adkJokerHarlequinArt from '../assets/images/adk_joker_harlequin.jpg';
import tiAceSpadesArt from '../assets/images/river_rat_ace_spades_1798369123138.jpg';
import tiAceHeartsArt from '../assets/images/river_rat_ace_hearts_1798369123607.jpg';
import tiAceClubsArt from '../assets/images/river_rat_ace_clubs_1798369126668.jpg';
import tiAceDiamondsArt from '../assets/images/river_rat_ace_diamonds_1798369128640.jpg';
import tiKingSpadesArt from '../assets/images/river_rat_king_spades_1798378099215.jpg';
import tiKingHeartsArt from '../assets/images/river_rat_king_hearts_v3_1798385560671.jpg';
import tiKingDiamondsArt from '../assets/images/river_rat_king_diamonds_1798378104028.jpg';
import tiQueenSpadesArt from '../assets/images/river_rat_queen_spades_1798379074496.jpg';
import tiQueenHeartsArt from '../assets/images/river_rat_queen_hearts_v3.jpg';
import tiQueenDiamondsArt from '../assets/images/river_rat_queen_diamonds_1798379076302.jpg';
import tiQueenClubsArt from '../assets/images/river_rat_queen_clubs_v5_flop.jpg';
import tiJackSpadesArt from '../assets/images/river_rat_jack_spades_1798381653106.jpg';
import tiJackHeartsArt from '../assets/images/river_rat_jack_hearts_1798381656146.jpg';
import tiJackClubsArt from '../assets/images/river_rat_jack_clubs_v2_1798381671845.jpg';
import tiJokerSkiffArt from '../assets/images/river_rat_joker_skiff_full_1798383198597.jpg';
import tiJokerLighthouseArt from '../assets/images/river_rat_joker_lighthouse_full_1798383199603.jpg';
import wndAceSpadesArt from '../assets/images/wnd_ace_spades_1798341329136.jpg';
import wndAceHeartsArt from '../assets/images/wnd_ace_hearts_1798341330868.jpg';
import wndAceClubsArt from '../assets/images/wnd_ace_clubs_1798341334252.jpg';
import wndAceDiamondsArt from '../assets/images/wnd_ace_diamonds_1798341334609.jpg';
import wndKingSpadesArt from '../assets/images/wnd_king_spades_1798341741015.jpg';
import wndKingHeartsArt from '../assets/images/wnd_king_hearts_1798341743942.jpg';
import wndKingClubsArt from '../assets/images/wnd_king_clubs_1798341752499.jpg';
import wndKingDiamondsArt from '../assets/images/wnd_king_diamonds_v2_1798342404487.jpg';
import wndQueenSpadesArt from '../assets/images/wnd_queen_spades_1798342618665.jpg';
import wndQueenHeartsArt from '../assets/images/wnd_queen_hearts_1798342621088.jpg';
import wndQueenClubsArt from '../assets/images/wnd_queen_clubs_1798342620833.jpg';
import wndQueenDiamondsArt from '../assets/images/wnd_queen_diamonds_1798342622204.jpg';
import wndJackSpadesArt from '../assets/images/wnd_jack_spades_1798342868343.jpg';
import wndJackHeartsArt from '../assets/images/wnd_jack_hearts_1798342871432.jpg';
import wndJackClubsArt from '../assets/images/wnd_jack_clubs_1798342872932.jpg';
import wndJackDiamondsArt from '../assets/images/wnd_jack_diamonds_1798342872576.jpg';
import wndJokerEngraverArt from '../assets/images/wnd_joker_engraver_1798343085969.jpg';
import wndJokerClockmakerArt from '../assets/images/wnd_joker_clockmaker_1798343085990.jpg';
import tarAceOrosArt from '../assets/images/tar_ace_oros_1798344028902.jpg';
import tarAceCopasArt from '../assets/images/tar_ace_copas_1798344031643.jpg';
import tarAceEspadasArt from '../assets/images/tar_ace_espadas_1798344033253.jpg';
import tarAceBastosArt from '../assets/images/tar_ace_bastos_1798344033903.jpg';
import tarKingOrosArt from '../assets/images/tar_king_oros_1798344647387.jpg';
import tarKingCopasArt from '../assets/images/tar_king_copas_1798344648497.jpg';
import tarKingEspadasArt from '../assets/images/tar_king_espadas_1798344650371.jpg';
import tarKingBastosArt from '../assets/images/tar_king_bastos_v2_1798344680854.jpg';
import tarCaballoOrosArt from '../assets/images/tar_caballo_oros_v2_1798345105473.jpg';
import tarCaballoCopasArt from '../assets/images/tar_caballo_copas_1798345083455.jpg';
import tarCaballoEspadasArt from '../assets/images/tar_caballo_espadas_v2_1798345105815.jpg';
import tarCaballoBastosArt from '../assets/images/tar_caballo_bastos_v2_1798345106287.jpg';
import tarSotaOrosArt from '../assets/images/tar_sota_oros_1798345353047.jpg';
import tarSotaCopasArt from '../assets/images/tar_sota_copas_1798345354463.jpg';
import tarSotaEspadasArt from '../assets/images/tar_sota_espadas_1798345356339.jpg';
import tarSotaBastosArt from '../assets/images/tar_sota_bastos_1798345357493.jpg';
import tarJokerDiabloArt from '../assets/images/tar_joker_diablo_1798359818713.jpg';
import tarJokerAlpacaArt from '../assets/images/tar_joker_alpaca_v2_1798361251647.jpg';
import {
  ThousandIslandsChartWatermark,
  ThousandIslandsCornerMapleSprig,
  ThousandIslandsCourtStudySvg,
  ThousandIslandsJokerStudySvg,
  ThousandIslandsPaperGrain,
  ThousandIslandsPipGlyph,
  ThousandIslandsSuitGlyph,
} from './ThousandIslandsArt';
import {
  TarijaAcePlateSvg,
  TarijaCourtPlateSvg,
  TarijaJokerPlateSvg,
  TarijaLoomWatermark,
  TarijaPipFrame,
  TarijaSuitGlyph,
} from './TarijaArt';
import {
  LaTigraAcePlateSvg,
  LaTigraCanopyWatermark,
  LaTigraCourtPlateSvg,
  LaTigraJokerPlateSvg,
  LaTigraSuitGlyph,
} from './LaTigraArt';
import { WonderlandPipFrame, WonderlandSuitGlyph } from './WonderlandArt';
import {
  EmeraldFiligreeInnerFrameChrome,
  EmeraldFiligreeOuterChrome,
  EmeraldFiligreeSheenOverlay,
} from './EmeraldFiligreeFaceLayers';
import {
  MajoInnerPipChrome,
  MajoOuterChrome,
  MajoSheenOverlay,
} from './MajoFaceLayers';
import {
  VictoriaInnerFrameChrome,
  VictoriaOuterChrome,
  VictoriaSheenOverlay,
} from './VictoriaFaceLayers';

export { ThousandIslandsSuitGlyph, TarijaSuitGlyph, LaTigraSuitGlyph, WonderlandSuitGlyph };

interface CourtPortraitEntry {
  src: string;
  fitClass: string;
  hasBakedFrame?: boolean;
}

const FRENCH_COURT_PORTRAITS: Record<string, Record<number, CourtPortraitEntry>> = {
  Diamonds: {
    11: { src: courtJackArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.15] origin-[50%_52%] sepia-[0.16] contrast-[1.04]' },
    12: { src: courtQueenArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.18] origin-[50%_55%] sepia-[0.12] contrast-[1.12] brightness-[0.95]' },
    13: { src: kingDiamondsUprightArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.40] origin-[50%_44%] sepia-[0.14] brightness-[0.98] contrast-[1.05]' },
  },
  Spades: {
    11: { src: jackSpadesArt, fitClass: 'object-cover object-top scale-[1.04] origin-bottom brightness-[1.03] contrast-[1.05]' },
    12: { src: queenSpadesArt, fitClass: 'object-cover object-top scale-[1.03] origin-center brightness-[1.03] contrast-[1.05]' },
    13: { src: kingSpadesArt, fitClass: 'object-cover object-top scale-[1.04] origin-center brightness-[1.03] contrast-[1.05]' },
  },
  Hearts: {
    11: { src: jackHeartsArt, fitClass: 'object-cover object-center scale-[1.10] origin-[50%_62%] brightness-[1.03] contrast-[1.05]' },
    12: { src: queenHeartsArt, fitClass: 'object-cover object-center scale-[1.18] origin-[50%_46%] brightness-[1.03] contrast-[1.06]' },
    13: { src: kingHeartsArt, fitClass: 'object-cover object-center scale-[1.14] origin-[50%_62%] brightness-[1.03] contrast-[1.05]' },
  },
  Clubs: {
    11: { src: jackClubsArt, fitClass: 'object-cover object-center scale-[1.11] origin-[50%_54%] brightness-[1.03] contrast-[1.05]' },
    12: { src: queenClubsArt, fitClass: 'object-cover object-center scale-[1.12] origin-[50%_64%] brightness-[1.03] contrast-[1.05]' },
    13: { src: kingClubsArt, fitClass: 'object-cover object-center scale-[1.07] origin-center brightness-[1.03] contrast-[1.05]' },
  },
};

const ADIRONDACK_COURT_PORTRAITS: Record<string, Record<number, CourtPortraitEntry>> = {
  Spades: {
    11: { src: adkJackSpadesArt, fitClass: 'object-contain object-center contrast-[1.03]' },
    12: { src: adkQueenSpadesArt, fitClass: 'object-contain object-center contrast-[1.03]' },
    13: { src: adkKingSpadesArt, fitClass: 'object-contain object-center contrast-[1.03]' },
  },
  Hearts: {
    11: { src: adkJackHeartsArt, fitClass: 'object-contain object-center contrast-[1.03]' },
    12: { src: adkQueenHeartsArt, fitClass: 'object-contain object-center contrast-[1.03]' },
    13: { src: adkKingHeartsArt, fitClass: 'object-contain object-center contrast-[1.03]' },
  },
  Clubs: {
    11: { src: adkJackClubsArt, fitClass: 'object-contain object-center contrast-[1.03]' },
    12: { src: adkQueenClubsArt, fitClass: 'object-contain object-center contrast-[1.03]' },
    13: { src: adkKingClubsArt, fitClass: 'object-contain object-center contrast-[1.03]' },
  },
  Diamonds: {
    11: { src: adkJackDiamondsArt, fitClass: 'object-contain object-center contrast-[1.03]' },
    12: { src: adkQueenDiamondsArt, fitClass: 'object-contain object-center contrast-[1.03]' },
    13: { src: adkKingDiamondsArt, fitClass: 'object-contain object-center contrast-[1.03]' },
  },
};

const THOUSAND_ISLANDS_COURT_PORTRAITS: Record<string, Partial<Record<number, CourtPortraitEntry>>> = {
  Spades: {
    11: { src: tiJackSpadesArt, fitClass: 'object-contain object-center' },
    12: { src: tiQueenSpadesArt, fitClass: 'object-contain object-center' },
    13: { src: tiKingSpadesArt, fitClass: 'object-contain object-center' },
  },
  Hearts: {
    11: { src: tiJackHeartsArt, fitClass: 'object-contain object-center' },
    12: { src: tiQueenHeartsArt, fitClass: 'object-contain object-center' },
    13: { src: tiKingHeartsArt, fitClass: 'object-contain object-center' },
  },
  Diamonds: {
    11: {
      src: '/assets/aistudio/Jack_of_Diamonds_NoPips_7b73ee77.jpg',
      fitClass: 'object-contain object-center [clip-path:inset(6.2%_8.4%)] scale-[1.13]',
    },
    12: { src: tiQueenDiamondsArt, fitClass: 'object-contain object-center' },
    13: { src: tiKingDiamondsArt, fitClass: 'object-contain object-center' },
  },
  Clubs: {
    11: { src: tiJackClubsArt, fitClass: 'object-contain object-center' },
    12: { src: tiQueenClubsArt, fitClass: 'object-contain object-center' },
    13: {
      src: '/assets/aistudio/King_of_Clubs_NoPips_v2_3acf6120.jpg',
      fitClass: 'object-contain object-center',
    },
  },
};

const TARIJA_COURT_PORTRAITS: Record<string, Partial<Record<number, CourtPortraitEntry>>> = {
  Oros: {
    10: { src: tarSotaOrosArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
    11: { src: tarCaballoOrosArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
    12: { src: tarKingOrosArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
  },
  Copas: {
    10: { src: tarSotaCopasArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
    11: { src: tarCaballoCopasArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
    12: { src: tarKingCopasArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
  },
  Espadas: {
    10: { src: tarSotaEspadasArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
    11: { src: tarCaballoEspadasArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
    12: { src: tarKingEspadasArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
  },
  Bastos: {
    10: { src: tarSotaBastosArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
    11: { src: tarCaballoBastosArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
    12: { src: tarKingBastosArt, fitClass: 'object-contain object-center rounded-[4px] contrast-[1.02]' },
  },
};

const LA_TIGRA_COURT_PORTRAITS: Record<string, Partial<Record<number, CourtPortraitEntry>>> = {};

const WONDERLAND_COURT_PORTRAITS: Record<string, Partial<Record<number, CourtPortraitEntry>>> = {
  Spades: {
    11: { src: wndJackSpadesArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
    12: { src: wndQueenSpadesArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
    13: { src: wndKingSpadesArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
  },
  Hearts: {
    11: { src: wndJackHeartsArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
    12: { src: wndQueenHeartsArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
    13: { src: wndKingHeartsArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
  },
  Diamonds: {
    11: { src: wndJackDiamondsArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
    12: { src: wndQueenDiamondsArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
    13: { src: wndKingDiamondsArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
  },
  Clubs: {
    11: { src: wndJackClubsArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
    12: { src: wndQueenClubsArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
    13: { src: wndKingClubsArt, fitClass: 'object-contain object-center contrast-[1.03] saturate-[0.98]' },
  },
};

const EUCHRE_COURT_PORTRAITS: Record<string, Record<number, CourtPortraitEntry>> = {
  Spades: {
    11: { src: euchreJackSpadesArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.18] origin-center contrast-[1.05]' },
    12: { src: euchreQueenSpadesArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.24] origin-[50%_54%] contrast-[1.05]' },
    13: { src: euchreKingSpadesArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.22] origin-[50%_46%] contrast-[1.05]' },
  },
  Hearts: {
    11: { src: euchreJackHeartsArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.24] origin-[50%_52%] contrast-[1.05]' },
    12: { src: euchreQueenHeartsArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.20] origin-center contrast-[1.05]' },
    13: { src: euchreKingHeartsArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.22] origin-center contrast-[1.05]' },
  },
  Clubs: {
    11: { src: euchreJackClubsArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.20] origin-center contrast-[1.05]' },
    12: { src: euchreQueenClubsArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.24] origin-[50%_46%] contrast-[1.05]' },
    13: { src: euchreKingClubsArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.20] origin-center contrast-[1.05]' },
  },
  Diamonds: {
    11: { src: euchreJackDiamondsArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.24] origin-center contrast-[1.05]' },
    12: { src: euchreQueenDiamondsArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.24] origin-[50%_53%] contrast-[1.05]' },
    13: { src: euchreKingDiamondsArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.22] origin-center contrast-[1.05]' },
  },
};

const SPANISH_COURT_PORTRAITS: Record<string, Record<number, CourtPortraitEntry>> = {
  Oros: {
    10: { src: spanishSotaArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.14] origin-[50%_52%] sepia-[0.14] contrast-[1.06] brightness-[0.98]' },
    11: { src: spanishCaballoArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.06] origin-center sepia-[0.14] contrast-[1.06] brightness-[0.98]' },
    12: { src: spanishReyArt, hasBakedFrame: true, fitClass: 'object-cover object-center scale-[1.10] origin-[50%_52%] sepia-[0.08] contrast-[1.04]' },
  },
  Copas: {
    10: { src: sotaCopasArt, fitClass: 'object-cover object-center scale-[1.05] origin-[50%_56%] brightness-[1.02] contrast-[1.05]' },
    11: { src: caballoCopasArt, fitClass: 'object-cover object-center scale-[1.12] origin-[50%_58%] brightness-[1.02] contrast-[1.06]' },
    12: { src: reyCopasArt, fitClass: 'object-cover object-center scale-[1.06] origin-[50%_62%] brightness-[1.02] contrast-[1.05]' },
  },
  Espadas: {
    10: { src: sotaEspadasArt, fitClass: 'object-cover object-center scale-[1.08] origin-[50%_52%] brightness-[1.02] contrast-[1.05]' },
    11: { src: caballoEspadasArt, fitClass: 'object-cover object-[50%_42%] scale-[1.02] origin-center brightness-[1.02] contrast-[1.05]' },
    12: { src: reyEspadasArt, fitClass: 'object-cover object-[50%_38%] scale-[1.02] origin-center brightness-[1.02] contrast-[1.05]' },
  },
  Bastos: {
    10: { src: sotaBastosArt, fitClass: 'object-cover object-center scale-[1.09] origin-[50%_52%] brightness-[1.02] contrast-[1.05]' },
    11: { src: caballoBastosArt, fitClass: 'object-cover object-center scale-[1.10] origin-[50%_52%] brightness-[1.02] contrast-[1.06]' },
    12: { src: reyBastosArt, fitClass: 'object-cover object-center scale-[1.11] origin-[50%_56%] brightness-[1.02] contrast-[1.05]' },
  },
};

export {
  CARD_BACK_FILIGREE,
  SPANISH_CARD_BACK,
  ASTRAL_CARD_BACK,
  TAROT_CARD_BACK,
  EUCHRE_CARD_BACK,
  PASTORAL_CARD_BACK,
  DECO_CARD_BACK,
  THOTH_CARD_BACK,
  CardBackPreferenceProvider,
  getCardBackAssetSrc,
  getCardBackThumbScaleClass,
};

interface CardBackProps {
  deckType: DeckType;
  /** Optional explicit card back override (bypasses tabletop personal preference). */
  backId?: CardBackId;
  /** When true, always renders the native back for `deckType` (e.g. Gallery proofs). */
  ignorePreference?: boolean;
  className?: string;
  alt?: string;
}

export const CardBackArt: React.FC<CardBackProps> = ({
  deckType,
  backId,
  ignorePreference = false,
  className = '',
  alt = '',
}) => {
  const [failedBacks, setFailedBacks] = useState<Partial<Record<CardBackId, boolean>>>({});
  const imageHints = useImageRenderHints();
  const offline = useOfflineParlor();
  const pref = useContext(CardBackPreferenceContext);
  const effectiveBackId: CardBackId =
    backId ??
    (ignorePreference || !pref || pref.matchDeckCardBack
      ? DECK_DEFAULT_CARD_BACKS[deckType]
      : pref.cardBack);
  const meta = CARD_BACK_ART_META[effectiveBackId];
  const imgError = Boolean(failedBacks[effectiveBackId]);
  const originDeck = CARD_BACKS[effectiveBackId]?.deckOrigin ?? deckType;
  const offlineBlocked =
    !offline.isOnline &&
    (imgError || (offline.prefs.optedIn && !offline.isDeckSavedOffline(originDeck)));
  const isMonochromeBack = effectiveBackId === 'adirondack';
  const isEdoBack = effectiveBackId === 'edo';
  const isVenetiaBack = effectiveBackId === 'venetia';
  const isProvidenceBack = effectiveBackId === 'providence';
  const isCimarronBack = effectiveBackId === 'cimarron';
  const isMasorahBack = effectiveBackId === 'masorah';
  const isObservatory52Back = effectiveBackId === 'observatory-52';
  const isGrimmBack = effectiveBackId === 'grimm';
  const isWonderlandBack = effectiveBackId === 'wonderland';
  const isEncoreBack = effectiveBackId === 'encore';
  const isLaTigraBack = effectiveBackId === 'la-tigra';
  const isTarijaBack = effectiveBackId === 'tarija';
  const isStandardBack = effectiveBackId === 'standard';
  const isSpanishBack = effectiveBackId === 'spanish';
  const isEuchreBack = effectiveBackId === 'euchre';
  const isPastoralBack = effectiveBackId === 'botanical';
  const isAstralBack = effectiveBackId === 'tarot';
  const isDecoBack = effectiveBackId === 'thoth';
  const isBenDayBack = effectiveBackId === 'ben-day';
  const isQuietHoursBack = effectiveBackId === 'quiet-hours';
  const isMizanBack = effectiveBackId === 'mizan';
  const isWilderBack = effectiveBackId === 'wilder';
  const isAudubonBack = effectiveBackId === 'audubon';
  const isAmenhotepBack = effectiveBackId === 'amenhotep';
  const isUrnesBack = effectiveBackId === 'urnes';
  const isSweetgrassBack = effectiveBackId === 'sweetgrass';
  const isHarveyBack = effectiveBackId === 'harvey';
  const isHesseBack = effectiveBackId === 'hesse';
  const isNorthCountryBack = effectiveBackId === 'north-country';
  const isTarot78Back = isTarot78BackLayout(effectiveBackId, deckType);
  const showCenterMonogram =
    !offlineBlocked && !imgError && !shouldSuppressBackMonogram(effectiveBackId, deckType);
  const plateSpec = getCardBackPlateSpec(effectiveBackId, deckType);
  const tarotAccentToken = isTarot78Back ? getTarot78BackAccentToken(effectiveBackId, deckType) : null;

  const isArmillaryBack = effectiveBackId === 'armillary';
  const isRoseBack = effectiveBackId === 'rose';
  const isAlchemicalBack = effectiveBackId === 'alchemical';
  const isZigguratBack = effectiveBackId === 'ziggurat';

  const centerMonogramToneClass = isMonochromeBack
    ? 'opacity-[0.68] saturate-[0.44] brightness-[0.82] contrast-[1.08]'
    : isEdoBack
      ? 'opacity-[0.84] brightness-[0.94] saturate-[0.90] contrast-[1.04] drop-shadow-[0_1px_3px_rgba(205,165,86,0.22)]'
      : isVenetiaBack
        ? 'brightness-[1.06] saturate-[0.94] contrast-[1.12] drop-shadow-[0_2.5px_5px_rgba(5,4,3,0.96)] drop-shadow-[0_0_2.5px_rgba(232,198,116,0.30)]'
        : isProvidenceBack
          ? 'brightness-[1.09] saturate-[0.96] contrast-[1.14] drop-shadow-[0_2.5px_5px_rgba(4,9,17,0.96)] drop-shadow-[0_0_2.5px_rgba(238,206,128,0.32)]'
          : isCimarronBack
            ? 'brightness-[1.08] saturate-[0.96] contrast-[1.13] drop-shadow-[0_2.5px_5px_rgba(10,7,20,0.96)] drop-shadow-[0_0_2.5px_rgba(234,196,108,0.34)]'
            : isMasorahBack
              ? 'brightness-[1.09] saturate-[0.98] contrast-[1.14] drop-shadow-[0_2.5px_5px_rgba(3,7,18,0.96)] drop-shadow-[0_0_2.5px_rgba(238,204,122,0.34)]'
              : isObservatory52Back
                ? 'brightness-[1.09] saturate-[0.96] contrast-[1.13] drop-shadow-[0_2.5px_5px_rgba(8,14,26,0.96)] drop-shadow-[0_0_2.5px_rgba(238,200,116,0.34)]'
                : isGrimmBack
                  ? 'brightness-[1.09] saturate-[0.96] contrast-[1.14] drop-shadow-[0_2.5px_5px_rgba(5,9,8,0.96)] drop-shadow-[0_0_2.5px_rgba(232,198,118,0.34)]'
                  : isWonderlandBack
                    ? 'brightness-[1.10] saturate-[0.98] contrast-[1.14] drop-shadow-[0_2.5px_5px_rgba(3,10,12,0.96)] drop-shadow-[0_0_2.5px_rgba(238,204,122,0.36)]'
                    : isEncoreBack
                      ? 'brightness-[1.12] saturate-[0.94] contrast-[1.14] drop-shadow-[0_2.5px_5px_rgba(7,3,18,0.98)] drop-shadow-[0_0_3px_rgba(248,225,156,0.40)]'
                      : isLaTigraBack
                        ? 'brightness-[1.09] saturate-[0.98] contrast-[1.14] drop-shadow-[0_2.5px_5px_rgba(4,16,11,0.96)] drop-shadow-[0_0_2.5px_rgba(236,202,120,0.34)]'
                        : isTarijaBack
                          ? 'brightness-[0.97] saturate-[0.94] contrast-[1.08] drop-shadow-[0_2px_4px_rgba(12,6,2,0.88)] drop-shadow-[0_0_2px_rgba(222,182,98,0.26)]'
                          : isStandardBack
                            ? 'brightness-[1.07] saturate-[0.98] contrast-[1.10] drop-shadow-[0_1.5px_3px_rgba(2,10,6,0.94)] drop-shadow-[0_0_2.5px_rgba(240,210,126,0.34)]'
                            : isSpanishBack
                              ? 'brightness-[1.04] saturate-[0.92] contrast-[1.10] drop-shadow-[0_2px_3.5px_rgba(2,1,1,0.96)] drop-shadow-[0_0_2px_rgba(222,180,94,0.28)]'
                              : isEuchreBack
                                ? 'brightness-[1.06] saturate-[0.96] contrast-[1.10] drop-shadow-[0_2px_4px_rgba(10,2,14,0.95)] drop-shadow-[0_0_2.5px_rgba(235,198,110,0.30)]'
                                : isPastoralBack
                                  ? 'brightness-[1.08] saturate-[0.96] contrast-[1.12] drop-shadow-[0_2px_4px_rgba(14,8,4,0.96)] drop-shadow-[0_0_2.5px_rgba(240,210,126,0.34)]'
                                  : isAstralBack
                                    ? 'brightness-[1.09] saturate-[0.98] contrast-[1.12] drop-shadow-[0_2px_4px_rgba(2,5,12,0.96)] drop-shadow-[0_0_2.5px_rgba(244,216,136,0.34)]'
                                    : isDecoBack
                                      ? 'brightness-[1.12] saturate-[0.98] contrast-[1.15] drop-shadow-[0_2.5px_5px_rgba(0,0,0,0.98)] drop-shadow-[0_0_3px_rgba(248,220,135,0.38)]'
                                      : isArmillaryBack || isRoseBack || isAlchemicalBack || isZigguratBack
                                        ? 'opacity-[0.94] contrast-[1.04]'
                                        : '';

  const centerMonogramVariant =
    isEdoBack ||
    isVenetiaBack ||
    isProvidenceBack ||
    isCimarronBack ||
    isMasorahBack ||
    isObservatory52Back ||
    isGrimmBack ||
    isWonderlandBack ||
    isEncoreBack ||
    isLaTigraBack ||
    isTarijaBack ||
    isStandardBack ||
    isSpanishBack ||
    isEuchreBack ||
    isPastoralBack ||
    isAstralBack ||
    isDecoBack
      ? 'foil'
      : 'card-deboss';

  const renderCenterMonogram = (zClass: string) => (
    <div
      data-layer="4"
      data-back-monogram="true"
      className={`pointer-events-none absolute inset-0 ${zClass} flex items-center justify-center ${centerMonogramToneClass}`}
    >
      <RRMonogramMark
        variant={centerMonogramVariant}
        backingColor={meta.medallionBacking}
        surface={meta.medallionSurface ?? 'dark'}
        className={`${meta.medallionSizeClass ?? 'h-[9%]'} w-auto aspect-square`}
      />
    </div>
  );

  return (
    <div
      data-card-back={effectiveBackId}
      data-card-format={isTarot78Back ? 'tarot78' : 'standard'}
      style={{ backgroundColor: plateSpec.groundColor }}
      className={`relative overflow-hidden rounded-[12px] border ${
        isTarot78Back
          ? isVenetiaBack
            ? 'border-[#DFCEB0]/92'
            : isMasorahBack
              ? 'border-[#F2E5C3]/92'
              : isGrimmBack
                ? 'border-[#F6F0DA]/92'
                : isBenDayBack
                  ? 'border-[#F2EBD9]/95'
                  : isSweetgrassBack
                    ? 'border-[#F5DDBC]/94'
                    : isHarveyBack
                      ? 'border-[#E2CCAE]/94'
                      : isHesseBack
                        ? 'border-[#DCD5C7]/94'
                        : 'border-[#EDE4CF]/88'
          : isEdoBack
          ? 'border-[#1E1A15]/95'
          : isEncoreBack
            ? 'border-[#1B172B]/95'
            : isUrnesBack
              ? 'border-[#3A322B]/95'
              : isVenetiaBack
                ? 'border-[#DFCEB0]/92'
                : isProvidenceBack
                  ? 'border-[#EEE4CB]/92'
                  : isCimarronBack
                    ? 'border-[#F1EAD7]/92'
                    : isMasorahBack
                      ? 'border-[#F2E5C3]/92'
                      : isObservatory52Back
                        ? 'border-[#F9EACB]/92'
                        : isGrimmBack
                          ? 'border-[#F6F0DA]/92'
                          : isWonderlandBack
                            ? 'border-[#F5EED8]/92'
                            : isWilderBack
                              ? 'border-[#ECE8DA]/94'
                              : isBenDayBack
                                ? 'border-[#F2EBD9]/95'
                                : isQuietHoursBack
                                  ? 'border-[#F6F1E4]/95'
                                  : isMizanBack
                                    ? 'border-[#EFE6D2]/94'
                                    : isAudubonBack
                                      ? 'border-[#F2EAD6]/95'
                                      : isAmenhotepBack
                                        ? 'border-[#E6DAC0]/95'
                                        : isLaTigraBack
                                          ? 'border-[#F6F0DF]/92'
                                          : isHesseBack
                                            ? 'border-[#DCD5C7]/94'
                                            : isNorthCountryBack
                                              ? 'border-[#1C2C46]/95'
                                              : 'border-[#EDE4CF]/88'
      } shadow-[0_1.5px_0_rgba(18,13,8,0.52),0_8px_22px_rgba(0,0,0,0.48)] ${className}`}
    >
      {offlineBlocked ? (
        <OfflineFallbackPlate compact className="rounded-[10px]" />
      ) : !imgError ? (
        isTarot78Back ? (
          <>
            {/* Layer 2: Mounted Art Plate clearing left/right double-hairline rules inside a crisp 1px ink-toned hairline matte border */}
            <div
              data-card-plate-inset="tarot78-back"
              className="relative z-10 flex h-full w-full items-center justify-center"
              style={{
                paddingTop: `${plateSpec.paddingYPercent}%`,
                paddingBottom: `${plateSpec.paddingYPercent}%`,
                paddingLeft: `${plateSpec.paddingXPercent}%`,
                paddingRight: `${plateSpec.paddingXPercent}%`,
              }}
            >
              <div
                data-tarot-plate-frame="true"
                style={{
                  borderColor: plateSpec.matteBorderColor,
                  backgroundColor: plateSpec.groundColor,
                }}
                className="relative w-full max-h-full overflow-hidden rounded-none border"
              >
                <CardPlateImage
                  src={meta.src}
                  alt={alt}
                  aria-hidden={alt ? undefined : true}
                  loading={imageHints.loading}
                  decoding={imageHints.decoding}
                  fetchPriority={imageHints.fetchPriority}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedBacks((prev) => ({ ...prev, [effectiveBackId]: true }))}
                  style={
                    plateSpec.cornerTrimPercent > 0
                      ? {
                          clipPath: `inset(${plateSpec.cornerTrimPercent}%)`,
                          transform: `scale(${plateSpec.cornerTrimScale.toFixed(4)})`,
                          transformOrigin: 'center center',
                        }
                      : undefined
                  }
                  className="block w-full h-auto max-h-full object-contain rounded-none select-none pointer-events-none"
                />
                {/* Layer 4: Centered RR monogram inside the mounted plate's medallion (above Layer 2 plate, below outer Layer 5 paper tooth/sheen) */}
                {showCenterMonogram && renderCenterMonogram('z-20')}
              </div>
            </div>

            {/* Layer 4: Quiet 180°-symmetrical frame */}
            {tarotAccentToken && (
              <Tarot78BackFrame
                stroke={tarotAccentToken.stroke}
                opacity={tarotAccentToken.opacity}
                className="z-10"
              />
            )}
          </>
        ) : (
          /* Layer 2: Contain-fitted art plate inside balanced safe inset so all four outer hairline corners clear the rounded card silhouette */
          <div
            data-card-plate-inset="standard-back"
            className="relative z-10 flex h-full w-full items-center justify-center"
            style={{
              paddingTop: `${plateSpec.paddingYPercent}%`,
              paddingBottom: `${plateSpec.paddingYPercent}%`,
              paddingLeft: `${plateSpec.paddingXPercent}%`,
              paddingRight: `${plateSpec.paddingXPercent}%`,
            }}
          >
            <CardPlateImage
              src={meta.src}
              alt={alt}
              aria-hidden={alt ? undefined : true}
              loading={imageHints.loading}
              decoding={imageHints.decoding}
              fetchPriority={imageHints.fetchPriority}
              referrerPolicy="no-referrer"
              onError={() => setFailedBacks((prev) => ({ ...prev, [effectiveBackId]: true }))}
              style={
                plateSpec.cornerTrimPercent > 0
                  ? { clipPath: `inset(${plateSpec.cornerTrimPercent}%)` }
                  : undefined
              }
              className={`max-h-full max-w-full object-contain rounded-none select-none pointer-events-none ${
                isMonochromeBack ? 'contrast-[1.03]' : ''
              }`}
            />
          </div>
        )
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${meta.fallbackClass} p-2`}
        >
          <div className={`flex h-full w-full items-center justify-center rounded-md border ${isMonochromeBack ? 'border-[#E6DEC8]/60' : 'border-[#C89B54]/60'}`}>
            <span className={`font-display text-lg ${isMonochromeBack ? 'text-[#E6DEC8]' : 'text-[#C89B54]'}`}>✦</span>
          </div>
        </div>
      )}

      {/* Layer 4: Centered RR impression on standard-format backs (Tarot 78 backs mount their monogram inside the art plate frame above) */}
      {!isTarot78Back && showCenterMonogram && renderCenterMonogram('z-[15]')}

      {/* Layer 5: Paper stock tooth and continuous specular sheen uniformly across margins and plate */}
      {!plateSpec.isDarkStock && <PaperStockTint className="z-20" />}

      {/* Subtle linen-stock / brushed urushi specular bevel sheen & clean outer cardstock edge catchlight */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 ${
          isEdoBack
            ? 'bg-[linear-gradient(135deg,rgba(232,199,127,0.055)_0%,transparent_44%,rgba(0,0,0,0.22)_100%)]'
            : isEncoreBack
              ? 'bg-[linear-gradient(135deg,rgba(248,226,176,0.045)_0%,transparent_42%,rgba(6,4,14,0.18)_100%)]'
              : isNorthCountryBack
                ? 'bg-[linear-gradient(135deg,rgba(184,205,224,0.06)_0%,transparent_44%,rgba(6,12,24,0.22)_100%)]'
                : 'bg-[linear-gradient(135deg,rgba(255,250,235,0.10)_0%,transparent_44%,rgba(22,16,10,0.12)_100%)]'
        }`}
      />
      <div
        className={`pointer-events-none absolute inset-0 z-20 rounded-[11px] ring-1 ring-inset ${
          isEdoBack
            ? 'ring-[#B89452]/18'
            : isEncoreBack
              ? 'ring-[#E2C282]/16'
              : isUrnesBack
                ? 'ring-[#B7B0A4]/16'
                : isNorthCountryBack
                  ? 'ring-[#B8CDE0]/18'
                  : 'ring-[#FFFFFF]/28'
        }`}
      />
    </div>
  );
};

function getSuitInkColor(card: PlayingCard): string {
  switch (card.colorTone) {
    case 'red':
      return 'text-[#9F1E24]';
    case 'crimson':
      return 'text-[#8E1B20]';
    case 'gold':
      return 'text-[#8A5F14]';
    case 'emerald':
      return 'text-[#145037]';
    case 'indigo':
      return 'text-[#1B335E]';
    default:
      return 'text-[#1B1D21]';
  }
}

function getSuitHex(card: PlayingCard): { ink: string; accent: string; wash: string; border: string } {
  if (card.deckType === 'adirondack') {
    const isRed = card.suit === 'Hearts' || card.suit === 'Diamonds';
    return isRed
      ? {
          ink: '#9E2A22',
          accent: '#B68B3C',
          wash: 'rgba(158,42,34,0.08)',
          border: 'rgba(26,23,20,0.48)',
        }
      : {
          ink: '#1A1714',
          accent: '#3A342E',
          wash: 'rgba(26,23,20,0.07)',
          border: 'rgba(26,23,20,0.58)',
        };
  }
  if (card.deckType === 'thousand-islands') {
    const isRed = card.suit === 'Hearts' || card.suit === 'Diamonds';
    return isRed
      ? {
          ink: '#9E3C2A',
          accent: '#B88D48',
          wash: 'rgba(169,68,50,0.09)',
          border: 'rgba(158,60,42,0.46)',
        }
      : {
          ink: '#1D3347',
          accent: '#3D6B62',
          wash: 'rgba(29,51,71,0.09)',
          border: 'rgba(29,51,71,0.50)',
        };
  }
  if (card.deckType === 'tarija') {
    const isRed = card.suit === 'Hearts' || card.suit === 'Diamonds';
    return isRed
      ? {
          ink: card.suit === 'Diamonds' ? '#B84A2E' : '#A62639',
          accent: '#D49424',
          wash: 'rgba(166,38,57,0.09)',
          border: 'rgba(166,38,57,0.48)',
        }
      : {
          ink: card.suit === 'Clubs' ? '#244B37' : '#1D2F53',
          accent: '#D49424',
          wash: 'rgba(29,47,83,0.09)',
          border: 'rgba(29,47,83,0.52)',
        };
  }
  if (card.deckType === 'la-tigra') {
    const isRed = card.suit === 'Hearts' || card.suit === 'Diamonds';
    return isRed
      ? {
          ink: card.suit === 'Diamonds' ? '#C03E1F' : '#C42C22',
          accent: '#C49234',
          wash: 'rgba(196,44,34,0.09)',
          border: 'rgba(196,44,34,0.48)',
        }
      : {
          ink: card.suit === 'Clubs' ? '#166143' : '#2A1812',
          accent: '#C49234',
          wash: 'rgba(22,97,67,0.09)',
          border: 'rgba(42,24,18,0.54)',
        };
  }
  if (card.suit === 'Hearts') return { ink: '#9B1D23', accent: '#C48A3B', wash: 'rgba(165,30,36,0.09)', border: 'rgba(155,30,36,0.44)' };
  if (card.suit === 'Diamonds') return { ink: '#A3231F', accent: '#C49238', wash: 'rgba(186,112,34,0.11)', border: 'rgba(168,108,34,0.48)' };
  if (card.suit === 'Clubs') return { ink: '#182C24', accent: '#B58B3C', wash: 'rgba(24,72,52,0.09)', border: 'rgba(28,68,52,0.46)' };
  if (card.suit === 'Spades') return { ink: '#181D24', accent: '#B58B3C', wash: 'rgba(28,38,60,0.09)', border: 'rgba(34,42,58,0.48)' };
  if (card.suit === 'Oros') return { ink: '#7F5612', accent: '#C89B40', wash: 'rgba(196,148,52,0.14)', border: 'rgba(156,112,32,0.52)' };
  if (card.suit === 'Copas') return { ink: '#851A20', accent: '#C89B40', wash: 'rgba(158,34,40,0.11)', border: 'rgba(142,32,38,0.48)' };
  if (card.suit === 'Espadas') return { ink: '#1B3662', accent: '#C89B40', wash: 'rgba(34,62,112,0.11)', border: 'rgba(36,68,118,0.48)' };
  return { ink: '#154730', accent: '#C89B40', wash: 'rgba(26,96,62,0.11)', border: 'rgba(24,86,56,0.48)' };
}

/** Unified warm rag-paper press texture overlay shared by every single card face */
const PaperStockTint: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 opacity-60 ${className}`}
    style={{
      backgroundImage:
        'radial-gradient(ellipse at 50% 42%, rgba(255,252,244,0.45) 0%, rgba(232,218,190,0.22) 72%, rgba(190,168,128,0.28) 100%), repeating-linear-gradient(0deg, rgba(96,74,40,0.025) 0px, rgba(96,74,40,0.025) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, rgba(96,74,40,0.02) 0px, rgba(96,74,40,0.02) 1px, transparent 1px, transparent 4px)',
    }}
  />
);

/**
 * Shared Tarot 78 cardstock shell (Layer 1 + Layer 4 face wax seal).
 * Allocates a tight top margin (2.8%), intrinsic artwork core (86.3%),
 * and taller bottom thumb-rest grip band (10.9%, +8.1% extra vertical band).
 */
const Tarot78CardShell: React.FC<{
  deckType: DeckType;
  rotated?: boolean;
  children: React.ReactNode;
}> = ({ deckType, rotated = false, children }) => {
  const token = getTarotSealTokens(deckType);
  return (
    <div
      data-tarot-shell={deckType}
      style={{ backgroundColor: token.cardstockBg }}
      className={`relative flex h-full w-full flex-col ${rotated ? 'rotate-180' : ''}`}
    >
      <PaperStockTint />
      <div
        aria-hidden="true"
        className="w-full shrink-0"
        style={{ height: `${TAROT_78_CARD_FORMAT.topBandPct}%` }}
      />
      <div
        className="relative z-10 flex w-full shrink-0 items-center justify-center"
        style={{ height: `${TAROT_78_CARD_FORMAT.coreHeightPct}%` }}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className="relative z-10 flex w-full shrink-0 items-center justify-center"
        style={{ height: `${TAROT_78_CARD_FORMAT.bottomBandPct}%` }}
      >
        <TarotWaxSeal
          deckType={deckType}
          className="h-[68%] aspect-square max-h-[26px]"
        />
      </div>
    </div>
  );
};

/** Engraved antique corner brackets kept tightly outside rank numerals for zero overlap */
const OrnateCornerFlourishes: React.FC<{ stroke?: string; opacity?: number }> = ({
  stroke = '#9F7832',
  opacity = 0.56,
}) => (
  <svg
    viewBox="0 0 120 180"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  >
    <g fill="none" stroke={stroke} strokeWidth="0.85" opacity={opacity} strokeLinecap="round">
      <path d="M2.5 9 V3.5 Q2.5 2.5 3.5 2.5 H9" />
      <path d="M117.5 9 V3.5 Q117.5 2.5 116.5 2.5 H111" />
      <path d="M2.5 171 V176.5 Q2.5 177.5 3.5 177.5 H9" />
      <path d="M117.5 171 V176.5 Q117.5 177.5 116.5 177.5 H111" />
    </g>
  </svg>
);


/** Bespoke Victorian parlor suit glyphs exclusively for the Euchre 24 edition.
 *  Uses an engraved 4-color copperplate palette (Carmine Hearts, Terracotta Diamonds,
 *  Verdigris Clubs, Plum Medallion Spades) with burin hatching and restrained antique-gilt accents. */
export const EuchreSuitGlyph: React.FC<{
  suit: string;
  className?: string;
  onDarkFelt?: boolean;
}> = ({ suit, className = 'h-5 w-5', onDarkFelt = false }) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Hearts') {
    const gradId = `eh-g-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor={onDarkFelt ? '#E44967' : '#BA2844'} />
            <stop offset="56%" stopColor={onDarkFelt ? '#B9203E' : '#85142A'} />
            <stop offset="100%" stopColor={onDarkFelt ? '#751024' : '#4E0917'} />
          </radialGradient>
        </defs>
        <path
          d="M20 35.5 C20 35.5 6.5 26.2 6.5 15.6 C6.5 10.6 10.2 7.2 14.8 7.2 C17.5 7.2 19.3 8.8 20 10.8 C20.7 8.8 22.5 7.2 25.2 7.2 C29.8 7.2 33.5 10.6 33.5 15.6 C33.5 26.2 20 35.5 20 35.5 Z"
          fill={`url(#${gradId})`}
          stroke={onDarkFelt ? '#F2D08C' : '#3B0712'}
          strokeWidth={onDarkFelt ? '1.55' : '1.45'}
          strokeLinejoin="round"
        />
        {/* Direct copperplate burin shadow hatching along lower-right lobe */}
        <path
          d="M29.4 11.4 L31.9 14.2 M27.8 14.8 L32.2 19.4 M25.6 18.8 L30.6 23.6 M23.2 22.6 L28 27.3 M20.8 26.6 L25 30.5"
          fill="none"
          stroke="#2E050E"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity={onDarkFelt ? '0.45' : '0.52'}
        />
        <path
          d="M20 32.1 C20 32.1 9 24.4 9 15.9 C9 12 11.5 9.6 14.8 9.6 C17.2 9.6 18.7 11 20 13.3 C21.3 11 22.8 9.6 25.2 9.6 C28.5 9.6 31 12 31 15.9 C31 24.4 20 32.1 20 32.1 Z"
          fill="none"
          stroke="#E5C07B"
          strokeWidth="0.68"
          opacity={onDarkFelt ? '0.5' : '0.52'}
        />
        <path
          d="M12.3 11.9 C10.6 12.8 10 14.9 10.5 17.2"
          fill="none"
          stroke="#FADFE4"
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.62"
        />
        <circle cx="20" cy="20.4" r="1.55" fill="#D8B162" stroke="#3B0712" strokeWidth="0.55" />
        <circle cx="19.5" cy="19.9" r="0.5" fill="#FFF3D2" opacity="0.82" />
      </svg>
    );
  }

  if (suit === 'Diamonds') {
    const gradL = `ed-l-${uid}`;
    const gradR = `ed-r-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={gradL} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={onDarkFelt ? '#EB8542' : '#CE6126'} />
            <stop offset="100%" stopColor={onDarkFelt ? '#B54F17' : '#963A10'} />
          </linearGradient>
          <linearGradient id={gradR} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={onDarkFelt ? '#9A3D0E' : '#7D2D0A'} />
            <stop offset="100%" stopColor={onDarkFelt ? '#662406' : '#4E1904'} />
          </linearGradient>
        </defs>
        <path
          d="M20 4.2 Q25 14.8 35.8 20 Q25 25.2 20 35.8 Q15 25.2 4.2 20 Q15 14.8 20 4.2 Z"
          fill={`url(#${gradL})`}
          stroke={onDarkFelt ? '#F2D08C' : '#451805'}
          strokeWidth={onDarkFelt ? '1.55' : '1.45'}
          strokeLinejoin="round"
        />
        {/* Faceted right-lower bevel plane */}
        <path
          d="M20 4.2 Q25 14.8 35.8 20 Q25 25.2 20 35.8 Z"
          fill={`url(#${gradR})`}
          opacity={onDarkFelt ? '0.5' : '0.58'}
        />
        {/* Direct burin facet lines on lower-right bevel */}
        <path
          d="M22.2 21.6 L29.4 21.6 M21.4 24.4 L26.5 24.4 M20.8 27.4 L24.2 27.4 M20.4 30.4 L22.4 30.4"
          stroke="#3A1204"
          strokeWidth="0.68"
          strokeLinecap="round"
          opacity={onDarkFelt ? '0.42' : '0.5'}
        />
        <path
          d="M20 9.8 Q23.8 16.4 30.2 20 Q23.8 23.6 20 30.2 Q16.2 23.6 9.8 20 Q16.2 16.4 20 9.8 Z"
          fill="none"
          stroke="#E5C07B"
          strokeWidth="0.72"
          opacity={onDarkFelt ? '0.58' : '0.62'}
        />
        <path d="M20 12.2 L20 27.8 M12.2 20 L27.8 20" stroke="#F6DFAC" strokeWidth="0.55" opacity="0.42" />
        <circle cx="20" cy="20" r="1.7" fill="#D8B162" stroke="#451805" strokeWidth="0.6" />
        <circle cx="19.5" cy="19.5" r="0.55" fill="#FFF3D2" opacity="0.82" />
      </svg>
    );
  }

  if (suit === 'Clubs') {
    const gradId = `ec-g-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor={onDarkFelt ? '#4CB59A' : '#2E7B68'} />
            <stop offset="56%" stopColor={onDarkFelt ? '#247B65' : '#184F41'} />
            <stop offset="100%" stopColor={onDarkFelt ? '#12493B' : '#0B2B23'} />
          </radialGradient>
        </defs>
        <path
          d="M20 6 C15.8 6 12.6 9.1 12.6 13.1 C12.6 14.3 12.9 15.4 13.5 16.4 C12.5 15.9 11.4 15.6 10.2 15.6 C6.5 15.6 3.5 18.6 3.5 22.3 C3.5 26 6.5 29 10.2 29 C13.1 29 15.5 27.2 16.5 24.7 L17.3 24.7 C16.6 29.2 14.8 32.8 11.8 35.2 L28.2 35.2 C25.2 32.8 23.4 29.2 22.7 24.7 L23.5 24.7 C24.5 27.2 26.9 29 29.8 29 C33.5 29 36.5 26 36.5 22.3 C36.5 18.6 33.5 15.6 29.8 15.6 C28.6 15.6 27.5 15.9 26.5 16.4 C27.1 15.4 27.4 14.3 27.4 13.1 C27.4 9.1 24.2 6 20 6 Z"
          fill={`url(#${gradId})`}
          stroke={onDarkFelt ? '#F2D08C' : '#0A241D'}
          strokeWidth={onDarkFelt ? '1.55' : '1.4'}
          strokeLinejoin="round"
        />
        {/* Direct copperplate burin hatching across right lobes & stem */}
        <path
          d="M22.5 8.8 L25.4 11.5 M22 11.6 L25.2 14.5 M29.2 18.8 L33 22.1 M27 21.4 L31.8 25.3 M24.4 24 L28 27.1 M20.5 28.2 L23.8 31.6 M18.4 31.4 L22.6 34.3"
          stroke="#061914"
          strokeWidth="0.68"
          strokeLinecap="round"
          opacity={onDarkFelt ? '0.44' : '0.52'}
        />
        <path
          d="M16.2 10.2 C15 11.1 14.6 12.7 15 14.3"
          fill="none"
          stroke="#BEE3D8"
          strokeWidth="0.95"
          strokeLinecap="round"
          opacity="0.54"
        />
        <path
          d="M8.6 19 C7 19.9 6.5 21.6 7 23.2"
          fill="none"
          stroke="#BEE3D8"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.48"
        />
        <circle cx="20" cy="20.4" r="2.05" fill="#D8B162" stroke="#0C2A22" strokeWidth="0.65" />
        <circle cx="19.5" cy="19.8" r="0.6" fill="#FFF3D2" opacity="0.85" />
      </svg>
    );
  }

  const gradL = `es-l-${uid}`;
  const gradR = `es-r-${uid}`;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradL} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor={onDarkFelt ? '#AE72D8' : '#6D3892'} />
          <stop offset="56%" stopColor={onDarkFelt ? '#783CA3' : '#431C60'} />
          <stop offset="100%" stopColor={onDarkFelt ? '#481E66' : '#240B36'} />
        </linearGradient>
        <linearGradient id={gradR} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#260C38" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#160622" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <path
        d="M20 4.5 C20 4.5 33.2 15.8 33.2 23.2 C33.2 27.6 29.8 30.2 26.1 30.2 C23.8 30.2 22.1 29 21.1 27.4 C21.8 31.1 23.5 33.7 26.4 35.8 L13.6 35.8 C16.5 33.7 18.2 31.1 18.9 27.4 C17.9 29 16.2 30.2 13.9 30.2 C10.2 30.2 6.8 27.6 6.8 23.2 C6.8 15.8 20 4.5 20 4.5 Z"
        fill={`url(#${gradL})`}
        stroke={onDarkFelt ? '#F2D08C' : '#1E092B'}
        strokeWidth={onDarkFelt ? '1.55' : '1.4'}
        strokeLinejoin="round"
      />
      <path
        d="M20 5 C20 5 33 15.8 33 23.2 C33 27.4 29.6 30 26 30 C23.8 30 22.1 28.8 21.1 27.2 L20 27.2 Z"
        fill={`url(#${gradR})`}
      />
      {/* Direct copperplate burin lines across right lobe & foot */}
      <path
        d="M21.8 11.4 L25 14.2 M21.8 15 L28 20 M21.8 18.6 L30.8 25.2 M22.2 22.4 L28.2 27.8 M19 30.4 L23.5 34"
        stroke="#160521"
        strokeWidth="0.68"
        strokeLinecap="round"
        opacity={onDarkFelt ? '0.45' : '0.54'}
      />
      <path
        d="M18.2 9.4 C15.2 12.6 10.2 18 9.7 22.4"
        fill="none"
        stroke="#DFCBEF"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.54"
      />
      <path
        d="M20 10.8 L20 26.2"
        stroke="#E0C384"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.72"
      />
      <circle cx="20" cy="20.6" r="1.9" fill="#D8B162" stroke="#1E092B" strokeWidth="0.6" />
      <circle cx="19.5" cy="20.1" r="0.58" fill="#FFF3D2" opacity="0.85" />
    </svg>
  );
};

/**
 * Linocut & woodblock suit glyphs for Adirondack · Euchre 24:
 * - Spades & Clubs: deep charcoal-black ink (#1A1714) with crisp birch/granite gouge highlights
/**
 * High-contrast sculpted woodblock/enamel suit glyphs exclusively for Barkeater (Adirondack · Euchre 24).
 * - Spades & Clubs: deep solid charcoal-black (#161310) with zero internal crosshatching clutter
 * - Hearts & Diamonds: deep Adirondack oxblood crimson (#8E2019) with crisp charcoal contour & zero hatching clutter
 * Designed for unmistakable instant legibility at ~80px table scale and heirloom tactile polish up close.
 */
export const AdirondackSuitGlyph: React.FC<{
  suit: string;
  className?: string;
  compact?: boolean;
}> = ({ suit, className = 'h-5 w-5', compact = false }) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Hearts') {
    const gradId = `adk-h-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="18%" y1="8%" x2="84%" y2="94%">
            <stop offset="0%" stopColor="#A62A21" />
            <stop offset="52%" stopColor="#8E2019" />
            <stop offset="100%" stopColor="#6D1610" />
          </linearGradient>
        </defs>
        <path
          d="M20 35.4 C20 35.4 5.8 26 5.8 15.4 C5.8 10.3 9.7 6.8 14.5 6.8 C17.3 6.8 19.3 8.4 20 10.6 C20.7 8.4 22.7 6.8 25.5 6.8 C30.3 6.8 34.2 10.3 34.2 15.4 C34.2 26 20 35.4 20 35.4 Z"
          fill={compact ? '#8E2019' : `url(#${gradId})`}
          stroke="#1A1714"
          strokeWidth={compact ? '1.35' : '1.45'}
          strokeLinejoin="round"
        />
        {!compact && (
          <path
            d="M11.6 10.6 C9.6 11.9 9 14.2 9.4 16.6"
            fill="none"
            stroke="#F5EFE0"
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.34"
          />
        )}
      </svg>
    );
  }
  if (suit === 'Diamonds') {
    const gradId = `adk-d-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="16%" y1="6%" x2="86%" y2="94%">
            <stop offset="0%" stopColor="#A62A21" />
            <stop offset="52%" stopColor="#8E2019" />
            <stop offset="100%" stopColor="#6B1510" />
          </linearGradient>
        </defs>
        <path
          d="M20 3.4 C23.7 11.4 28.7 16.4 35.4 20 C28.7 23.6 23.7 28.6 20 36.6 C16.3 28.6 11.3 23.6 4.6 20 C11.3 16.4 16.3 11.4 20 3.4 Z"
          fill={compact ? '#8E2019' : `url(#${gradId})`}
          stroke="#1A1714"
          strokeWidth={compact ? '1.35' : '1.45'}
          strokeLinejoin="round"
        />
        {!compact && (
          <path
            d="M18.6 8.4 C16.1 13.3 12.9 16.6 8.8 19.2"
            fill="none"
            stroke="#F5EFE0"
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.32"
          />
        )}
      </svg>
    );
  }
  if (suit === 'Clubs') {
    const gradId = `adk-c-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="18%" y1="6%" x2="86%" y2="94%">
            <stop offset="0%" stopColor="#2A2622" />
            <stop offset="52%" stopColor="#161310" />
            <stop offset="100%" stopColor="#0E0C0A" />
          </linearGradient>
        </defs>
        <path
          d="M20 5.2 C15.3 5.2 12.1 8.8 13.1 13.4 C13.3 14.5 13.8 15.5 14.5 16.3 C10.2 14.9 5.3 17.8 5.3 22.5 C5.3 27.1 9.4 29.9 13.6 28.7 C15.7 28.1 17.4 26.7 18.2 24.9 C18.1 29.6 16.3 33.3 13 35.4 H27 C23.7 33.3 21.9 29.6 21.8 24.9 C22.6 26.7 24.3 28.1 26.4 28.7 C30.6 29.9 34.7 27.1 34.7 22.5 C34.7 17.8 29.8 14.9 25.5 16.3 C26.2 15.5 26.7 14.5 26.9 13.4 C27.9 8.8 24.7 5.2 20 5.2 Z"
          fill={compact ? '#161310' : `url(#${gradId})`}
          stroke="#0E0C0A"
          strokeWidth={compact ? '0.85' : '0.95'}
          strokeLinejoin="round"
        />
        {!compact && (
          <path
            d="M16.8 10.2 C17 8.4 18.3 7.5 19.9 7.5 M9.1 21.4 C9.3 19.6 10.6 18.6 12.2 18.6"
            fill="none"
            stroke="#F5EFE0"
            strokeWidth="1.05"
            strokeLinecap="round"
            opacity="0.26"
          />
        )}
      </svg>
    );
  }
  // Spades — sculpted charcoal-black woodblock silhouette with zero noisy internal slashes
  const gradId = `adk-s-${uid}`;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="16%" y1="6%" x2="86%" y2="94%">
          <stop offset="0%" stopColor="#2A2622" />
          <stop offset="52%" stopColor="#161310" />
          <stop offset="100%" stopColor="#0E0C0A" />
        </linearGradient>
      </defs>
      <path
        d="M20 3.8 C20 3.8 34 15.5 34 23.2 C34 27.9 30.3 30.8 26.3 30.8 C23.9 30.8 22.1 29.5 21.1 27.7 C21.8 31.5 23.6 34.2 26.7 36.4 H13.3 C16.4 34.2 18.2 31.5 18.9 27.7 C17.9 29.5 16.1 30.8 13.7 30.8 C9.7 30.8 6 27.9 6 23.2 C6 15.5 20 3.8 20 3.8 Z"
        fill={compact ? '#161310' : `url(#${gradId})`}
        stroke="#0E0C0A"
        strokeWidth={compact ? '0.85' : '0.95'}
        strokeLinejoin="round"
      />
      {!compact && (
        <path
          d="M17.8 9.8 C14.6 13.4 10.2 18.1 9.6 22.2"
          fill="none"
          stroke="#F5EFE0"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.26"
        />
      )}
    </svg>
  );
};

/**
 * Clean charcoal-linocut framing for Barkeater (Adirondack · Euchre 24) 9 & 10 pip cards.
 * Keeps the central pip field completely open and instantly countable while tucking subtle
 * white-birch bark lenticels and carved pine sprig accents into the non-indexed corners.
 */
const AdirondackPipFrame: React.FC<{ suit: string }> = ({ suit }) => {
  const isRed = suit === 'Hearts' || suit === 'Diamonds';
  const accentStroke = isRed ? '#8E2019' : '#1A1714';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#F3ECD6]">
      {/* Matching 2.5px inset charcoal hairline locked to ADK Aces, Kings, Queens & Jacks */}
      <div
        className="absolute inset-[2.5px] rounded-[3px] border"
        style={{ borderColor: 'rgba(26,23,20,0.40)' }}
      />

      {/* Whisper-quiet 180° symmetrical birch-bark & pine corner sprigs strictly in open top-right / bottom-left corners */}
      <svg
        viewBox="0 0 120 180"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        {/* Top-Right delicate carved birch curl & pine needle sprig (clear of center pip field) */}
        <g fill="none" stroke="#1A1714" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M96 4.4 C103.5 4.6 111.5 5.2 115.4 10.8 C115.6 15.2 115.6 20 115.4 24.5"
            strokeWidth="0.7"
            opacity="0.34"
          />
          <path
            d="M114.6 6.2 L106.5 11.4 M114.6 6.2 L109.8 14.8 M114.6 6.2 L103.2 8.2 M114.6 6.2 L112.4 17.6"
            strokeWidth="0.65"
            opacity="0.40"
          />
          <path
            d="M101 5.6 H105.5 M107.8 7.1 H111.2 M113.2 13.8 V17.2"
            stroke={accentStroke}
            strokeWidth="0.6"
            opacity="0.44"
          />
        </g>

        {/* Bottom-Left exact 180° mirrored birch curl & pine needle sprig */}
        <g fill="none" stroke="#1A1714" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M24 175.6 C16.5 175.4 8.5 174.8 4.6 169.2 C4.4 164.8 4.4 160 4.6 155.5"
            strokeWidth="0.7"
            opacity="0.34"
          />
          <path
            d="M5.4 173.8 L13.5 168.6 M5.4 173.8 L10.2 165.2 M5.4 173.8 L16.8 171.8 M5.4 173.8 L7.6 162.4"
            strokeWidth="0.65"
            opacity="0.40"
          />
          <path
            d="M19 174.4 H14.5 M12.2 172.9 H8.8 M6.8 166.2 V162.8"
            stroke={accentStroke}
            strokeWidth="0.6"
            opacity="0.44"
          />
        </g>

        {/* Subtle perimeter birch-bark lenticel ticks along outer vertical & horizontal midpoints */}
        <g stroke="#1A1714" strokeWidth="0.55" opacity="0.24" strokeLinecap="round">
          <path d="M52 2.4 H68 M56 4.1 H64" />
          <path d="M52 177.6 H68 M56 175.9 H64" />
          <path d="M2.2 84 V96 M4 87.5 V92.5" />
          <path d="M117.8 84 V96 M116 87.5 V92.5" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Per-deck live vector Carved Corner-Index Cartouche overlay exclusively for Barkeater (Adirondack · Euchre 24).
 * Never baked into raster art—renders crisp charcoal/oxblood numerals & sculpted suit pips seated inside
 * a solid opaque warm-ivory carved linocut collar that cleanly notches into the inner double-ruled frame.
 */
const AdirondackCornerIndexCartouche: React.FC<{
  card: PlayingCard;
  activeInk: string;
  jumboIndex?: boolean;
  mirrored?: boolean;
}> = ({ card, activeInk, jumboIndex = false, mirrored = false }) => {
  const isTwoDigit = card.shortRank.length >= 2;

  return (
    <div
      className={`rr-adk-corner pointer-events-none absolute z-20 flex flex-col items-center rounded-br-[10px] @[200px]:rounded-br-[13px] border-r border-b bg-[#F3ECD6] leading-none shadow-[2.5px_2.5px_0_0_#F3ECD6] ${
        mirrored
          ? 'bottom-[5px] right-[5px] @[200px]:bottom-[7px] @[200px]:right-[7px] rotate-180'
          : 'top-[5px] left-[5px] @[200px]:top-[7px] @[200px]:left-[7px]'
      } ${
        jumboIndex
          ? isTwoDigit
            ? 'px-[3.5px] pt-[2px] pb-[4px] gap-[1px]'
            : 'px-[5px] pt-[2px] pb-[4px] gap-[1px]'
          : isTwoDigit
          ? 'px-[3px] pt-[1.5px] pb-[4px] @[200px]:px-[4.5px] @[200px]:pt-[2px] @[200px]:pb-[5px] gap-[1px] @[200px]:gap-[2px]'
          : 'px-[4px] pt-[1.5px] pb-[4px] @[200px]:px-[6px] @[200px]:pt-[2px] @[200px]:pb-[5px] gap-[1px] @[200px]:gap-[2px]'
      } ${activeInk}`}
      style={{ borderColor: 'rgba(26,23,20,0.58)' }}
    >
      {/* Subtle carved woodblock inner-notch double-rule echo along the cartouche corner */}
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="rr-adk-corner-flourish pointer-events-none absolute right-[2px] bottom-[2px] h-[10px] w-[10px] @[200px]:h-[12px] @[200px]:w-[12px]"
      >
        <path
          d="M23 4 V13 C23 18.5 18.5 23 13 23 H4"
          fill="none"
          stroke="#1A1714"
          strokeWidth="1.2"
          opacity="0.34"
          strokeLinecap="round"
        />
      </svg>

      <span
        data-two-digit={isTwoDigit ? 'true' : undefined}
        className={`rr-adk-corner-rank font-display font-bold tabular-nums leading-none ${
          isTwoDigit ? 'tracking-[-0.10em]' : 'tracking-tight'
        } ${
          jumboIndex
            ? isTwoDigit
              ? 'text-[23px]'
              : 'text-[27px]'
            : isTwoDigit
            ? 'text-[19px] sm:text-[21px] @[200px]:text-[28px] @[280px]:text-[32px]'
            : 'text-[22px] sm:text-[24px] @[200px]:text-[32px] @[280px]:text-[36px]'
        }`}
      >
        {card.shortRank}
      </span>
      <AdirondackSuitGlyph
        suit={card.suit}
        compact
        className={`rr-adk-corner-suit ${
          jumboIndex
            ? 'h-[19px] w-[19px] shrink-0'
            : 'h-[15px] w-[15px] sm:h-[17px] sm:w-[17px] @[200px]:h-[21px] @[200px]:w-[21px] @[280px]:h-[24px] @[280px]:w-[24px] shrink-0'
        }`}
      />
    </div>
  );
};

/**
 * Per-deck live vector Radial Nautical Cutout Corner-Index overlay exclusively for River Rat (Thousand Islands · Standard 52).
 * Draws a concave quarter-circle cutout (brass porthole / nautical chart compass arc with degree ticks & rivets)
 * over solid opaque warm-ivory cardstock (#F4EDE0) so locked Aces, Kings & new Queens remain untouched underneath.
 * Sized ~135–145% of standard indices — noticeably bolder yet sleeker than Barkeater's carved-notch Jumbo edition.
 */
/** Shared authoritative frame & corner-index geometry tokens across all 54 River Rat cards (Aces, 2–10, Courts, Jokers). */
const TI_OUTER_FRAME_CLASS =
  'relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#1D3347]/56 bg-[#F4EDE0]';
const TI_INNER_SLATE_FRAME_CLASS =
  'relative mx-[6px] my-[6px] @[200px]:mx-[9px] @[200px]:my-[9px] flex-1 min-h-0 overflow-hidden rounded-[5px] border';
const TI_INNER_SLATE_COLOR = 'rgba(29,51,71,0.54)';
const TI_INNER_BRASS_COLOR = 'rgba(184,141,72,0.44)';
const TI_CORNER_ARC_POS_TL = 'top-[4px] left-[4px] @[200px]:top-[7px] @[200px]:left-[7px]';
const TI_CORNER_ARC_POS_BR = 'bottom-[4px] right-[4px] @[200px]:bottom-[7px] @[200px]:right-[7px]';
const TI_CORNER_ARC_BOX_CLASS =
  'h-[34px] w-[34px] @[140px]:h-[52px] @[140px]:w-[52px] @[200px]:h-[64px] @[200px]:w-[64px] @[280px]:h-[78px] @[280px]:w-[78px]';

/** Pure quarter-circle nautical compass-tick arc shared identically across all 54 River Rat cards. */
const ThousandIslandsCompassArcBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 100 100"
    preserveAspectRatio="xMidYMid meet"
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
  >
    {/* Solid ivory cutout extending slightly past top/left frame rules to cleanly mask the inner border */}
    <path
      d="M -6,-6 L 100,-6 L 100,2 A 98,98 0 0,1 2,100 L -6,100 Z"
      fill="#F4EDE0"
    />
    {/* Outer slate-indigo chart border arc */}
    <path
      d="M 99,0 A 99,99 0 0,1 0,99"
      fill="none"
      stroke="#1D3347"
      strokeWidth="2.1"
      opacity="0.62"
      strokeLinecap="round"
    />
    {/* Inner antique-brass porthole/compass ring arc */}
    <path
      d="M 88,0 A 88,88 0 0,1 0,88"
      fill="none"
      stroke="#B88D48"
      strokeWidth="1.8"
      opacity="0.86"
      strokeLinecap="round"
    />
    {/* Subtle nautical compass degree ticks nestled between the brass and slate arcs */}
    {[15, 30, 45, 60, 75].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const r1 = deg === 45 ? 84.5 : 88.5;
      const r2 = deg === 45 ? 97.5 : 95.5;
      return (
        <line
          key={deg}
          x1={(Math.cos(rad) * r1).toFixed(2)}
          y1={(Math.sin(rad) * r1).toFixed(2)}
          x2={(Math.cos(rad) * r2).toFixed(2)}
          y2={(Math.sin(rad) * r2).toFixed(2)}
          stroke={deg === 45 ? '#1D3347' : '#B88D48'}
          strokeWidth={deg === 45 ? '1.8' : '1.4'}
          opacity={deg === 45 ? '0.68' : '0.78'}
          strokeLinecap="round"
        />
      );
    })}
    {/* Tiny antique-brass pin rivets anchoring each end of the arc against the frame */}
    <circle cx="93.5" cy="1.5" r="2.2" fill="#B88D48" opacity="0.88" />
    <circle cx="1.5" cy="93.5" r="2.2" fill="#B88D48" opacity="0.88" />
  </svg>
);

/** Single shared inner brass hairline rectangle + mathematically mirrored 180° corner brackets for all 54 River Rat cards. */
const ThousandIslandsInnerFrameChrome: React.FC = () => (
  <>
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-[2.5px] z-10 rounded-[3px] border"
      style={{ borderColor: TI_INNER_BRASS_COLOR }}
    />
    <svg
      viewBox="0 0 18 18"
      aria-hidden="true"
      className="pointer-events-none absolute right-[2px] top-[2px] z-10 h-[12px] w-[12px] @[200px]:h-[15px] @[200px]:w-[15px]"
    >
      <path d="M 3,2 H 15 V 14" fill="none" stroke="#B88D48" strokeWidth="1.25" opacity="0.7" />
      <circle cx="15" cy="2" r="1.4" fill="#B88D48" opacity="0.82" />
    </svg>
    <svg
      viewBox="0 0 18 18"
      aria-hidden="true"
      className="pointer-events-none absolute bottom-[2px] left-[2px] z-10 h-[12px] w-[12px] @[200px]:h-[15px] @[200px]:w-[15px]"
      style={{ transform: 'rotate(180deg)', transformOrigin: 'center' }}
    >
      <path d="M 3,2 H 15 V 14" fill="none" stroke="#B88D48" strokeWidth="1.25" opacity="0.7" />
      <circle cx="15" cy="2" r="1.4" fill="#B88D48" opacity="0.82" />
    </svg>
  </>
);

const ThousandIslandsRadialCornerIndex: React.FC<{
  card: PlayingCard;
  activeInk: string;
  jumboIndex?: boolean;
  mirrored?: boolean;
}> = ({ card, activeInk, jumboIndex = false, mirrored = false }) => {
  const isTwoDigit = card.shortRank.length >= 2;

  return (
    <div
      className={`rr-ti-corner pointer-events-none absolute z-20 select-none ${
        mirrored ? TI_CORNER_ARC_POS_BR : TI_CORNER_ARC_POS_TL
      } ${jumboIndex ? 'h-[52px] w-[52px]' : TI_CORNER_ARC_BOX_CLASS} ${activeInk}`}
      style={{
        transformOrigin: 'center',
        transform: mirrored ? 'rotate(180deg)' : undefined,
      }}
    >
      <ThousandIslandsCompassArcBackdrop />

      {/* Stacked Rank + Suit Pip centered inside the concave quarter-circle quadrant */}
      <div
        className={`rr-ti-corner-stack relative z-10 flex flex-col items-center leading-none ${
          jumboIndex
            ? 'pl-[3.5px] pt-[2.5px] w-[30px] gap-[1px]'
            : 'pl-[2px] pt-[1.5px] w-[20px] gap-[0.5px] @[140px]:pl-[3.5px] @[140px]:pt-[2.5px] @[140px]:w-[30px] @[140px]:gap-[1px] @[200px]:pl-[5px] @[200px]:pt-[3.5px] @[200px]:w-[38px] @[200px]:gap-[1.5px] @[280px]:pl-[6.5px] @[280px]:pt-[4.5px] @[280px]:w-[46px] @[280px]:gap-[2px]'
        }`}
      >
        <span
          data-two-digit={isTwoDigit ? 'true' : undefined}
          className={`rr-ti-corner-rank font-display font-bold tabular-nums leading-none flex flex-col items-center ${
            isTwoDigit ? 'tracking-[-0.10em]' : 'tracking-[-0.03em]'
          } ${
            jumboIndex
              ? isTwoDigit
                ? 'text-[19px]'
                : 'text-[22px]'
              : isTwoDigit
              ? 'text-[13px] @[140px]:text-[19px] @[200px]:text-[24px] @[280px]:text-[29px]'
              : 'text-[15.5px] @[140px]:text-[21.5px] @[200px]:text-[26.5px] @[280px]:text-[32px]'
          }`}
        >
          {card.shortRank}
          {(card.shortRank === '6' || card.shortRank === '9') && (
            <span
              aria-hidden="true"
              className="mt-[1px] mb-[3px] @[200px]:mb-[4px] block h-[1.25px] @[200px]:h-[1.5px] w-[54%] rounded-full bg-current opacity-80"
            />
          )}
        </span>
        <ThousandIslandsSuitGlyph
          suit={card.suit}
          className={`rr-ti-corner-suit ${
            jumboIndex
              ? 'h-[14px] w-[14px] shrink-0'
              : 'h-[10px] w-[10px] @[140px]:h-[14px] @[140px]:w-[14px] @[200px]:h-[17.5px] @[200px]:w-[17.5px] @[280px]:h-[21px] @[280px]:w-[21px] shrink-0'
          }`}
        />
      </div>
    </div>
  );
};

/** Hand-engraved copperplate French suit glyphs with beveled gradients, vector burin hatching & gilt accents */
export const FrenchSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-5 w-5',
}) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Hearts') {
    const gradId = `h-g-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#CC383D" />
            <stop offset="52%" stopColor="#9A1B21" />
            <stop offset="100%" stopColor="#5A0C10" />
          </radialGradient>
        </defs>
        <path
          d="M20 35 C20 35 6 26 6 15.5 C6 10.5 9.8 7 14.5 7 C17.3 7 19.3 8.5 20 10.6 C20.7 8.5 22.7 7 25.5 7 C30.2 7 34 10.5 34 15.5 C34 26 20 35 20 35 Z"
          fill={`url(#${gradId})`}
          stroke="#460B0E"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Direct copperplate burin shadow hatching along lower-right lobe */}
        <path
          d="M29.8 11.4 L32.2 14.2 M28.2 14.8 L32.6 19.5 M26 18.8 L31 23.8 M23.5 22.8 L28.4 27.6 M21 26.8 L25.2 30.8"
          fill="none"
          stroke="#3E070A"
          strokeWidth="0.72"
          strokeLinecap="round"
          opacity="0.48"
        />
        <path
          d="M20 32.3 C20 32.3 8.4 24.4 8.4 15.7 C8.4 11.7 11.1 9.2 14.5 9.2 C17 9.2 18.6 10.6 20 13.1 C21.4 10.6 23 9.2 25.5 9.2 C28.9 9.2 31.6 11.7 31.6 15.7 C31.6 24.4 20 32.3 20 32.3 Z"
          fill="none"
          stroke="#F0C89B"
          strokeWidth="0.7"
          opacity="0.48"
        />
        <path
          d="M12.2 12 C10.3 12.9 9.7 15.1 10.3 17.5"
          fill="none"
          stroke="#FCE4CC"
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.76"
        />
        <circle cx="13.8" cy="11.8" r="0.95" fill="#FFF0DF" opacity="0.62" />
      </svg>
    );
  }

  if (suit === 'Diamonds') {
    const gradL = `d-l-${uid}`;
    const gradR = `d-r-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={gradL} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D44638" />
            <stop offset="100%" stopColor="#9E1E19" />
          </linearGradient>
          <linearGradient id={gradR} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8F1A15" />
            <stop offset="100%" stopColor="#5C0E0B" />
          </linearGradient>
        </defs>
        <path
          d="M20 4 C23.5 11.5 28.5 16.5 35 20 C28.5 23.5 23.5 28.5 20 36 C16.5 28.5 11.5 23.5 5 20 C11.5 16.5 16.5 11.5 20 4 Z"
          fill={`url(#${gradL})`}
          stroke="#4A120D"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Shaded faceted right-lower half for carved gemstone depth */}
        <path d="M20 4 C23.5 11.5 28.5 16.5 35 20 C28.5 23.5 23.5 28.5 20 36 Z" fill={`url(#${gradR})`} opacity="0.6" />
        {/* Direct burin facet lines on lower-right bevel */}
        <path
          d="M22.2 21.6 L28.2 21.6 M21.4 24.4 L26 24.4 M20.8 27.4 L24 27.4 M20.5 30.4 L22.4 30.4"
          stroke="#3E0806"
          strokeWidth="0.65"
          strokeLinecap="round"
          opacity="0.46"
        />
        <path
          d="M20 9.6 C22 14.1 25.4 17.5 29.4 20 C25.4 22.5 22 25.9 20 30.4 C18 25.9 14.6 22.5 10.6 20 C14.6 17.5 18 14.1 20 9.6 Z"
          fill="none"
          stroke="#F0CE8C"
          strokeWidth="0.95"
          opacity="0.8"
        />
        <path d="M20 12.2 L20 27.8 M13 20 L27 20" stroke="#F8E2B4" strokeWidth="0.55" opacity="0.5" />
        <circle cx="20" cy="20" r="1.7" fill="#F0C978" opacity="0.9" />
      </svg>
    );
  }

  if (suit === 'Clubs') {
    const gradId = `c-g-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="36%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#3B554A" />
            <stop offset="56%" stopColor="#1A2621" />
            <stop offset="100%" stopColor="#0C1310" />
          </radialGradient>
        </defs>
        <path
          d="M20 6 C15.6 6 12.6 9.4 13.4 13.7 C13.6 14.8 14.1 15.8 14.8 16.6 C10.6 15.2 6 18 6 22.5 C6 26.8 9.8 29.5 13.8 28.4 C15.8 27.8 17.4 26.5 18.2 24.7 C18.1 29.4 16.4 33 13.3 35 H26.7 C23.6 33 21.9 29.4 21.8 24.7 C22.6 26.5 24.2 27.8 26.2 28.4 C30.2 29.5 34 26.8 34 22.5 C34 18 29.4 15.2 25.2 16.6 C25.9 15.8 26.4 14.8 26.6 13.7 C27.4 9.4 24.4 6 20 6 Z"
          fill={`url(#${gradId})`}
          stroke="#0A100E"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Direct engraving strokes across lobes & stem */}
        <path
          d="M22.5 8.8 L25.2 11.4 M22 11.6 L25 14.4 M28.8 18.8 L32.2 21.8 M26.8 21.4 L31.2 25.2 M24.2 24 L27.8 27 M20.5 28 L23.5 31.2 M18.2 31 L22 33.8"
          stroke="#070C0A"
          strokeWidth="0.65"
          strokeLinecap="round"
          opacity="0.52"
        />
        <path d="M16.5 10.6 C15.4 11.4 15 13 15.3 14.5" fill="none" stroke="#BDD0C6" strokeWidth="0.95" strokeLinecap="round" opacity="0.56" />
        <path d="M9.8 19.3 C8.4 20.1 8 21.7 8.4 23.1" fill="none" stroke="#BDD0C6" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
        <circle cx="20" cy="19.5" r="2.2" fill="#D8B162" stroke="#18211E" strokeWidth="0.65" />
        <circle cx="19.4" cy="18.9" r="0.68" fill="#FFF3D2" opacity="0.88" />
      </svg>
    );
  }

  const gradL = `s-l-${uid}`;
  const gradR = `s-r-${uid}`;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradL} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#3F4B5C" />
          <stop offset="55%" stopColor="#1A1F26" />
          <stop offset="100%" stopColor="#0C0F14" />
        </linearGradient>
        <linearGradient id={gradR} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#101318" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#07090C" stopOpacity="0.58" />
        </linearGradient>
      </defs>
      <path
        d="M20 4.5 C20 4.5 7 15.5 7 22.8 C7 27.4 10.6 30.2 14.3 30.2 C16.4 30.2 18.1 29 18.8 27.2 C18.7 30.7 16.8 33.4 13.5 35.5 H26.5 C23.2 33.4 21.3 30.7 21.2 27.2 C21.9 29 23.6 30.2 25.7 30.2 C29.4 30.2 33 27.4 33 22.8 C33 15.5 20 4.5 20 4.5 Z"
        fill={`url(#${gradL})`}
        stroke="#0A0D12"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M20 5 C20 5 33 15.5 33 22.8 C33 27.2 29.4 30 25.7 30 C23.6 30 21.9 28.8 21.2 27 L20 27 Z" fill={`url(#${gradR})`} />
      {/* Direct engraved burin lines across right lobe */}
      <path
        d="M21.8 11.4 L25 14.2 M21.8 15 L28 20 M21.8 18.6 L30.8 25.2 M22.2 22.4 L28.2 27.8 M19 30.4 L23.5 34"
        stroke="#06080B"
        strokeWidth="0.65"
        strokeLinecap="round"
        opacity="0.54"
      />
      <path d="M18.2 9.4 C15.2 12.6 10.2 18 9.7 22.2" fill="none" stroke="#BDC8D6" strokeWidth="0.95" strokeLinecap="round" opacity="0.56" />
      <path d="M20 10.5 L20 26.5" stroke="#E0C384" strokeWidth="1.05" opacity="0.75" strokeLinecap="round" />
      <circle cx="20" cy="21" r="2.05" fill="#E0C384" stroke="#101318" strokeWidth="0.6" />
      <circle cx="19.5" cy="20.4" r="0.62" fill="#FFF4D8" opacity="0.88" />
    </svg>
  );
};

/**
 * Subtle engraved antique press watermark layered behind every non-court card:
 * woven laid-paper lines + deck-authentic filigree (guilloché diamond lattice for French/Euchre,
 * Mudéjar 8-point rosette for Spanish naipes).
 */
const MinorCardWatermark: React.FC<{
  variant: 'french' | 'adirondack' | 'thousand-islands' | 'tarija' | 'la-tigra' | 'spanish' | 'euchre';
  suit: string;
  isAce?: boolean;
}> = ({ variant, suit, isAce = false }) => {
  const stroke =
    variant === 'adirondack'
      ? '#1A1714'
      : variant === 'thousand-islands'
      ? suit === 'Hearts' || suit === 'Diamonds'
        ? '#9E3C2A'
        : '#1D3347'
      : variant === 'tarija'
      ? suit === 'Hearts' || suit === 'Diamonds'
        ? '#A62639'
        : '#1D2F53'
      : variant === 'la-tigra'
      ? suit === 'Hearts' || suit === 'Diamonds'
        ? '#C42C22'
        : '#166143'
      : variant === 'euchre'
      ? suit === 'Hearts'
        ? '#781D38'
        : suit === 'Diamonds'
        ? '#7C2232'
        : suit === 'Clubs'
        ? '#1E3C37'
        : '#3B1845'
      : suit === 'Hearts' || suit === 'Copas'
      ? '#8F2127'
      : suit === 'Diamonds'
      ? '#9D2F1E'
      : suit === 'Clubs' || suit === 'Bastos'
      ? '#1A4B35'
      : suit === 'Oros'
      ? '#966A1A'
      : suit === 'Espadas'
      ? '#1E3A69'
      : '#262C36';

  const weaveTint =
    variant === 'euchre'
      ? 'rgba(59,24,69,0.06)'
      : suit === 'Hearts' || suit === 'Copas'
      ? 'rgba(143,33,39,0.055)'
      : suit === 'Diamonds'
      ? 'rgba(157,47,30,0.055)'
      : suit === 'Clubs' || suit === 'Bastos'
      ? 'rgba(26,75,53,0.055)'
      : suit === 'Oros'
      ? 'rgba(150,106,26,0.075)'
      : suit === 'Espadas'
      ? 'rgba(30,58,105,0.055)'
      : 'rgba(38,44,54,0.05)';

  return (
    <>
      {/* Lightweight CSS woven laid-paper & diamond lattice press texture (zero SVG <pattern> cost) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 8px, rgba(90,70,38,0.045) 8px, rgba(90,70,38,0.045) 9px), repeating-linear-gradient(45deg, transparent 0px, transparent 10px, ${weaveTint} 10px, ${weaveTint} 11px), repeating-linear-gradient(-45deg, transparent 0px, transparent 10px, ${weaveTint} 10px, ${weaveTint} 11px)`,
          opacity: isAce ? 0.95 : 0.78,
        }}
      />
      {variant === 'spanish' ? (
        <svg
          viewBox="0 0 120 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Centered Mudéjar eight-point compass rosette watermark */}
          <g transform="translate(60, 90)" fill="none" stroke={stroke} opacity={isAce ? 0.18 : 0.12}>
            <circle r="40" strokeWidth="0.85" strokeDasharray="2 2.5" />
            <circle r="31" strokeWidth="0.65" />
            <rect x="-22" y="-22" width="44" height="44" strokeWidth="0.75" />
            <rect x="-22" y="-22" width="44" height="44" transform="rotate(45)" strokeWidth="0.75" />
            <circle r="11" strokeWidth="0.65" />
          </g>
          <g fill="none" stroke={stroke} strokeWidth="0.65" opacity="0.24">
            <path d="M4 11 V4 H11 M109 4 H116 V11 M4 169 V176 H11 M109 176 H116 V169" />
          </g>
        </svg>
      ) : variant === 'euchre' ? (
        <svg
          viewBox="0 0 120 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Imperial plum Victorian quatrefoil damask watermark */}
          <g transform="translate(60, 90)" fill="none" stroke={stroke} opacity={isAce ? 0.2 : 0.14}>
            <circle r="42" strokeWidth="0.85" strokeDasharray="2.5 2.5" />
            <circle r="32" strokeWidth="0.7" />
            <circle cx="0" cy="-22" r="14" strokeWidth="0.7" />
            <circle cx="0" cy="22" r="14" strokeWidth="0.7" />
            <circle cx="-22" cy="0" r="14" strokeWidth="0.7" />
            <circle cx="22" cy="0" r="14" strokeWidth="0.7" />
            <path d="M0 -48 L48 0 L0 48 L-48 0 Z" strokeWidth="0.75" opacity="0.8" />
          </g>
          <g fill="none" stroke={stroke} strokeWidth="0.7" opacity="0.28">
            <path d="M4 11 V4 H11 M109 4 H116 V11 M4 169 V176 H11 M109 176 H116 V169" />
          </g>
        </svg>
      ) : variant === 'adirondack' ? (
        <svg
          viewBox="0 0 120 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Subtle birch-bark horizontal lenticels & distant High Peaks ridgeline watermark */}
          <g fill="none" stroke="#1A1714" strokeLinecap="round" opacity={isAce ? 0.14 : 0.095}>
            <path d="M10 28 H28 M42 28 H54 M76 34 H96 M18 52 H34 M68 58 H88 M92 64 H108" strokeWidth="0.7" />
            <path d="M12 126 H30 M58 128 H74 M86 138 H106 M22 152 H44 M74 156 H92" strokeWidth="0.7" />
            <path d="M8 96 L28 74 L44 88 L62 64 L82 86 L98 72 L114 96" strokeWidth="0.8" opacity="0.75" />
            <path d="M8 104 L32 82 L50 94 L66 72 L86 92 L102 80 L114 104" strokeWidth="0.5" opacity="0.55" />
          </g>
          <g fill="none" stroke="#1A1714" strokeWidth="0.7" opacity="0.24">
            <path d="M4 11 V4 H11 M109 4 H116 V11 M4 169 V176 H11 M109 176 H116 V169" />
          </g>
        </svg>
      ) : variant === 'thousand-islands' ? (
        <ThousandIslandsChartWatermark suit={suit} isAce={isAce} />
      ) : variant === 'tarija' ? (
        <TarijaLoomWatermark suit={suit} isAce={isAce} />
      ) : variant === 'la-tigra' ? (
        <LaTigraCanopyWatermark suit={suit} />
      ) : (
        <svg
          viewBox="0 0 120 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Soft centered oval compass-rose watermark */}
          <g transform="translate(60, 90)" fill="none" stroke={stroke} opacity={isAce ? 0.17 : 0.115}>
            <ellipse rx="36" ry="50" strokeWidth="0.8" strokeDasharray="3 2.5" />
            <ellipse rx="28" ry="40" strokeWidth="0.65" />
            <path d="M0 -58 V-44 M0 44 V58 M-42 0 H-30 M30 0 H42" strokeWidth="0.9" />
            <path d="M-24 -30 L24 30 M24 -30 L-24 30" strokeWidth="0.5" opacity="0.75" />
            <circle r="14" strokeWidth="0.65" />
          </g>
          <g fill="none" stroke={stroke} strokeWidth="0.65" opacity="0.25">
            <path d="M4 11 V4 H11 M109 4 H116 V11 M4 169 V176 H11 M109 176 H116 V169" />
          </g>
        </svg>
      )}
    </>
  );
};

const PIP_LAYOUTS: Record<number, Array<[number, number, boolean]>> = {
  2: [
    [50, 19, false],
    [50, 81, true],
  ],
  3: [
    [50, 19, false],
    [50, 50, false],
    [50, 81, true],
  ],
  4: [
    [29, 20, false],
    [71, 20, false],
    [29, 80, true],
    [71, 80, true],
  ],
  5: [
    [29, 20, false],
    [71, 20, false],
    [50, 50, false],
    [29, 80, true],
    [71, 80, true],
  ],
  6: [
    [29, 20, false],
    [71, 20, false],
    [29, 50, false],
    [71, 50, false],
    [29, 80, true],
    [71, 80, true],
  ],
  7: [
    [29, 19, false],
    [71, 19, false],
    [50, 34, false],
    [29, 50, false],
    [71, 50, false],
    [29, 81, true],
    [71, 81, true],
  ],
  8: [
    [29, 19, false],
    [71, 19, false],
    [50, 34, false],
    [29, 50, false],
    [71, 50, false],
    [50, 66, true],
    [29, 81, true],
    [71, 81, true],
  ],
  9: [
    [28, 17, false],
    [72, 17, false],
    [28, 39, false],
    [72, 39, false],
    [50, 50, false],
    [28, 61, true],
    [72, 61, true],
    [28, 83, true],
    [72, 83, true],
  ],
  10: [
    [28, 17, false],
    [72, 17, false],
    [50, 28, false],
    [28, 39, false],
    [72, 39, false],
    [28, 61, true],
    [72, 61, true],
    [50, 72, true],
    [28, 83, true],
    [72, 83, true],
  ],
};

/** Balanced 9 & 10 pip geometry tuned for Barkeater's full-card inner frame & carved corner index cartouches */
const ADK_PIP_LAYOUTS: Record<number, Array<[number, number, boolean]>> = {
  9: [
    [32, 20, false],
    [68, 20, false],
    [32, 40, false],
    [68, 40, false],
    [50, 50, false],
    [32, 60, true],
    [68, 60, true],
    [32, 80, true],
    [68, 80, true],
  ],
  10: [
    [32, 19, false],
    [68, 19, false],
    [50, 29.5, false],
    [32, 40, false],
    [68, 40, false],
    [32, 60, true],
    [68, 60, true],
    [50, 70.5, true],
    [32, 81, true],
    [68, 81, true],
  ],
};

/** Classic symmetrical S52 pip grids tuned with generous clearance from River Rat radial corner arcs. */
const TI_PIP_LAYOUTS: Record<number, Array<[number, number, boolean]>> = {
  2: [
    [50, 21, false],
    [50, 79, true],
  ],
  3: [
    [50, 21, false],
    [50, 50, false],
    [50, 79, true],
  ],
  4: [
    [29, 22, false],
    [71, 22, false],
    [29, 78, true],
    [71, 78, true],
  ],
  5: [
    [29, 22, false],
    [71, 22, false],
    [50, 50, false],
    [29, 78, true],
    [71, 78, true],
  ],
  6: [
    [29, 22, false],
    [71, 22, false],
    [29, 50, false],
    [71, 50, false],
    [29, 78, true],
    [71, 78, true],
  ],
  7: [
    [29, 21, false],
    [71, 21, false],
    [50, 35.5, false],
    [29, 50, false],
    [71, 50, false],
    [29, 79, true],
    [71, 79, true],
  ],
  8: [
    [29, 21, false],
    [71, 21, false],
    [50, 35.5, false],
    [29, 50, false],
    [71, 50, false],
    [50, 64.5, true],
    [29, 79, true],
    [71, 79, true],
  ],
  9: [
    [29, 21.5, false],
    [71, 21.5, false],
    [29, 40.5, false],
    [71, 40.5, false],
    [50, 50, false],
    [29, 59.5, true],
    [71, 59.5, true],
    [29, 78.5, true],
    [71, 78.5, true],
  ],
  10: [
    [29, 20.5, false],
    [71, 20.5, false],
    [50, 30.25, false],
    [29, 40, false],
    [71, 40, false],
    [29, 60, true],
    [71, 60, true],
    [50, 69.75, true],
    [29, 79.5, true],
    [71, 79.5, true],
  ],
};

/**
 * Heirloom woodcut Joker card face framed inside the SAME warm ivory paper stock margin
 * as the rest of the deck, with engraved printed indices and a dedicated bottom nameplate ribbon.
 */
interface JokerPlateStyle {
  src: string;
  ink: string;
  borderColor: string;
  flourishStroke: string;
  bgColor: string;
  imgClass: string;
  deckSubtitle?: string;
}

const DECK_JOKER_PLATES: Record<DeckType, Record<'grand' | 'harlequin', JokerPlateStyle>> = {
  standard: {
    grand: {
      src: jokerGrandArt,
      ink: '#7C1A20',
      borderColor: 'rgba(138,34,36,0.48)',
      flourishStroke: '#9E7835',
      bgColor: '#F6EFE0',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#1A2B4D',
      borderColor: 'rgba(28,46,84,0.62)',
      flourishStroke: '#384D76',
      bgColor: '#0C152B',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
    },
  },
  adirondack: {
    grand: {
      src: adkJokerGrandArt,
      ink: '#1A1714',
      borderColor: 'rgba(26,23,20,0.62)',
      flourishStroke: '#3A342E',
      bgColor: '#F3ECD6',
      imgClass: 'max-h-full max-w-full object-contain grayscale contrast-[1.04] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'RATIRÓN:TAKS · BARKEATER',
    },
    harlequin: {
      src: adkJokerHarlequinArt,
      ink: '#1A1714',
      borderColor: 'rgba(26,23,20,0.62)',
      flourishStroke: '#3A342E',
      bgColor: '#F3ECD6',
      imgClass: 'max-h-full max-w-full object-contain grayscale contrast-[1.04] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'AHKWESÁHSNE PARTRIDGE',
    },
  },
  'thousand-islands': {
    grand: {
      src: tiJokerSkiffArt,
      ink: '#1D3347',
      borderColor: 'rgba(29,51,71,0.54)',
      flourishStroke: '#3D6B62',
      bgColor: '#F4EDE0',
      imgClass: 'max-h-full max-w-full object-contain object-center mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE RIVER SKIFF',
    },
    harlequin: {
      src: tiJokerLighthouseArt,
      ink: '#9E3C2A',
      borderColor: 'rgba(29,51,71,0.54)',
      flourishStroke: '#B88D48',
      bgColor: '#F4EDE0',
      imgClass: 'max-h-full max-w-full object-contain object-center mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE CHANNEL LIGHT',
    },
  },
  tarija: {
    grand: {
      src: tarJokerDiabloArt,
      ink: '#A62639',
      borderColor: 'rgba(74,47,30,0.52)',
      flourishStroke: '#D49424',
      bgColor: '#F0E3C6',
      imgClass:
        'max-h-full max-w-full object-contain object-center rounded-[4px] contrast-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'EL DIABLO · CARNAVAL CHAPACO',
    },
    harlequin: {
      src: tarJokerAlpacaArt,
      ink: '#1D2F53',
      borderColor: 'rgba(74,47,30,0.52)',
      flourishStroke: '#2F5E43',
      bgColor: '#F0E3C6',
      imgClass:
        'max-h-full max-w-full object-contain object-center rounded-[4px] contrast-[1.02] select-none pointer-events-none',
      deckSubtitle: 'LA ALPACA T’IKA · ALTIPLANO',
    },
  },
  'la-tigra': {
    grand: {
      src: '',
      ink: '#166143',
      borderColor: 'rgba(22,97,67,0.58)',
      flourishStroke: '#C49234',
      bgColor: '#F5EFE0',
      imgClass: 'h-full w-full object-cover scale-[1.04] contrast-[1.04] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'EL MONO ARAÑA · EL HATILLO',
    },
    harlequin: {
      src: '',
      ink: '#C42C22',
      borderColor: 'rgba(196,44,34,0.54)',
      flourishStroke: '#166143',
      bgColor: '#F5EFE0',
      imgClass: 'h-full w-full object-cover scale-[1.04] contrast-[1.04] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'EL COLIBRÍ ESMERALDA · LA TIGRA',
    },
  },
  edo: {
    grand: {
      src: jokerGrandArt,
      ink: '#7C1A20',
      borderColor: 'rgba(138,34,36,0.48)',
      flourishStroke: '#9E7835',
      bgColor: '#F6EFE0',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'MIDNIGHT WATCHMAN · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#1A2B4D',
      borderColor: 'rgba(28,46,84,0.62)',
      flourishStroke: '#384D76',
      bgColor: '#0C152B',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'RAIN-EAVE LANTERN · PLACEHOLDER',
    },
  },
  venetia: {
    grand: {
      src: jokerGrandArt,
      ink: '#5A171B',
      borderColor: 'rgba(90,23,27,0.52)',
      flourishStroke: '#3B645A',
      bgColor: '#DFCEB0',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE UNMASKED PROMPTER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#243030',
      borderColor: 'rgba(59,100,90,0.56)',
      flourishStroke: '#B89652',
      bgColor: '#141717',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE CANAL COURIER',
    },
  },
  providence: {
    grand: {
      src: LOOFF_RASTER_PLATES['joker:1'],
      ink: '#6A2348',
      borderColor: 'rgba(106,35,72,0.52)',
      flourishStroke: '#85633A',
      bgColor: '#F5EEE0',
      imgClass: 'h-full w-full object-contain select-none pointer-events-none',
      deckSubtitle: 'THE BROADSHEET DEVIL',
    },
    harlequin: {
      src: LOOFF_RASTER_PLATES['joker:2'],
      ink: '#182433',
      borderColor: 'rgba(24,36,51,0.56)',
      flourishStroke: '#B28C54',
      bgColor: '#F5EEE0',
      imgClass: 'h-full w-full object-contain select-none pointer-events-none',
      deckSubtitle: 'THE WEIR-KEEPER',
    },
  },
  cimarron: {
    grand: {
      src: jokerGrandArt,
      ink: '#A24B2C',
      borderColor: 'rgba(162,75,44,0.54)',
      flourishStroke: '#5FA69E',
      bgColor: '#F1EAD7',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE RIDGE FIDDLER · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#261D4C',
      borderColor: 'rgba(95,166,158,0.58)',
      flourishStroke: '#D9A441',
      bgColor: '#140F2A',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'TOOTH OF TIME DRIFTER · PLACEHOLDER',
    },
  },
  masorah: {
    grand: {
      src: jokerGrandArt,
      ink: '#8C232A',
      borderColor: 'rgba(140,35,42,0.52)',
      flourishStroke: '#BE9138',
      bgColor: '#F2E5C3',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE MASTER SOFER · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#122A56',
      borderColor: 'rgba(190,145,56,0.56)',
      flourishStroke: '#A8ACB0',
      bgColor: '#0B1B3B',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'KEEPER OF THE RIMONIM · PLACEHOLDER',
    },
  },
  'observatory-52': {
    grand: {
      src: jokerGrandArt,
      ink: '#C85334',
      borderColor: 'rgba(200,83,52,0.52)',
      flourishStroke: '#3A8D83',
      bgColor: '#F9EACB',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE TRAJECTORY CLERK · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#2C4464',
      borderColor: 'rgba(58,141,131,0.58)',
      flourishStroke: '#DFAA3E',
      bgColor: '#172538',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'ECHOES ON THE DISH · PLACEHOLDER',
    },
  },
  grimm: {
    grand: {
      src: jokerGrandArt,
      ink: '#7A1E24',
      borderColor: 'rgba(122,30,36,0.52)',
      flourishStroke: '#3D4632',
      bgColor: '#F6F0DA',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE LANTERN KEEPER · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#1E201D',
      borderColor: 'rgba(159,131,71,0.58)',
      flourishStroke: '#B99446',
      bgColor: '#0E1715',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE HOLLOW KEY · PLACEHOLDER',
    },
  },
  wonderland: {
    grand: {
      src: wndJokerEngraverArt,
      ink: '#1D1A16',
      borderColor: 'rgba(43,37,31,0.48)',
      flourishStroke: '#B68B37',
      bgColor: '#F5EED8',
      imgClass: 'max-h-full max-w-full object-contain contrast-[1.03] saturate-[0.98] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE ENGRAVER',
    },
    harlequin: {
      src: wndJokerClockmakerArt,
      ink: '#8C1D24',
      borderColor: 'rgba(43,37,31,0.48)',
      flourishStroke: '#B68B37',
      bgColor: '#F5EED8',
      imgClass: 'max-h-full max-w-full object-contain contrast-[1.03] saturate-[0.98] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE LOOKING-GLASS CLOCKMAKER',
    },
  },
  encore: {
    grand: {
      src: jokerGrandArt,
      ink: '#D92999',
      borderColor: 'rgba(217,41,153,0.52)',
      flourishStroke: '#E2C07E',
      bgColor: '#0F1326',
      imgClass: 'h-full w-full object-contain scale-[1.02] select-none pointer-events-none',
      deckSubtitle: 'THE SPOTLIGHT BLADE · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#2AC7BE',
      borderColor: 'rgba(42,199,190,0.58)',
      flourishStroke: '#E2C07E',
      bgColor: '#160D33',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE SILK NORIGAE · PLACEHOLDER',
    },
  },
  wilder: {
    grand: {
      src: jokerGrandArt,
      ink: '#253523',
      borderColor: 'rgba(37,53,35,0.52)',
      flourishStroke: '#A07D3E',
      bgColor: '#F6EFE0',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE FAWN OF BRAMBLE · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#1B261A',
      borderColor: 'rgba(37,53,35,0.58)',
      flourishStroke: '#C89B54',
      bgColor: '#162215',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE FOREST PIPER · PLACEHOLDER',
    },
  },
  'quiet-hours': {
    grand: {
      src: jokerGrandArt,
      ink: '#18283B',
      borderColor: 'rgba(201,168,94,0.55)',
      flourishStroke: '#C9A85E',
      bgColor: '#F6F1E4',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE LANTERN KEEPER · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#C9A85E',
      borderColor: 'rgba(102,158,170,0.58)',
      flourishStroke: '#C9A85E',
      bgColor: '#132132',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE NIGHT VINE · PLACEHOLDER',
    },
  },
  audubon: {
    grand: {
      src: jokerGrandArt,
      ink: '#3B563D',
      borderColor: 'rgba(130,104,58,0.52)',
      flourishStroke: '#3B563D',
      bgColor: '#F5EFE0',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE MARSH NATURALIST · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#2E4731',
      borderColor: 'rgba(59,86,61,0.58)',
      flourishStroke: '#8A673B',
      bgColor: '#1E2E22',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE PLUMAGE KEEPER · PLACEHOLDER',
    },
  },
  amenhotep: {
    grand: {
      src: jokerGrandArt,
      ink: '#265363',
      borderColor: 'rgba(176,138,68,0.56)',
      flourishStroke: '#265363',
      bgColor: '#E9DFC8',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE SCARAB CARVER · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#1A3442',
      borderColor: 'rgba(38,83,99,0.58)',
      flourishStroke: '#B08A44',
      bgColor: '#16242B',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'KEEPER OF THE NILOMETER · PLACEHOLDER',
    },
  },
  urnes: {
    grand: {
      src: jokerGrandArt,
      ink: '#3B2F26',
      borderColor: 'rgba(140,136,128,0.52)',
      flourishStroke: '#3B2F26',
      bgColor: '#ECE4D5',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE TIMBER WRIGHT · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#2B231D',
      borderColor: 'rgba(116,112,106,0.58)',
      flourishStroke: '#9E9688',
      bgColor: '#1D1611',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE IRON RIVETER · PLACEHOLDER',
    },
  },
  sweetgrass: {
    grand: {
      src: jokerGrandArt,
      ink: '#485A42',
      borderColor: 'rgba(122,99,52,0.54)',
      flourishStroke: '#485A42',
      bgColor: '#F5EFE0',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE BASKET MAKER · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#2A3626',
      borderColor: 'rgba(72,90,66,0.58)',
      flourishStroke: '#CBB682',
      bgColor: '#23301F',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE THREE-SISTERS KEEPER · PLACEHOLDER',
    },
  },
  harvey: {
    grand: {
      src: jokerGrandArt,
      ink: '#2D2C32',
      borderColor: 'rgba(155,124,62,0.54)',
      flourishStroke: '#2D2C32',
      bgColor: '#F4ECDD',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE QUILT PIECER · PLACEHOLDER',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#242938',
      borderColor: 'rgba(74,82,114,0.58)',
      flourishStroke: '#D8BA7C',
      bgColor: '#1E212B',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE SILK DYER · PLACEHOLDER',
    },
  },
  hesse: {
    grand: {
      src: jokerGrandArt,
      ink: '#24221F',
      borderColor: 'rgba(182,152,92,0.58)',
      flourishStroke: '#B6985C',
      bgColor: '#F4F0E6',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE BLIND DEBOSSER · STAGE I',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#24221F',
      borderColor: 'rgba(182,152,92,0.58)',
      flourishStroke: '#B6985C',
      bgColor: '#F4F0E6',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE RAG RULE · STAGE I',
    },
  },
  'north-country': {
    grand: {
      src: jokerGrandArt,
      ink: '#0C1422',
      borderColor: 'rgba(184,205,224,0.58)',
      flourishStroke: '#C89B54',
      bgColor: '#F4F8FC',
      imgClass: 'h-full w-full object-contain scale-[1.02] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE SURVEYOR · STAGE I',
    },
    harlequin: {
      src: jokerHarlequinArt,
      ink: '#0C1422',
      borderColor: 'rgba(168,50,38,0.58)',
      flourishStroke: '#C89B54',
      bgColor: '#0C1422',
      imgClass:
        'h-full w-full object-cover scale-[1.07] [clip-path:inset(1.8%_2%_1.8%_2%_round_3px)] select-none pointer-events-none',
      deckSubtitle: 'THE BLACK-ICE LANTERN · STAGE I',
    },
  },
  euchre: {
    grand: {
      src: euchreJokerGrandArt,
      ink: '#4D1F45',
      borderColor: 'rgba(77,31,69,0.52)',
      flourishStroke: '#8F6A3B',
      bgColor: '#F6EFE0',
      imgClass:
        'h-full w-full object-cover scale-[1.14] brightness-[1.05] contrast-[1.05] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'THE BORROWED BELL',
    },
    harlequin: {
      src: euchreJokerHarlequinArt,
      ink: '#1E464C',
      borderColor: 'rgba(30,70,76,0.52)',
      flourishStroke: '#6D5470',
      bgColor: '#F6EFE0',
      imgClass:
        'h-full w-full object-cover scale-[1.16] brightness-[1.05] contrast-[1.05] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'BENEATH THE PLUMWOOD',
    },
  },
  spanish: {
    grand: {
      src: spanishJokerGrandArt,
      ink: '#7D1920',
      borderColor: 'rgba(125,25,32,0.5)',
      flourishStroke: '#A57B32',
      bgColor: '#F6EFE0',
      imgClass:
        'h-full w-full object-cover scale-[1.1] brightness-[1.04] contrast-[1.05] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'SEVENTH GATE',
    },
    harlequin: {
      src: spanishJokerHarlequinArt,
      ink: '#5A3B12',
      borderColor: 'rgba(90,59,18,0.5)',
      flourishStroke: '#9A2E2A',
      bgColor: '#F6EFE0',
      imgClass:
        'h-full w-full object-cover scale-[1.34] brightness-[1.04] contrast-[1.06] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'LANTERN IN THE ALLEY',
    },
  },
  tarot: {
    grand: {
      src: tarotJokerGrandArt,
      ink: '#17284B',
      borderColor: 'rgba(23,40,75,0.58)',
      flourishStroke: '#A3803A',
      bgColor: '#F6EFE0',
      imgClass:
        'h-full w-full object-cover scale-[1.32] [clip-path:inset(10.8%_9.5%_10.8%_9.5%)] brightness-[1.05] contrast-[1.05] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'UNLISTED TRUMP',
    },
    harlequin: {
      src: tarotJokerHarlequinArt,
      ink: '#18324C',
      borderColor: 'rgba(24,50,76,0.55)',
      flourishStroke: '#8F733B',
      bgColor: '#F6EFE0',
      imgClass:
        'h-full w-full object-cover scale-[1.22] brightness-[1.05] contrast-[1.06] mix-blend-multiply select-none pointer-events-none',
      deckSubtitle: 'FALLEN STARS',
    },
  },
  thoth: {
    grand: {
      src: thothJokerGrandArt,
      ink: '#0E3247',
      borderColor: 'rgba(184,150,74,0.72)',
      flourishStroke: '#B8964A',
      bgColor: '#082B41',
      imgClass:
        'h-full w-full object-cover object-center scale-[1.01] contrast-[1.03] select-none pointer-events-none',
      deckSubtitle: 'COUNTERFEIT SUN',
    },
    harlequin: {
      src: thothJokerHarlequinArt,
      ink: '#7C2D20',
      borderColor: 'rgba(184,150,74,0.68)',
      flourishStroke: '#B8964A',
      bgColor: '#1B2A38',
      imgClass:
        'h-full w-full object-cover object-center scale-[1.01] contrast-[1.03] select-none pointer-events-none',
      deckSubtitle: 'MERIDIAN JESTER',
    },
  },
  mizan: {
    grand: {
      src: mizanJokerGrandArt,
      ink: '#173A6B',
      borderColor: 'rgba(182,144,68,0.75)',
      flourishStroke: '#B69044',
      bgColor: '#12294F',
      imgClass:
        'h-full w-full object-contain object-center select-none pointer-events-none',
      deckSubtitle: "AL-JABR’S PARADOX",
    },
    harlequin: {
      src: mizanJokerHarlequinArt,
      ink: '#14585A',
      borderColor: 'rgba(182,144,68,0.75)',
      flourishStroke: '#B69044',
      bgColor: '#12294F',
      imgClass:
        'h-full w-full object-contain object-center select-none pointer-events-none',
      deckSubtitle: 'THE ECCENTRIC SHAMSA',
    },
  },
  'ben-day': {
    grand: {
      src: benDayJokerGrandArt,
      ink: '#1F3A5C',
      borderColor: 'rgba(31,58,92,0.82)',
      flourishStroke: '#D9434E',
      bgColor: '#152A47',
      imgClass:
        'h-full w-full object-contain object-center select-none pointer-events-none',
      deckSubtitle: 'THE WILD PANEL',
    },
    harlequin: {
      src: benDayJokerHarlequinArt,
      ink: '#B8333D',
      borderColor: 'rgba(31,58,92,0.82)',
      flourishStroke: '#1F6FA8',
      bgColor: '#152A47',
      imgClass:
        'h-full w-full object-contain object-center select-none pointer-events-none',
      deckSubtitle: 'PLOT TWIST!',
    },
  },
};

const JokerCardFace: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const imageHints = useImageRenderHints();
  const faceHidden = useCardFaceHidden();
  const offline = useOfflineParlor();
  const tiJokerWhitePointId = `ti-jkr-wp-${useId().replace(/:/g, '')}`;
  const isHarlequin = card.jokerVariant === 'harlequin';
  const variantKey = isHarlequin ? 'harlequin' : 'grand';
  const plate = DECK_JOKER_PLATES[card.deckType]?.[variantKey] ?? DECK_JOKER_PLATES.standard[variantKey];
  const titleLabel = isHarlequin ? 'HARLEQUIN' : 'GRAND JOKER';
  const roman = card.name.split(' ').pop() ?? 'I';
  const offlineBlocked =
    !offline.isOnline &&
    (imgError || (offline.prefs.optedIn && !offline.isDeckSavedOffline(card.deckType)));

  if (offlineBlocked) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[7px] border border-[#9E7835]/55">
        <OfflineFallbackPlate compact label={titleLabel} />
      </div>
    );
  }

  if (card.deckType === 'thousand-islands') {
    const renderCornerIndex = (mirrored: boolean) => (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute z-20 select-none ${
          mirrored ? TI_CORNER_ARC_POS_BR : TI_CORNER_ARC_POS_TL
        } ${TI_CORNER_ARC_BOX_CLASS}`}
        style={{
          color: plate.ink,
          transformOrigin: 'center',
          transform: mirrored ? 'rotate(180deg)' : undefined,
        }}
      >
        <ThousandIslandsCompassArcBackdrop />
        {/* Balanced JKR label + 8-point compass-rose star inside the concave quadrant */}
        <div className="relative z-10 flex flex-col items-center leading-none pl-[2px] pt-[3px] w-[22px] gap-[1px] @[140px]:pl-[3.5px] @[140px]:pt-[4.5px] @[140px]:w-[32px] @[140px]:gap-[1.5px] @[200px]:pl-[5px] @[200px]:pt-[6px] @[200px]:w-[40px] @[200px]:gap-[2px] @[280px]:pl-[6.5px] @[280px]:pt-[7.5px] @[280px]:w-[49px] @[280px]:gap-[2px]">
          <span className="font-display font-bold tracking-[0.02em] leading-none text-[7px] @[140px]:text-[10px] @[200px]:text-[12.5px] @[280px]:text-[15px]">
            JKR
          </span>
          <svg
            viewBox="0 0 24 24"
            className="h-[9.5px] w-[9.5px] @[140px]:h-[13.5px] @[140px]:w-[13.5px] @[200px]:h-[17px] @[200px]:w-[17px] @[280px]:h-[20px] @[280px]:w-[20px] shrink-0"
            aria-hidden="true"
          >
            <path
              d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z"
              fill={plate.ink}
            />
            <path
              d="M12 5.2 L13.4 10.6 L18.8 12 L13.4 13.4 L12 18.8 L10.6 13.4 L5.2 12 L10.6 10.6 Z"
              fill={isHarlequin ? '#B88D48' : '#3D6B62'}
              transform="rotate(45 12 12)"
            />
            <circle cx="12" cy="12" r="2.1" fill="#F4EDE0" stroke="#B88D48" strokeWidth="1" />
          </svg>
        </div>
      </div>
    );

    return (
      <div className={TI_OUTER_FRAME_CLASS}>
        <div
          className={`rr-ti-frame ${TI_INNER_SLATE_FRAME_CLASS}`}
          style={{ borderColor: TI_INNER_SLATE_COLOR }}
        >
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] bg-[#F4EDE0] p-[4px]">
            <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
              <defs>
                <filter id={tiJokerWhitePointId} colorInterpolationFilters="sRGB">
                  <feComponentTransfer>
                    <feFuncR type="linear" slope="1.085" intercept="-0.015" />
                    <feFuncG type="linear" slope="1.118" intercept="-0.015" />
                    <feFuncB type="linear" slope="1.215" intercept="-0.015" />
                  </feComponentTransfer>
                </filter>
              </defs>
            </svg>
            {!imgError && plate.src ? (
              <CardPlateImage
                src={plate.src}
                alt={faceHidden ? '' : card.name}
                aria-hidden={faceHidden || undefined}
                loading={imageHints.loading}
                decoding={imageHints.decoding}
                fetchPriority={imageHints.fetchPriority}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                style={{ filter: `url(#${tiJokerWhitePointId})` }}
                className={plate.imgClass}
              />
            ) : (
              <ThousandIslandsJokerStudySvg variant={variantKey} />
            )}
          </div>
          <ThousandIslandsInnerFrameChrome />
        </div>

        {renderCornerIndex(false)}
        {renderCornerIndex(true)}
      </div>
    );
  }

  if (card.deckType === 'wonderland') {
    const jokerLetters = ['J', 'O', 'K', 'E', 'R'];
    return (
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#2B251F]/62 bg-[#F5EED8] ring-1 ring-inset ring-[#B68B37]/42">
        <PaperStockTint />
        <OrnateCornerFlourishes stroke="#B68B37" opacity={0.56} />

        {/* Top-left subtle vertical antique-serif JOKER index + brass star */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[4px] @[200px]:left-[6px] top-[6px] @[200px]:top-[8px] z-20 flex w-[14px] @[200px]:w-[18px] flex-col items-center leading-none"
          style={{ color: plate.ink }}
        >
          {jokerLetters.map((letter) => (
            <span
              key={letter}
              className="font-display text-[8.5px] sm:text-[9px] @[200px]:text-[11px] font-bold leading-[1.08]"
            >
              {letter}
            </span>
          ))}
          <span className="mt-[2px] text-[8px] @[200px]:text-[10px] leading-none text-[#B68B37]">
            ✦
          </span>
        </div>

        {/* Bottom-right 180-degree mirrored vertical JOKER index + brass star */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[4px] @[200px]:right-[6px] bottom-[6px] @[200px]:bottom-[8px] z-20 flex w-[14px] @[200px]:w-[18px] rotate-180 flex-col items-center leading-none"
          style={{ color: plate.ink }}
        >
          {jokerLetters.map((letter) => (
            <span
              key={letter}
              className="font-display text-[8.5px] sm:text-[9px] @[200px]:text-[11px] font-bold leading-[1.08]"
            >
              {letter}
            </span>
          ))}
          <span className="mt-[2px] text-[8px] @[200px]:text-[10px] leading-none text-[#B68B37]">
            ✦
          </span>
        </div>

        {/* Double-ruled charcoal & antique-gold inner frame matching Wonderland Aces & Courts */}
        <div
          className="relative mx-[21px] sm:mx-[23px] @[200px]:mx-[28px] my-[10px] @[200px]:my-[12px] flex flex-1 min-h-0 items-center justify-center overflow-hidden rounded-[5px] border p-[4px]"
          style={{ borderColor: 'rgba(43,37,31,0.48)' }}
        >
          {!imgError && plate.src ? (
            <CardPlateImage
              src={plate.src}
              alt={faceHidden ? '' : card.name}
              aria-hidden={faceHidden || undefined}
              loading={imageHints.loading}
              decoding={imageHints.decoding}
              fetchPriority={imageHints.fetchPriority}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={plate.imgClass}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="font-display text-3xl font-bold" style={{ color: plate.ink }}>
                ✦
              </span>
            </div>
          )}
          <div
            className="pointer-events-none absolute inset-[2.5px] rounded-[3px] border"
            style={{ borderColor: 'rgba(182,139,55,0.58)' }}
          />
        </div>
      </div>
    );
  }

  if (card.deckType === 'tarija') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[7px] border border-[#4A2F1E]/55 bg-[#F0E3C6]">
        <PaperStockTint className="z-20" />
        {!imgError && plate.src ? (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[5px] bg-[#F0E3C6] p-[5px]">
            <CardPlateImage
              src={plate.src}
              alt={faceHidden ? '' : card.name}
              aria-hidden={faceHidden || undefined}
              loading={imageHints.loading}
              decoding={imageHints.decoding}
              fetchPriority={imageHints.fetchPriority}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={plate.imgClass}
            />
          </div>
        ) : (
          <TarijaJokerPlateSvg variant={variantKey} />
        )}
      </div>
    );
  }

  return (
    <div
      data-deck-framework={
        card.deckType === 'standard' ||
        card.deckType === 'spanish' ||
        card.deckType === 'euchre'
          ? '5-layer'
          : undefined
      }
      className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#9E7835]/62 bg-[#F6EFE0] px-2 py-1.5"
    >
      <PaperStockTint />
      <OrnateCornerFlourishes stroke={plate.flourishStroke} opacity={0.55} />
      {card.deckType === 'standard' && <EmeraldFiligreeOuterChrome variant="joker" />}
      {card.deckType === 'spanish' && <MajoOuterChrome variant="joker" />}
      {card.deckType === 'euchre' && <VictoriaOuterChrome variant="joker" />}

      {/* Top printed margin header (zero opaque pill stickers over art) */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#B88D42]/38 px-0.5 pb-1 leading-none">
        <span className="font-display text-[11px] font-bold tracking-[0.12em]" style={{ color: plate.ink }}>
          {isHarlequin ? '☽' : '✦'} JKR
        </span>
        <span className="font-display text-[10px] font-semibold tracking-[0.16em] text-[#6D5324]">
          {roman}
        </span>
      </div>

      {/* Inset framed woodcut engraving plate */}
      <div
        className={`relative my-1 flex flex-1 min-h-0 items-center justify-center overflow-hidden rounded-[5px] border ${
          card.deckType === 'adirondack' ? 'p-[4px]' : ''
        }`}
        style={{
          borderColor: plate.borderColor,
          backgroundColor: plate.bgColor,
        }}
      >
        {card.deckType === 'la-tigra' && !plate.src ? (
          <LaTigraJokerPlateSvg variant={variantKey} />
        ) : !imgError && plate.src ? (
          <CardPlateImage
            src={plate.src}
            alt={faceHidden ? '' : card.name}
            aria-hidden={faceHidden || undefined}
            loading={imageHints.loading}
            decoding={imageHints.decoding}
            fetchPriority={imageHints.fetchPriority}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={plate.imgClass}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-display text-4xl" style={{ color: plate.ink }}>
              {isHarlequin ? '☽' : '✦'}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-[2.5px] rounded-[3px] border border-[#C89B54]/45" />
      </div>

      {/* Dedicated engraved bottom nameplate cartouche (never overlapping artwork) */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-0.5 border-t border-[#B88D42]/45 pt-1">
        <div className="flex items-center justify-center gap-1.5">
          <span aria-hidden="true" className="h-px w-3 bg-[#B88D42]/60" />
          <span
            className="font-display text-[9px] sm:text-[9.5px] font-bold tracking-[0.2em] leading-none"
            style={{ color: plate.ink }}
          >
            {titleLabel}
          </span>
          <span aria-hidden="true" className="h-px w-3 bg-[#B88D42]/60" />
        </div>
        {plate.deckSubtitle && (
          <span className="font-mono text-[6px] tracking-[0.14em] text-[#6D5324]/85 leading-none">
            {plate.deckSubtitle}
          </span>
        )}
      </div>
      {card.deckType === 'standard' && <EmeraldFiligreeSheenOverlay />}
      {card.deckType === 'spanish' && <MajoSheenOverlay />}
      {card.deckType === 'euchre' && <VictoriaSheenOverlay />}
    </div>
  );
};

/** Ornate woodcut French, Adirondack, Thousand Islands, Tarija, La Tigra & Euchre Court Cards (J/Q/K) */
const CourtMedallion: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const imageHints = useImageRenderHints();
  const faceHidden = useCardFaceHidden();
  const offline = useOfflineParlor();
  const uid = useId().replace(/:/g, '');
  const tiCourtWhitePointId = `ti-court-wp-${uid}`;
  const isEuchre = card.deckType === 'euchre';
  const isAdirondack = card.deckType === 'adirondack';
  const isThousandIslands = card.deckType === 'thousand-islands';
  const isTarija = card.deckType === 'tarija';
  const isLaTigra = card.deckType === 'la-tigra';
  const isWonderland = card.deckType === 'wonderland';
  const { ink, wash, border } = getSuitHex(card);
  const offlineBlocked =
    !offline.isOnline &&
    (imgError || (offline.prefs.optedIn && !offline.isDeckSavedOffline(card.deckType)));

  if (offlineBlocked) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[4px]">
        <OfflineFallbackPlate compact />
      </div>
    );
  }

  const wndEntry = isWonderland
    ? WONDERLAND_COURT_PORTRAITS[card.suit]?.[card.numericValue] ?? null
    : null;
  if (isWonderland && wndEntry && !imgError) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] bg-[#F5EED8] p-[4px]">
        <CardPlateImage
          src={wndEntry.src}
          alt={faceHidden ? '' : card.name}
          aria-hidden={faceHidden || undefined}
          loading={imageHints.loading}
          decoding={imageHints.decoding}
          fetchPriority={imageHints.fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`max-h-full max-w-full mix-blend-multiply select-none pointer-events-none ${wndEntry.fitClass}`}
        />
        <div
          className="pointer-events-none absolute inset-[2.5px] rounded-[3px] border"
          style={{ borderColor: 'rgba(182,139,55,0.58)' }}
        />
      </div>
    );
  }

  const adkKingEntry =
    isAdirondack && card.numericValue >= 11
      ? ADIRONDACK_COURT_PORTRAITS[card.suit]?.[card.numericValue] ?? null
      : null;
  if (adkKingEntry && !imgError) {
    return (
      <div
        data-card-plate-inset="adirondack-court"
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] bg-[#F3ECD6] p-[4px]"
      >
        <CardPlateImage
          src={adkKingEntry.src}
          alt={faceHidden ? '' : card.name}
          aria-hidden={faceHidden || undefined}
          loading={imageHints.loading}
          decoding={imageHints.decoding}
          fetchPriority={imageHints.fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`max-h-full max-w-full mix-blend-normal select-none pointer-events-none ${adkKingEntry.fitClass}`}
        />
        <div
          className="pointer-events-none absolute inset-[2.5px] rounded-[3px] border"
          style={{ borderColor: 'rgba(26,23,20,0.40)' }}
        />
      </div>
    );
  }

  const tiEntry = isThousandIslands
    ? THOUSAND_ISLANDS_COURT_PORTRAITS[card.suit]?.[card.numericValue] ?? null
    : null;
  if (isThousandIslands && tiEntry && card.numericValue >= 11 && !imgError) {
    return (
      <div
        data-card-plate-inset="thousand-islands-court"
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] bg-[#F4EDE0] p-[4px]"
      >
        <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
          <defs>
            <filter id={tiCourtWhitePointId} colorInterpolationFilters="sRGB">
              <feComponentTransfer>
                <feFuncR type="linear" slope="1.085" intercept="-0.015" />
                <feFuncG type="linear" slope="1.118" intercept="-0.015" />
                <feFuncB type="linear" slope="1.215" intercept="-0.015" />
              </feComponentTransfer>
            </filter>
          </defs>
        </svg>
        <CardPlateImage
          src={tiEntry.src}
          alt={faceHidden ? '' : card.name}
          aria-hidden={faceHidden || undefined}
          loading={imageHints.loading}
          decoding={imageHints.decoding}
          fetchPriority={imageHints.fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          style={{ filter: `url(#${tiCourtWhitePointId})` }}
          className={`max-h-full max-w-full mix-blend-multiply select-none pointer-events-none ${tiEntry.fitClass}`}
        />
      </div>
    );
  }
  const tarEntry = isTarija
    ? TARIJA_COURT_PORTRAITS[card.suit]?.[card.numericValue] ?? null
    : null;
  if (isTarija && tarEntry && !imgError) {
    return (
      <div
        data-card-plate-inset="tarija-court"
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] bg-[#F0E3C6] p-[4px]"
      >
        <CardPlateImage
          src={tarEntry.src}
          alt={faceHidden ? '' : card.name}
          aria-hidden={faceHidden || undefined}
          loading={imageHints.loading}
          decoding={imageHints.decoding}
          fetchPriority={imageHints.fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`max-h-full max-w-full mix-blend-normal select-none pointer-events-none ${tarEntry.fitClass}`}
        />
        <div
          className="pointer-events-none absolute inset-[2.5px] rounded-[3px] border"
          style={{ borderColor: 'rgba(182,139,55,0.62)' }}
        />
      </div>
    );
  }
  const ltgEntry = isLaTigra
    ? LA_TIGRA_COURT_PORTRAITS[card.suit]?.[card.numericValue] ?? null
    : null;
  const table = isAdirondack
    ? ADIRONDACK_COURT_PORTRAITS
    : isEuchre
    ? EUCHRE_COURT_PORTRAITS
    : FRENCH_COURT_PORTRAITS;
  const entry = isThousandIslands
    ? tiEntry
    : isTarija
    ? tarEntry
    : isLaTigra
    ? ltgEntry
    : table[card.suit]?.[card.numericValue] ??
      table.Spades?.[card.numericValue] ??
      table.Diamonds?.[13] ??
      FRENCH_COURT_PORTRAITS.Diamonds[13];

  return (
    <CourtPortraitFrame
      borderColor={
        isAdirondack
          ? 'rgba(26,23,20,0.66)'
          : isThousandIslands || isTarija || isLaTigra
          ? border
          : isEuchre
          ? 'rgba(59,24,69,0.62)'
          : border
      }
      washColor={
        isAdirondack
          ? 'rgba(26,23,20,0.06)'
          : isThousandIslands || isTarija || isLaTigra
          ? wash
          : isEuchre
          ? 'rgba(59,24,69,0.14)'
          : wash
      }
      accentInk={ink}
      goldRuleColor={
        isAdirondack
          ? 'rgba(26,23,20,0.42)'
          : isTarija
          ? 'rgba(212,148,36,0.72)'
          : isLaTigra
          ? 'rgba(196,146,52,0.72)'
          : isThousandIslands
          ? 'rgba(184,141,72,0.62)'
          : isEuchre
          ? 'rgba(194,150,60,0.68)'
          : 'rgba(176,132,56,0.58)'
      }
      vignetteColor={
        isAdirondack
          ? 'rgba(26,23,20,0.12)'
          : isThousandIslands || isTarija || isLaTigra
          ? wash
          : isEuchre
          ? 'rgba(59,24,69,0.2)'
          : wash
      }
      hasBakedFrame={Boolean(entry?.hasBakedFrame) || ((isTarija || isLaTigra) && !entry)}
      seal={
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-[5px] top-[5px] z-20 flex h-5 w-5 items-center justify-center rounded-full border bg-[#F6EFE0]/95 shadow-xs ${
            isAdirondack
              ? 'border-[#1A1714]/65'
              : isTarija
              ? 'border-[#D49424]/80'
              : isLaTigra
              ? 'border-[#C49234]/80'
              : isThousandIslands
              ? 'border-[#B88D48]/75'
              : 'border-[#B0873D]/70'
          }`}
          style={{ color: ink }}
        >
          {isAdirondack ? (
            <AdirondackSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
          ) : isThousandIslands ? (
            <ThousandIslandsSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
          ) : isTarija ? (
            <TarijaSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
          ) : isLaTigra ? (
            <LaTigraSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
          ) : isEuchre ? (
            <EuchreSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
          ) : (
            <FrenchSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
          )}
        </span>
      }
    >
      {isThousandIslands && !entry ? (
        <ThousandIslandsCourtStudySvg suit={card.suit} rankValue={card.numericValue} />
      ) : isTarija && !entry ? (
        <TarijaCourtPlateSvg suit={card.suit} numericValue={card.numericValue} />
      ) : isLaTigra && !entry ? (
        <LaTigraCourtPlateSvg card={card} />
      ) : entry && !imgError ? (
        <CardPlateImage
          src={entry.src}
          alt={faceHidden ? '' : card.name}
          aria-hidden={faceHidden || undefined}
          loading={imageHints.loading}
          decoding={imageHints.decoding}
          fetchPriority={imageHints.fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`h-full w-full mix-blend-multiply select-none pointer-events-none ${entry.fitClass}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          {isAdirondack ? (
            <AdirondackSuitGlyph suit={card.suit} className="h-12 w-12" />
          ) : isThousandIslands ? (
            <ThousandIslandsSuitGlyph suit={card.suit} className="h-12 w-12" />
          ) : isTarija ? (
            <TarijaSuitGlyph suit={card.suit} className="h-12 w-12" />
          ) : isLaTigra ? (
            <LaTigraSuitGlyph suit={card.suit} className="h-12 w-12" />
          ) : isEuchre ? (
            <EuchreSuitGlyph suit={card.suit} className="h-12 w-12" />
          ) : (
            <FrenchSuitGlyph suit={card.suit} className="h-12 w-12" />
          )}
        </div>
      )}
    </CourtPortraitFrame>
  );
};

const STANDARD_ACE_ART: Record<string, string> = {
  Spades: aceSpadesArt,
  Hearts: aceHeartsArt,
  Clubs: aceClubsArt,
  Diamonds: aceDiamondsArt,
};

const ADIRONDACK_ACE_ART: Record<string, string> = {
  Spades: adkAceSpadesArt,
  Hearts: adkAceHeartsArt,
  Clubs: adkAceClubsArt,
  Diamonds: adkAceDiamondsArt,
};

const THOUSAND_ISLANDS_ACE_ART: Record<string, string> = {
  Spades: tiAceSpadesArt,
  Hearts: tiAceHeartsArt,
  Clubs: tiAceClubsArt,
  Diamonds: tiAceDiamondsArt,
};

const TARIJA_ACE_ART: Record<string, string> = {
  Oros: tarAceOrosArt,
  Copas: tarAceCopasArt,
  Espadas: tarAceEspadasArt,
  Bastos: tarAceBastosArt,
};

const LA_TIGRA_ACE_ART: Partial<Record<string, string>> = {};

const WONDERLAND_ACE_ART: Record<string, string> = {
  Spades: wndAceSpadesArt,
  Hearts: wndAceHeartsArt,
  Clubs: wndAceClubsArt,
  Diamonds: wndAceDiamondsArt,
};

const EUCHRE_ACE_ART: Record<string, { src: string; className: string }> = {
  Spades: {
    src: euchreAceSpadesArt,
    className:
      'h-[108%] w-[108%] contrast-[1.16] brightness-[1.08] saturate-[0.88] [mask-image:radial-gradient(ellipse_62%_64%_at_50%_50%,black_78%,transparent_100%)]',
  },
  Hearts: {
    src: euchreAceHeartsArt,
    className:
      'h-[108%] w-[108%] contrast-[1.16] brightness-[1.1] saturate-[1.05] [mask-image:radial-gradient(ellipse_64%_66%_at_50%_50%,black_80%,transparent_100%)]',
  },
  Clubs: {
    src: euchreAceClubsArt,
    className:
      'h-[110%] w-[110%] contrast-[1.18] brightness-[1.1] saturate-[1.04] scale-[1.06] [clip-path:inset(5%_6%_5%_6%)] [mask-image:radial-gradient(ellipse_62%_64%_at_50%_50%,black_78%,transparent_100%)]',
  },
  Diamonds: {
    src: euchreAceDiamondsArt,
    className:
      'h-[110%] w-[110%] contrast-[1.18] brightness-[1.1] saturate-[1.06] scale-[1.06] [clip-path:inset(5%_6%_5%_6%)] [mask-image:radial-gradient(ellipse_62%_64%_at_50%_50%,black_78%,transparent_100%)]',
  },
};

const SPANISH_ACE_ART: Record<string, { src: string; className: string; isArchFramed?: boolean }> = {
  Oros: {
    src: spanishAceOrosArt,
    className:
      'h-[108%] w-[108%] contrast-[1.12] brightness-[1.02] sepia-[0.07] saturate-[1.06] [clip-path:inset(3.5%_4.5%_3.5%_4.5%)] [mask-image:radial-gradient(ellipse_68%_72%_at_50%_50%,black_80%,transparent_100%)]',
  },
  Copas: {
    src: spanishAceCopasArt,
    isArchFramed: true,
    className:
      'h-[104%] w-[104%] contrast-[1.08] brightness-[1.02] sepia-[0.06] saturate-[1.05] scale-[1.16] [clip-path:inset(7%_10%_7%_10%)] [mask-image:radial-gradient(ellipse_78%_80%_at_50%_50%,black_84%,transparent_100%)]',
  },
  Espadas: {
    src: spanishAceEspadasArt,
    className:
      'h-[108%] w-[108%] contrast-[1.12] brightness-[1.02] sepia-[0.06] saturate-[1.05] [clip-path:inset(4%_5%_4%_5%)] [mask-image:radial-gradient(ellipse_68%_72%_at_50%_50%,black_80%,transparent_100%)]',
  },
  Bastos: {
    src: spanishAceBastosArt,
    className:
      'h-[108%] w-[108%] contrast-[1.12] brightness-[1.02] sepia-[0.07] saturate-[1.04] [clip-path:inset(4%_5%_4%_5%)] [mask-image:radial-gradient(ellipse_68%_72%_at_50%_50%,black_80%,transparent_100%)]',
  },
};

/** Heirloom engraved Ace centerpiece with unique woodcut artwork for Standard, Regional & Euchre Aces */
const AceCenterpiece: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageHints = useImageRenderHints();
  const faceHidden = useCardFaceHidden();
  const offline = useOfflineParlor();
  const uid = useId().replace(/:/g, '');
  const tiWhitePointId = `ti-ace-wp-${uid}`;
  const isEuchre = card.deckType === 'euchre';
  const isAdirondack = card.deckType === 'adirondack';
  const isThousandIslands = card.deckType === 'thousand-islands';
  const isTarija = card.deckType === 'tarija';
  const isLaTigra = card.deckType === 'la-tigra';
  const isWonderland = card.deckType === 'wonderland';
  const { wash } = getSuitHex(card);

  const euchreSpec = isEuchre ? EUCHRE_ACE_ART[card.suit] ?? null : null;
  const adkSrc = isAdirondack ? ADIRONDACK_ACE_ART[card.suit] ?? null : null;
  const tiSrc = isThousandIslands ? THOUSAND_ISLANDS_ACE_ART[card.suit] ?? null : null;
  const tarSrc = isTarija ? TARIJA_ACE_ART[card.suit] ?? null : null;
  const ltgSrc = isLaTigra ? LA_TIGRA_ACE_ART[card.suit] ?? null : null;
  const wndSrc = isWonderland ? WONDERLAND_ACE_ART[card.suit] ?? null : null;
  const standardSrc =
    !isEuchre && !isAdirondack && !isThousandIslands && !isTarija && !isLaTigra && !isWonderland
      ? STANDARD_ACE_ART[card.suit] ?? null
      : null;
  const woodcutSrc = euchreSpec ? euchreSpec.src : adkSrc ?? tiSrc ?? tarSrc ?? ltgSrc ?? wndSrc ?? standardSrc;
  const offlineBlocked =
    !offline.isOnline &&
    (Boolean(woodcutSrc && failedSrc === woodcutSrc) ||
      (offline.prefs.optedIn && !offline.isDeckSavedOffline(card.deckType)));

  if (offlineBlocked) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[4px]">
        <OfflineFallbackPlate compact />
      </div>
    );
  }

  if (isTarija && !woodcutSrc) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] bg-[#F5EFE1]">
        <TarijaAcePlateSvg suit={card.suit} />
      </div>
    );
  }

  if (isLaTigra && !woodcutSrc) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] bg-[#F5EFE0]">
        <LaTigraAcePlateSvg suit={card.suit} />
      </div>
    );
  }

  if (woodcutSrc && failedSrc !== woodcutSrc) {
    const isRedSuit = card.suit === 'Hearts' || card.suit === 'Diamonds';
    const isInsetContainAce = isAdirondack || isThousandIslands || isTarija || isWonderland;
    const imgClasses = euchreSpec
      ? euchreSpec.className
      : isTarija
      ? 'max-h-full max-w-full rounded-[4px] contrast-[1.02]'
      : isWonderland
      ? 'max-h-full max-w-full contrast-[1.03] saturate-[0.98]'
      : isAdirondack
      ? `max-h-full max-w-full ${
          card.suit === 'Hearts'
            ? '[clip-path:inset(4%_4%_4.5%_4%)] brightness-[1.15] contrast-[1.30] saturate-[1.08]'
            : card.suit === 'Diamonds'
            ? '[clip-path:inset(4%_4%_4%_4%)] brightness-[1.15] contrast-[1.28] saturate-[1.06]'
            : 'grayscale [clip-path:inset(4%_4%_4%_4%)] brightness-[1.14] contrast-[1.28]'
        }`
      : isThousandIslands
      ? 'max-h-full max-w-full object-center'
      : `h-[112%] w-[112%] [mask-image:radial-gradient(ellipse_62%_64%_at_50%_50%,black_78%,transparent_100%)] ${
          isRedSuit
            ? 'contrast-[1.18] brightness-[1.09] saturate-[1.08]'
            : 'sepia-[0.06] contrast-[1.2] brightness-[1.1]'
        }`;

    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] ${
          isInsetContainAce ? 'p-[4px]' : ''
        } ${
          isAdirondack
            ? 'bg-[#F3ECD6]'
            : isTarija
            ? 'bg-[#F0E3C6]'
            : isThousandIslands
            ? 'bg-[#F4EDE0]'
            : ''
        }`}
      >
        {isThousandIslands && (
          <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
            <defs>
              <filter id={tiWhitePointId} colorInterpolationFilters="sRGB">
                <feComponentTransfer>
                  <feFuncR type="linear" slope="1.085" intercept="-0.015" />
                  <feFuncG type="linear" slope="1.118" intercept="-0.015" />
                  <feFuncB type="linear" slope="1.215" intercept="-0.015" />
                </feComponentTransfer>
              </filter>
            </defs>
          </svg>
        )}
        <CardPlateImage
          src={woodcutSrc}
          alt={faceHidden ? '' : card.name}
          aria-hidden={faceHidden || undefined}
          loading={imageHints.loading}
          decoding={imageHints.decoding}
          fetchPriority={imageHints.fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(woodcutSrc)}
          style={isThousandIslands ? { filter: `url(#${tiWhitePointId})` } : undefined}
          className={`${isInsetContainAce ? '' : 'max-w-none'} ${
            isTarija ? 'object-contain object-center mix-blend-normal' : 'object-contain object-center mix-blend-multiply'
          } select-none pointer-events-none ${imgClasses}`}
        />
        {!isThousandIslands && (
          <div
            className="pointer-events-none absolute inset-[2.5px] rounded-[3px] border"
            style={{
              borderColor: isTarija
                ? 'rgba(182,139,55,0.62)'
                : isWonderland
                ? 'rgba(182,139,55,0.58)'
                : isAdirondack
                ? 'rgba(26,23,20,0.40)'
                : isEuchre
                ? 'rgba(176,135,61,0.32)'
                : 'rgba(176,135,61,0.28)',
            }}
          />
        )}
        {card.deckType === 'standard' && <EmeraldFiligreeInnerFrameChrome variant="ace" />}
        {card.deckType === 'euchre' && <VictoriaInnerFrameChrome variant="ace" />}
      </div>
    );
  }

  if (isEuchre) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[6px] px-1">
        <MinorCardWatermark variant="euchre" suit={card.suit} isAce />
        <div className="relative z-10 flex h-full w-full items-center justify-center">
          <EuchreAceEmblem suit={card.suit} />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[6px]">
      <MinorCardWatermark variant="french" suit={card.suit} isAce />
      <svg viewBox="0 0 110 130" className="pointer-events-none absolute h-[132px] w-[112px] sm:h-[146px] sm:w-[124px]" aria-hidden="true">
        <circle cx="55" cy="65" r="48" fill="none" stroke="#9F7832" strokeWidth="0.7" strokeDasharray="1.8 2.8" opacity="0.62" />
        <circle cx="55" cy="65" r="43" fill={wash} stroke="#A87E32" strokeWidth="1.15" />
        <circle cx="55" cy="65" r="36" fill="none" stroke="#A87E32" strokeWidth="0.95" strokeDasharray="3 2" />
        <circle cx="55" cy="65" r="31.5" fill="none" stroke="#A87E32" strokeWidth="0.65" opacity="0.7" />
      </svg>
      <FrenchSuitGlyph suit={card.suit} className="relative h-14 w-14 sm:h-[64px] sm:w-[64px] drop-shadow-[0_2px_2.5px_rgba(0,0,0,0.2)]" />
    </div>
  );
};

/** Hand-engraved Spanish Deck suit glyphs with metallic/woodgrain gradients, burin hatching & gilt bevels */
export const SpanishSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'w-11 h-11',
}) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Oros') {
    const coinGrad = `or-c-${uid}`;
    const starGrad = `or-s-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={coinGrad} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#F3D47D" />
            <stop offset="50%" stopColor="#CF9B2E" />
            <stop offset="100%" stopColor="#855711" />
          </radialGradient>
          <linearGradient id={starGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EED078" />
            <stop offset="100%" stopColor="#BD8B27" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="22.5" fill={`url(#${coinGrad})`} stroke="#452B07" strokeWidth="2.2" />
        {/* Milled coin rim notches */}
        <circle cx="32" cy="32" r="19.8" fill="none" stroke="#6E4A0E" strokeWidth="1.15" strokeDasharray="1.8 2.1" opacity="0.6" />
        <circle cx="32" cy="32" r="17" fill="none" stroke="#F4DF9B" strokeWidth="1.05" strokeDasharray="2.4 2" opacity="0.72" />
        <circle cx="32" cy="32" r="13.2" fill="rgba(104,67,12,0.24)" stroke="#5A3C0E" strokeWidth="0.95" />
        {/* Chased die-struck burin lines inside recessed field */}
        <path
          d="M22.5 22.5 L41.5 41.5 M20.5 28.5 L35.5 43.5 M28.5 20.5 L43.5 35.5 M24 38 L38 24"
          stroke="#4F3208"
          strokeWidth="0.6"
          opacity="0.34"
        />
        {/* Subtly struck six-pointed star in gold relief */}
        <polygon
          points="32,17.2 44.8,39.4 19.2,39.4"
          fill={`url(#${starGrad})`}
          stroke="#5C3D0E"
          strokeWidth="0.9"
          strokeLinejoin="round"
          opacity="0.92"
        />
        <polygon
          points="32,46.8 44.8,24.6 19.2,24.6"
          fill={`url(#${starGrad})`}
          stroke="#5C3D0E"
          strokeWidth="0.9"
          strokeLinejoin="round"
          opacity="0.92"
        />
        <polygon
          points="32,20.8 41.7,37.6 22.3,37.6"
          fill="none"
          stroke="#F8E6AC"
          strokeWidth="0.6"
          opacity="0.58"
        />
        <polygon
          points="32,43.2 41.7,26.4 22.3,26.4"
          fill="none"
          stroke="#F8E6AC"
          strokeWidth="0.6"
          opacity="0.58"
        />
        <circle cx="32" cy="32" r="2.4" fill={`url(#${coinGrad})`} stroke="#5C3D0E" strokeWidth="0.85" />
        <circle cx="31.3" cy="31.3" r="0.7" fill="#FBECC0" opacity="0.78" />
      </svg>
    );
  }

  if (suit === 'Copas') {
    const bowlGrad = `cp-b-${uid}`;
    const goldGrad = `cp-g-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={bowlGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6E1216" />
            <stop offset="32%" stopColor="#C4383D" />
            <stop offset="68%" stopColor="#941D22" />
            <stop offset="100%" stopColor="#4F0B0E" />
          </linearGradient>
          <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9B6E22" />
            <stop offset="38%" stopColor="#F0CF7F" />
            <stop offset="100%" stopColor="#7C5314" />
          </linearGradient>
        </defs>
        <path
          d="M16 13 H48 C48 29 40 37 32 38 C24 37 16 29 16 13 Z"
          fill={`url(#${bowlGrad})`}
          stroke="#420C0F"
          strokeWidth="2.3"
        />
        {/* Direct horizontal burin shading lines on right half of goblet */}
        <path
          d="M34 18 H46 M34.5 22.5 H45 M34 27 H43.2 M33.2 31.5 H40"
          stroke="#3D090B"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.38"
        />
        <rect x="15.2" y="11.5" width="33.6" height="4" rx="1.6" fill={`url(#${goldGrad})`} stroke="#420C0F" strokeWidth="1.4" />
        <path d="M21.5 20.5 C21.5 27 24.5 32 28.5 34" fill="none" stroke="#F6DFC2" strokeWidth="1.45" strokeLinecap="round" opacity="0.65" />
        <path d="M22 21 H42 M24 27 H40" stroke="#F0D09B" strokeWidth="0.85" opacity="0.45" />
        {/* Turned brass stem, knop collar & flared pedestal */}
        <rect x="29" y="37" width="6" height="11" fill={`url(#${goldGrad})`} stroke="#420C0F" strokeWidth="1.7" />
        <ellipse cx="32" cy="41.5" rx="5.2" ry="2.2" fill={`url(#${goldGrad})`} stroke="#420C0F" strokeWidth="1.4" />
        <path d="M18 52 H46 L41 47 H23 Z" fill={`url(#${goldGrad})`} stroke="#420C0F" strokeWidth="1.9" strokeLinejoin="round" />
      </svg>
    );
  }

  if (suit === 'Espadas') {
    const bladeL = `es-l-${uid}`;
    const bladeR = `es-r-${uid}`;
    const goldGrad = `es-g-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={bladeL} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A2BDE0" />
            <stop offset="100%" stopColor="#3B629B" />
          </linearGradient>
          <linearGradient id={bladeR} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#284A7E" />
            <stop offset="100%" stopColor="#142847" />
          </linearGradient>
          <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9A6E24" />
            <stop offset="40%" stopColor="#F1D07F" />
            <stop offset="100%" stopColor="#7C5214" />
          </linearGradient>
        </defs>
        {/* Iberian leaf-profile forged Toledo broadblade */}
        <path d="M32 5.5 C30 14 27 23.5 26 37.5 H32 Z" fill={`url(#${bladeL})`} />
        <path d="M32 5.5 C34 14 37 23.5 38 37.5 H32 Z" fill={`url(#${bladeR})`} />
        <path
          d="M32 5.5 C34 14 37 23.5 38 37.5 H26 C27 23.5 30 14 32 5.5 Z"
          fill="none"
          stroke="#11223B"
          strokeWidth="2.05"
          strokeLinejoin="round"
        />
        <line x1="32" y1="9.5" x2="32" y2="36.5" stroke="#E9F2FC" strokeWidth="1.4" />
        <path
          d="M28.6 21.5 L31.2 20.5 M27.8 28.5 L31.2 27.5 M32.8 24.5 L35.6 25.5 M32.8 31.5 L36.4 32.5"
          stroke="#11223B"
          strokeWidth="0.7"
          opacity="0.46"
        />
        {/* Swept upturned Toledo quillons & chased shell guard */}
        <path
          d="M15.2 33.8 C17.5 38.2 23.5 39.2 32 39.2 C40.5 39.2 46.5 38.2 48.8 33.8 C48.4 39.8 41.5 42.5 32 42.5 C22.5 42.5 15.6 39.8 15.2 33.8 Z"
          fill={`url(#${goldGrad})`}
          stroke="#11223B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="15.2" cy="33.5" r="1.9" fill={`url(#${goldGrad})`} stroke="#11223B" strokeWidth="1.1" />
        <circle cx="48.8" cy="33.5" r="1.9" fill={`url(#${goldGrad})`} stroke="#11223B" strokeWidth="1.1" />
        <path
          d="M25.2 39 Q32 35 38.8 39 Q35.8 43.2 32 43.2 Q28.2 43.2 25.2 39 Z"
          fill={`url(#${goldGrad})`}
          stroke="#11223B"
          strokeWidth="1.3"
        />
        <rect x="29.2" y="43.2" width="5.6" height="8.8" fill="#4E3120" stroke="#11223B" strokeWidth="1.4" />
        <path d="M29.4 45.4 L34.6 47.2 M29.4 48.8 L34.6 50.6" stroke="#C89B54" strokeWidth="0.85" opacity="0.72" />
        {/* Faceted teardrop Spanish pommel */}
        <path
          d="M32 51.8 L35.6 55.6 L32 60.2 L28.4 55.6 Z"
          fill={`url(#${goldGrad})`}
          stroke="#11223B"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  const woodGrad = `ba-w-${uid}`;
  const knotGrad = `ba-k-${uid}`;
  const leafGrad = `ba-l-${uid}`;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={woodGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#123C27" />
          <stop offset="36%" stopColor="#357B56" />
          <stop offset="72%" stopColor="#1E583B" />
          <stop offset="100%" stopColor="#0C281A" />
        </linearGradient>
        <linearGradient id={knotGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EAC674" />
          <stop offset="100%" stopColor="#A97926" />
        </linearGradient>
        <linearGradient id={leafGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4E9E71" />
          <stop offset="100%" stopColor="#194F33" />
        </linearGradient>
      </defs>
      {/* Tapered curved side shoots & crisp pointed olive leaves */}
      <path d="M27.2 22.8 Q21 20.5 16.5 16.5 Q21.5 17.8 27.6 19.6 Z" fill={`url(#${woodGrad})`} stroke="#0C2618" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M16.5 16.5 C12 13.2 10 17.8 14.5 20.4 C16.8 19.6 17.5 17.8 16.5 16.5 Z" fill={`url(#${leafGrad})`} stroke="#0D2A1B" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M14 17.5 L16.2 16.8" stroke="#9ED8B8" strokeWidth="0.65" opacity="0.7" strokeLinecap="round" />

      <path d="M36.8 28.8 Q43 26.2 47.5 21.8 Q42.5 23.4 36.4 25.5 Z" fill={`url(#${woodGrad})`} stroke="#0C2618" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M47.5 21.8 C52 18.6 54 23.2 49.5 25.8 C47.2 25 46.5 23.2 47.5 21.8 Z" fill={`url(#${leafGrad})`} stroke="#0D2A1B" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M50 22.8 L47.8 22.1" stroke="#9ED8B8" strokeWidth="0.65" opacity="0.7" strokeLinecap="round" />

      <path d="M28 38.2 Q22 36 17.8 32.2 Q22.5 33.4 28.4 35.2 Z" fill={`url(#${woodGrad})`} stroke="#0C2618" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M17.8 32.2 C13.5 29.2 11.8 33.6 16 36 C18.2 35.2 18.8 33.5 17.8 32.2 Z" fill={`url(#${leafGrad})`} stroke="#0D2A1B" strokeWidth="1.05" strokeLinejoin="round" />
      <path d="M15.4 33.2 L17.5 32.5" stroke="#9ED8B8" strokeWidth="0.6" opacity="0.68" strokeLinecap="round" />

      {/* Gnarled tapered oakwood cudgel body: rounded crown -> knotted head -> slim wrist -> knobbed pommel */}
      <path
        d="M27.5 10.5 C27.5 6.8 36.5 6.8 36.5 10.5 C37 15.5 38.2 20 37.4 24 C38.6 26.2 38.5 29.5 36.8 32 C36 37 35 42.5 34.5 49.5 C36.2 51 36.6 54.5 32 55.2 C27.4 54.5 27.8 51 29.5 49.5 C29 42.5 28 37 27.2 32 C25.5 29.5 25.4 26.2 26.6 24 C25.8 20 27 15.5 27.5 10.5 Z"
        fill={`url(#${woodGrad})`}
        stroke="#0C2618"
        strokeWidth="2.15"
        strokeLinejoin="round"
      />
      {/* Bark grain burin lines & shaded right-side hatching */}
      <path
        d="M29.4 12.5 Q28 24 30.2 36 Q30.8 43 30.6 49.2 M34.4 13 Q35.8 22 33.6 34 Q33 42 33.4 49"
        fill="none"
        stroke="#092014"
        strokeWidth="0.85"
        opacity="0.52"
      />
      <path
        d="M34.2 15.5 L36.5 16.8 M34.4 20 L37 21.5 M33.5 35.5 L35.8 36.8 M32.6 40.5 L35 41.6 M32.2 45 L34.4 46"
        stroke="#081C11"
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Upper-left woodcut highlight along club head */}
      <path d="M29 12.2 C28.4 17 28.2 21 28.8 24" fill="none" stroke="#BEE0CA" strokeWidth="1.15" strokeLinecap="round" opacity="0.55" />
      {/* Asymmetrical cut branch-scar heartwood knots anchored near side burls */}
      <ellipse cx="30.3" cy="20.6" rx="2.1" ry="2.6" transform="rotate(-14 30.3 20.6)" fill={`url(#${knotGrad})`} stroke="#0C2618" strokeWidth="0.85" />
      <circle cx="30.3" cy="20.6" r="0.75" fill="#7D5214" opacity="0.72" />
      <ellipse cx="34.1" cy="28.2" rx="1.9" ry="2.4" transform="rotate(14 34.1 28.2)" fill={`url(#${knotGrad})`} stroke="#0C2618" strokeWidth="0.85" />
      <circle cx="34.1" cy="28.2" r="0.7" fill="#7D5214" opacity="0.72" />
      <ellipse cx="30.5" cy="36.8" rx="1.6" ry="2" transform="rotate(-10 30.5 36.8)" fill={`url(#${knotGrad})`} stroke="#0C2618" strokeWidth="0.8" />
    </svg>
  );
};

const SPANISH_ACE_PALETTE: Record<string, { ink: string; wash: string; border: string }> = {
  Oros: { ink: '#8E6215', wash: 'rgba(182, 134, 42, 0.20)', border: 'rgba(150, 106, 26, 0.56)' },
  Copas: { ink: '#8F2127', wash: 'rgba(143, 33, 39, 0.16)', border: 'rgba(143, 33, 39, 0.50)' },
  Espadas: { ink: '#1E3A69', wash: 'rgba(30, 58, 105, 0.16)', border: 'rgba(30, 58, 105, 0.50)' },
  Bastos: { ink: '#1A4B35', wash: 'rgba(26, 75, 53, 0.17)', border: 'rgba(26, 75, 53, 0.50)' },
};

/**
 * Decorative copperplate burin crosshatch mat & feathered parchment transition
 * for Spanish Ace plates so the woodcut margins dissolve seamlessly into the
 * antique ivory stock and Iberian 'la pinta' outer border.
 */
const SpanishAceEngravingMat: React.FC<{ suit: string; isArchFramed?: boolean }> = ({
  suit,
  isArchFramed = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const hatchId = `sp-ace-hatch-${uid}`;
  const fineHatchId = `sp-ace-fhatch-${uid}`;
  const maskId = `sp-ace-mask-${uid}`;
  const maskGradId = `sp-ace-mgrad-${uid}`;
  const palette = SPANISH_ACE_PALETTE[suit] ?? SPANISH_ACE_PALETTE.Oros;

  // Slimmer mat for Copas so its baked Moorish arch frame kisses the inner brass rule
  const inset = isArchFramed ? 5.5 : 10.5;
  const innerInset = isArchFramed ? 4 : 6.5;

  return (
    <>
      {/* Warm tea-stained edge vignette softening pale paper toward the perimeter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[4] rounded-[4px]"
        style={{
          background: isArchFramed
            ? `radial-gradient(ellipse 76% 78% at 50% 50%, transparent 62%, rgba(164, 128, 72, 0.12) 86%, rgba(86, 60, 28, 0.24) 100%)`
            : `radial-gradient(ellipse 68% 72% at 50% 50%, transparent 50%, rgba(168, 134, 78, 0.15) 78%, ${palette.wash} 100%)`,
          boxShadow: 'inset 0 0 14px rgba(72, 48, 22, 0.18), inset 0 0 4px rgba(56, 36, 16, 0.14)',
        }}
      />

      {/* Copperplate crosshatched transition band + double brass rules + corner lozenges */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-[5] h-full w-full select-none"
      >
        <defs>
          {/* Primary diagonal burin hatching */}
          <pattern
            id={hatchId}
            width="5.5"
            height="5.5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(42)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="5.5"
              stroke={palette.ink}
              strokeOpacity="0.22"
              strokeWidth="0.65"
            />
            <line
              x1="0"
              y1="0"
              x2="5.5"
              y2="0"
              stroke="#5A4024"
              strokeOpacity="0.16"
              strokeWidth="0.5"
            />
          </pattern>

          {/* Tighter outer corner crosshatch accent */}
          <pattern
            id={fineHatchId}
            width="3.6"
            height="3.6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-45)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="3.6"
              stroke="#4B341C"
              strokeOpacity="0.14"
              strokeWidth="0.45"
            />
          </pattern>

          {/* Feathered radial mask so crosshatching dissolves organically inward */}
          <radialGradient id={maskGradId} cx="50%" cy="50%" r="64%">
            <stop offset={isArchFramed ? '72%' : '56%'} stopColor="#000000" />
            <stop offset={isArchFramed ? '88%' : '78%'} stopColor="#888888" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </radialGradient>
          <mask id={maskId}>
            <rect x="0" y="0" width="120" height="180" fill={`url(#${maskGradId})`} />
          </mask>
        </defs>

        {/* Feathered perimeter engraving hatching dissolving inward */}
        <g mask={`url(#${maskId})`}>
          <rect x="0" y="0" width="120" height="180" fill={`url(#${hatchId})`} />
          <rect x="0" y="0" width="120" height="180" fill={`url(#${fineHatchId})`} />
        </g>

        {/* Crisp crosshatched mat ring framed cleanly around the plate perimeter */}
        <path
          d={`M0 0 H120 V180 H0 Z M${inset} ${inset} V${180 - inset} H${120 - inset} V${inset} Z`}
          fill={`url(#${hatchId})`}
          fillRule="evenodd"
          opacity={isArchFramed ? 0.55 : 0.78}
        />

        {/* Delicate inner parchment bevel neutralizing any sharp white cut */}
        <rect
          x="1"
          y="1"
          width="118"
          height="178"
          rx="3"
          fill="none"
          stroke={palette.border}
          strokeWidth="0.95"
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x={innerInset}
          y={innerInset}
          width={120 - innerInset * 2}
          height={180 - innerInset * 2}
          rx="1.5"
          fill="none"
          stroke="#9E7835"
          strokeOpacity="0.5"
          strokeWidth="0.7"
          strokeDasharray="2.2 1.8"
          vectorEffect="non-scaling-stroke"
        />

        {/* Corner antique-brass bracket ticks & diamond accents */}
        <g fill="none" stroke={palette.ink} strokeOpacity="0.62" strokeWidth="1.05" vectorEffect="non-scaling-stroke">
          <path d="M1 13 V1 H13" />
          <path d="M107 1 H119 V13" />
          <path d="M1 167 V179 H13" />
          <path d="M107 179 H119 V167" />
        </g>
        <g fill="#B0873D" fillOpacity="0.72" stroke={palette.ink} strokeOpacity="0.5" strokeWidth="0.45">
          <polygon points={`${innerInset + 1},${innerInset + 1 - 2.3} ${innerInset + 1 + 2.3},${innerInset + 1} ${innerInset + 1},${innerInset + 1 + 2.3} ${innerInset + 1 - 2.3},${innerInset + 1}`} />
          <polygon points={`${120 - innerInset - 1},${innerInset + 1 - 2.3} ${120 - innerInset - 1 + 2.3},${innerInset + 1} ${120 - innerInset - 1},${innerInset + 1 + 2.3} ${120 - innerInset - 1 - 2.3},${innerInset + 1}`} />
          <polygon points={`${innerInset + 1},${180 - innerInset - 1 - 2.3} ${innerInset + 1 + 2.3},${180 - innerInset - 1} ${innerInset + 1},${180 - innerInset - 1 + 2.3} ${innerInset + 1 - 2.3},${180 - innerInset - 1}`} />
          <polygon points={`${120 - innerInset - 1},${180 - innerInset - 1 - 2.3} ${120 - innerInset - 1 + 2.3},${180 - innerInset - 1} ${120 - innerInset - 1},${180 - innerInset - 1 + 2.3} ${120 - innerInset - 1 - 2.3},${180 - innerInset - 1}`} />
        </g>
      </svg>
    </>
  );
};

const SpanishPipField: React.FC<{ suit: string; value: number }> = ({ suit, value }) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageHints = useImageRenderHints();
  const faceHidden = useCardFaceHidden();
  const offline = useOfflineParlor();

  if (value === 1) {
    const aceSpec = SPANISH_ACE_ART[suit];
    const palette = SPANISH_ACE_PALETTE[suit] ?? SPANISH_ACE_PALETTE.Oros;
    if (
      !offline.isOnline &&
      (Boolean(aceSpec && failedSrc === aceSpec.src) ||
        (offline.prefs.optedIn && !offline.isDeckSavedOffline('spanish')))
    ) {
      return (
        <div className="relative h-full w-full overflow-hidden rounded-[4px]">
          <OfflineFallbackPlate compact />
        </div>
      );
    }
    if (aceSpec && failedSrc !== aceSpec.src) {
      return (
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] border bg-[#F3E9D6]"
          style={{
            borderColor: palette.border,
            backgroundImage: `radial-gradient(ellipse at 50% 44%, rgba(252,246,232,0.72) 0%, rgba(235,221,194,0.62) 68%, ${palette.wash} 100%)`,
          }}
        >
          <MinorCardWatermark variant="spanish" suit={suit} isAce />
          <CardPlateImage
            src={aceSpec.src}
            alt={faceHidden ? '' : `As de ${suit}`}
            aria-hidden={faceHidden || undefined}
            loading={imageHints.loading}
            decoding={imageHints.decoding}
            fetchPriority={imageHints.fetchPriority}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(aceSpec.src)}
            className={`relative z-[2] max-w-none object-contain mix-blend-multiply select-none pointer-events-none ${aceSpec.className}`}
          />
          <SpanishAceEngravingMat suit={suit} isArchFramed={aceSpec.isArchFramed} />
        </div>
      );
    }

    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[4px] border bg-[#F3E9D6] px-0.5"
        style={{ borderColor: palette.border }}
      >
        <MinorCardWatermark variant="spanish" suit={suit} isAce />
        <div className="relative z-10 flex h-full w-full items-center justify-center">
          <SpanishAceEmblem suit={suit} />
        </div>
        <SpanishAceEngravingMat suit={suit} />
      </div>
    );
  }

  const layout = PIP_LAYOUTS[value] ?? [];
  const pipSize =
    value <= 3
      ? 'h-9 w-9 sm:h-11 sm:w-11'
      : value <= 6
      ? 'h-6 w-6 sm:h-7 sm:w-7'
      : 'h-[22px] w-[22px] sm:h-[25px] sm:w-[25px]';

  return (
    <div className="rr-spanish-pip-wrap relative h-full w-full overflow-hidden rounded-[4px] border border-[#B0873D]/38">
      <div className="rr-pip-cluster absolute inset-0">
        <MinorCardWatermark variant="spanish" suit={suit} />
        <div className="pointer-events-none absolute inset-[2px] rounded-[2px] border border-[#B0873D]/20" />
        <MajoInnerPipChrome />
        {layout.map(([x, y, inv], idx) => (
          <div
            key={idx}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${inv ? 'rotate-180' : ''}`}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <SpanishSuitGlyph suit={suit} className={pipSize} />
          </div>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="rr-pip-compact-emblem pointer-events-none absolute inset-0 items-center justify-center"
      >
        <SpanishSuitGlyph suit={suit} className="rr-pip-compact-emblem-glyph" />
      </div>
    </div>
  );
};

/** Heirloom Spanish Court Cards (Sota, Caballo, Rey) with unique character portrait per suit & rank */
const SpanishCourtMedallion: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const imageHints = useImageRenderHints();
  const faceHidden = useCardFaceHidden();
  const offline = useOfflineParlor();
  const { ink, wash, border } = getSuitHex(card);
  const entry =
    SPANISH_COURT_PORTRAITS[card.suit]?.[card.numericValue] ??
    SPANISH_COURT_PORTRAITS.Oros[card.numericValue] ??
    SPANISH_COURT_PORTRAITS.Oros[12];
  const offlineBlocked =
    !offline.isOnline &&
    (imgError || (offline.prefs.optedIn && !offline.isDeckSavedOffline(card.deckType)));

  if (offlineBlocked) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[4px]">
        <OfflineFallbackPlate compact />
      </div>
    );
  }

  return (
    <CourtPortraitFrame
      borderColor={border}
      washColor={wash}
      accentInk={ink}
      goldRuleColor="rgba(176,135,61,0.58)"
      vignetteColor={wash}
      hasBakedFrame={Boolean(entry.hasBakedFrame)}
      seal={
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-[5px] top-[5px] z-20 flex h-5 w-5 items-center justify-center rounded-full border border-[#B0873D]/70 bg-[#F6EFE0]/95 shadow-xs"
        >
          <SpanishSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
        </span>
      }
    >
      {!imgError ? (
        <CardPlateImage
          src={entry.src}
          alt={faceHidden ? '' : card.name}
          aria-hidden={faceHidden || undefined}
          loading={imageHints.loading}
          decoding={imageHints.decoding}
          fetchPriority={imageHints.fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`h-full w-full mix-blend-multiply select-none pointer-events-none ${entry.fitClass}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <SpanishSuitGlyph suit={card.suit} className="h-14 w-14" />
        </div>
      )}
    </CourtPortraitFrame>
  );
};

interface InteractiveCardProps {
  card: PlayingCard;
  faceUp: boolean;
  selected?: boolean;
  marked?: boolean;
  multiSelectActive?: boolean;
  cardSize?: 'default' | 'compact';
  jumboIndex?: boolean;
  linkedCount?: number;
  onInspectTie?: () => void;
  onHoverChange?: (hovering: boolean) => void;
  onFlip: () => void;
  onSelect?: () => void;
  onToggleMark?: () => void;
  onContextMenu?: (e: React.MouseEvent<HTMLDivElement>) => void;
  style?: React.CSSProperties;
  className?: string;
}

/**
 * Resolves the full-resolution raster plate URL for any PlayingCard across all editions.
 * Used for silent background prefetching when hovering/focusing Gallery cards,
 * and prefetching adjacent neighbor cards in the Card Inspector.
 */
export function getCardFacePlateFullResUrl(card: PlayingCard): string | null {
  if (card.deckType === 'tarot') {
    return getTarotCardPlateFullRes(card);
  }
  if (card.deckType === 'thoth') {
    return getThothCardPlateFullRes(card);
  }
  if (card.deckType === 'venetia') {
    if (card.isJoker) return null;
    return findBautaPlateForPlayingCard(card)?.src ?? null;
  }
  if (card.deckType === 'ben-day' && !card.isJoker) {
    return getBenDayRasterPlate(card);
  }
  if (card.deckType === 'providence') {
    return getLooffRasterPlate(card);
  }
  if (card.deckType === 'cimarron') {
    return getCimarronRasterPlate(card);
  }
  if (card.deckType === 'mizan' && !card.isJoker) {
    return getMizanRasterPlate(card);
  }
  if (card.deckType === 'masorah') {
    return getMasorahRasterPlate(card);
  }
  if (card.isJoker) {
    const variantKey = card.jokerVariant === 'harlequin' || card.numericValue === 2 ? 'harlequin' : 'grand';
    const plate = DECK_JOKER_PLATES[card.deckType]?.[variantKey] ?? DECK_JOKER_PLATES.standard[variantKey];
    return plate?.src ?? null;
  }
  if (card.numericValue === 1) {
    if (card.deckType === 'adirondack') return ADIRONDACK_ACE_ART[card.suit] ?? null;
    if (card.deckType === 'thousand-islands') return THOUSAND_ISLANDS_ACE_ART[card.suit] ?? null;
    if (card.deckType === 'tarija') return TARIJA_ACE_ART[card.suit] ?? null;
    if (card.deckType === 'wonderland') return WONDERLAND_ACE_ART[card.suit] ?? null;
    if (card.deckType === 'euchre') return EUCHRE_ACE_ART[card.suit]?.src ?? null;
    if (card.deckType === 'spanish') return SPANISH_ACE_ART[card.suit]?.src ?? null;
    return STANDARD_ACE_ART[card.suit] ?? null;
  }
  if (card.numericValue >= 10 && card.deckType === 'spanish') {
    return SPANISH_COURT_PORTRAITS[card.suit]?.[card.numericValue]?.src ?? null;
  }
  if (card.numericValue >= 11) {
    if (card.deckType === 'adirondack') return ADIRONDACK_COURT_PORTRAITS[card.suit]?.[card.numericValue]?.src ?? null;
    if (card.deckType === 'thousand-islands') return THOUSAND_ISLANDS_COURT_PORTRAITS[card.suit]?.[card.numericValue]?.src ?? null;
    if (card.deckType === 'tarija') return TARIJA_COURT_PORTRAITS[card.suit]?.[card.numericValue]?.src ?? null;
    if (card.deckType === 'wonderland') return WONDERLAND_COURT_PORTRAITS[card.suit]?.[card.numericValue]?.src ?? null;
    if (card.deckType === 'euchre') return EUCHRE_COURT_PORTRAITS[card.suit]?.[card.numericValue]?.src ?? null;
    return FRENCH_COURT_PORTRAITS[card.suit]?.[card.numericValue]?.src ?? null;
  }
  return null;
}

/**
 * Pure front-face card plate (no 3D flip wrapper or selection chrome) shared by
 * InteractiveCard and the standalone Artwork Gallery showcase.
 */
export const CardFacePlate: React.FC<{
  card: PlayingCard;
  className?: string;
  jumboIndex?: boolean;
  faceDown?: boolean;
  compactPips?: CardPipRenderMode;
}> = ({ card, className = '', jumboIndex = false, faceDown = false, compactPips }) => {
  const offline = useOfflineParlor();
  const offlineDeckBlocked =
    !offline.isOnline &&
    offline.prefs.optedIn &&
    !offline.isDeckSavedOffline(card.deckType);
  const ink = getSuitInkColor(card);
  const { ink: suitInkHex, border: suitBorder } = getSuitHex(card);
  const isTarot = card.deckType === 'tarot';
  const isThoth = card.deckType === 'thoth';
  const isVenetia = card.deckType === 'venetia';
  const isSpanish = card.deckType === 'spanish';
  const isEuchre = card.deckType === 'euchre';
  const isAdirondack = card.deckType === 'adirondack';
  const isThousandIslands = card.deckType === 'thousand-islands';
  const isTarija = card.deckType === 'tarija';
  const isLaTigra = card.deckType === 'la-tigra';
  const isWonderland = card.deckType === 'wonderland';
  const isStandard = card.deckType === 'standard';
  const isCimarron = card.deckType === 'cimarron';
  const isJoker = Boolean(card.isJoker);
  const bautaSpec = isVenetia && !isJoker ? findBautaPlateForPlayingCard(card) : undefined;
  const looffPlateSrc = getLooffRasterPlate(card);
  const cimarronPlateSrc = getCimarronRasterPlate(card);
  const benDayPlateSrc = getBenDayRasterPlate(card);
  const mizanPlateSrc = getMizanRasterPlate(card);
  const masorahPlateSrc = getMasorahRasterPlate(card);

  const spanishBreaks =
    card.suit === 'Oros' ? 0 : card.suit === 'Copas' ? 1 : card.suit === 'Espadas' ? 2 : 3;

  const spanishCourtTitle =
    card.numericValue === 10 ? 'SOTA' : card.numericValue === 11 ? 'CABALLO' : card.numericValue === 12 ? 'REY' : null;
  const frenchCourtTitle =
    isWonderland ||
    isTarija ||
    (isAdirondack && card.numericValue >= 11) ||
    (isThousandIslands && card.numericValue >= 11)
      ? null
      : card.numericValue === 11
      ? 'JACK'
      : card.numericValue === 12
      ? 'QUEEN'
      : card.numericValue === 13
      ? 'KING'
      : null;

  const pipCoords = !isTarot && !isThoth && !isVenetia && !isSpanish && !isJoker ? PIP_LAYOUTS[card.numericValue] : undefined;
  const adkPipCoords = isAdirondack && !isJoker ? ADK_PIP_LAYOUTS[card.numericValue] ?? pipCoords : undefined;

  const euchreInkClass =
    card.suit === 'Hearts'
      ? 'text-[#A61732]'
      : card.suit === 'Diamonds'
      ? 'text-[#B54B12]'
      : card.suit === 'Clubs'
      ? 'text-[#185C4B]'
      : 'text-[#4E1E6B]';
  const tiInkClass =
    card.suit === 'Hearts'
      ? 'text-[#8E2724]'
      : card.suit === 'Diamonds'
      ? 'text-[#B85322]'
      : card.suit === 'Clubs'
      ? 'text-[#1F4240]'
      : 'text-[#1D3347]';
  const wonderlandInkClass =
    card.suit === 'Hearts' || card.suit === 'Diamonds' ? 'text-[#8C1D24]' : 'text-[#1D1A16]';
  const tarijaInkClass =
    card.suit === 'Oros'
      ? 'text-[#8A5D12]'
      : card.suit === 'Copas' || card.suit === 'Hearts'
      ? 'text-[#9B1E32]'
      : card.suit === 'Espadas' || card.suit === 'Spades'
      ? 'text-[#1B355E]'
      : card.suit === 'Bastos' || card.suit === 'Clubs'
      ? 'text-[#1B563C]'
      : 'text-[#3B2416]';
  const laTigraInkClass =
    card.suit === 'Hearts'
      ? 'text-[#C42C22]'
      : card.suit === 'Diamonds'
      ? 'text-[#C03E1F]'
      : card.suit === 'Clubs'
      ? 'text-[#166143]'
      : 'text-[#2A1812]';
  const adirondackInkClass =
    card.suit === 'Hearts' || card.suit === 'Diamonds' ? 'text-[#9E2A22]' : 'text-[#1A1714]';
  const cimarronInkClass =
    card.suit === 'Hearts'
      ? 'text-[#A62B28]'
      : card.suit === 'Diamonds'
      ? 'text-[#B84722]'
      : card.suit === 'Clubs'
      ? 'text-[#1E3F38]'
      : card.suit === 'Harlequin'
      ? 'text-[#A62B28]'
      : 'text-[#1D192B]';
  const activeInk = isAdirondack
    ? adirondackInkClass
    : isCimarron
    ? cimarronInkClass
    : isWonderland
    ? wonderlandInkClass
    : isThousandIslands
    ? tiInkClass
    : isTarija
    ? tarijaInkClass
    : isLaTigra
    ? laTigraInkClass
    : isEuchre
    ? euchreInkClass
    : ink;
  const activeInkHex = isAdirondack
    ? card.suit === 'Hearts' || card.suit === 'Diamonds'
      ? '#9E2A22'
      : '#1A1714'
    : isCimarron
    ? card.suit === 'Hearts' || card.suit === 'Harlequin'
      ? '#A62B28'
      : card.suit === 'Diamonds'
      ? '#B84722'
      : card.suit === 'Clubs'
      ? '#1E3F38'
      : '#1D192B'
    : isWonderland
    ? card.suit === 'Hearts' || card.suit === 'Diamonds'
      ? '#8C1D24'
      : '#1D1A16'
    : isThousandIslands
    ? card.suit === 'Hearts'
      ? '#8E2724'
      : card.suit === 'Diamonds'
      ? '#B85322'
      : card.suit === 'Clubs'
      ? '#1F4240'
      : '#1D3347'
    : isTarija
    ? card.suit === 'Oros'
      ? '#8A5D12'
      : card.suit === 'Copas' || card.suit === 'Hearts'
      ? '#9B1E32'
      : card.suit === 'Espadas' || card.suit === 'Spades'
      ? '#1B355E'
      : card.suit === 'Bastos' || card.suit === 'Clubs'
      ? '#1B563C'
      : '#3B2416'
    : isLaTigra
    ? card.suit === 'Hearts'
      ? '#C42C22'
      : card.suit === 'Diamonds'
      ? '#C03E1F'
      : card.suit === 'Clubs'
      ? '#166143'
      : '#2A1812'
    : isEuchre
    ? card.suit === 'Hearts'
      ? '#A61732'
      : card.suit === 'Diamonds'
      ? '#B54B12'
      : card.suit === 'Clubs'
      ? '#185C4B'
      : '#4E1E6B'
    : suitInkHex;

  const isTarot78Shell = isTarotDeck(card.deckType) || isTarot78Format(card.deckType);
  const tarotShellToken = isTarot78Shell ? getTarotSealTokens(card.deckType) : null;
  const faceGroundBg = getDeckFaceGroundColor(card.deckType);
  const isNumberCard = isProgrammaticNumberCard(card);
  const isTwoDigitRank = card.shortRank.length >= 2;

  return (
    <CardFaceHiddenContext.Provider value={faceDown}>
    <div
      aria-hidden={faceDown || undefined}
      data-card-format={isTarot78Shell ? 'tarot78' : 'standard'}
      data-deck-type={card.deckType}
      data-number-card={isNumberCard ? 'true' : undefined}
      data-joker={isJoker ? 'true' : undefined}
      data-micro-eligible={!isTarot78Shell ? 'true' : undefined}
      data-micro-card={!isTarot78Shell && compactPips === 'micro' ? 'true' : undefined}
      data-compact-pips={isNumberCard && compactPips && compactPips !== 'full' ? compactPips : undefined}
      style={
        tarotShellToken
          ? {
              backgroundColor: tarotShellToken.cardstockBg,
              borderColor: tarotShellToken.cardstockBorder,
            }
          : { backgroundColor: faceGroundBg }
      }
      className={`rr-card-face @container relative overflow-hidden rounded-[12px] border border-[#C9B794] shadow-[0_12px_28px_rgba(0,0,0,0.46)] ${className}`}
    >
      {bautaSpec ? (
        <Tarot78CardShell deckType={card.deckType} rotated={Boolean(card.reversed)}>
          <div className="relative h-full max-w-full aspect-[848/1264]">
            <BautaMajorPlate spec={bautaSpec} showLetterpress />
          </div>
        </Tarot78CardShell>
      ) : card.deckType === 'providence' ? (
        <LooffCardPlate
          card={card}
          plateSrc={looffPlateSrc}
          jumboIndex={jumboIndex}
        />
      ) : card.deckType === 'cimarron' ? (
        <CimarronCardPlate
          card={card}
          plateSrc={cimarronPlateSrc}
          jumboIndex={jumboIndex}
        />
      ) : !isJoker && card.deckType === 'ben-day' ? (
        <BenDayCardPlate
          card={card}
          plateSrc={benDayPlateSrc}
          jumboIndex={jumboIndex}
        />
      ) : !isJoker && card.deckType === 'mizan' ? (
        <MizanCardPlate
          card={card}
          plateSrc={mizanPlateSrc}
          jumboIndex={jumboIndex}
        />
      ) : !isJoker && card.deckType === 'masorah' ? (
        <MasorahCardPlate
          card={card}
          plateSrc={masorahPlateSrc}
          jumboIndex={jumboIndex}
        />
      ) : isTarot78Shell ? (
        <Tarot78CardShell deckType={card.deckType}>
          <div className="flex h-full w-full flex-col justify-between px-[7px] @[200px]:px-[9px]">
            {isJoker ? (
              <div className="relative mx-auto h-full max-w-full aspect-[848/1264]">
                <JokerCardFace card={card} />
              </div>
            ) : isTarot ? (
              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#9E7835]/65 bg-[#F6EFE0] px-2 py-1.5 @[200px]:px-2.5 @[200px]:py-2 text-center">
                <PaperStockTint />
                <OrnateCornerFlourishes stroke="#9E7835" opacity={0.55} />

                <div className="relative z-10 flex items-center justify-center gap-1.5 pb-1 leading-none">
                  <span aria-hidden="true" className="h-px w-4 @[200px]:w-5 bg-[#B0873D]/60" />
                  <span
                    className={`font-display font-bold text-[#5C4118] tabular-nums ${
                      jumboIndex
                        ? 'text-[13.5px] tracking-[0.16em]'
                        : 'text-[11px] @[200px]:text-[13.5px] tracking-[0.2em]'
                    }`}
                  >
                    {card.shortRank}
                  </span>
                  <span aria-hidden="true" className="h-px w-4 @[200px]:w-5 bg-[#B0873D]/60" />
                </div>

                <div className="relative z-10 flex-1 min-h-0">
                  <TarotIllustration card={card} />
                </div>

                <div className="relative z-10 mt-1 flex min-h-[30px] @[200px]:min-h-[38px] flex-col justify-center border-t border-[#B0873D]/48 pt-1 pb-[1px]">
                  <p
                    className={`font-display font-bold uppercase tracking-[0.055em] leading-[1.15] text-[#1E1913] ${
                      jumboIndex
                        ? 'text-[11.5px]'
                        : 'text-[10px] sm:text-[10.5px] @[200px]:text-[13px]'
                    }`}
                  >
                    {card.name}
                  </p>
                  <p
                    className={`mt-[2px] font-display font-semibold uppercase tracking-[0.18em] text-[#7A561A] ${
                      jumboIndex
                        ? 'text-[8.5px]'
                        : 'text-[8px] @[200px]:text-[9.5px]'
                    }`}
                  >
                    {card.reversed ? 'Reversed' : card.isMajorArcana ? 'Major Arcana' : card.suit}
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#B8964A]/80 bg-[#F5EDE0] p-[2px]">
                <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[5px] border border-[#B8964A]/45 bg-[#F5EDE0] px-1.5 py-1 @[200px]:px-2 @[200px]:py-1.5 text-center">
                  <PaperStockTint />

                  {card.isMajorArcana ? (
                    <div className="relative z-20 flex items-center justify-center gap-1.5 pb-1 leading-none">
                      <span aria-hidden="true" className="h-px w-3.5 @[200px]:w-4.5 bg-[#B8964A]/65" />
                      <span
                        className={`font-display font-bold text-[#4F3914] tabular-nums ${
                          jumboIndex
                            ? 'text-[13.5px] tracking-[0.16em]'
                            : 'text-[11px] @[200px]:text-[13.5px] tracking-[0.2em]'
                        }`}
                      >
                        {card.shortRank}
                      </span>
                      <span aria-hidden="true" className="h-px w-3.5 @[200px]:w-4.5 bg-[#B8964A]/65" />
                      {card.esotericGlyphId && (
                        <span className="absolute right-0 top-0 text-[#8F6F2C]" aria-hidden="true">
                          <ThothEsotericGlyph glyphId={card.esotericGlyphId} className="h-3 w-3 @[200px]:h-3.5 @[200px]:w-3.5" />
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="relative z-20 flex items-center justify-between pb-1 leading-none">
                      <div className="flex items-center gap-1">
                        <span
                          className={`font-display font-bold tracking-[-0.02em] text-[#1A1511] tabular-nums ${
                            jumboIndex
                              ? 'text-[15px] leading-none'
                              : 'text-[11.5px] @[200px]:text-[14px]'
                          }`}
                        >
                          {card.shortRank}
                        </span>
                        <ThothSuitGlyph
                          suit={card.suit}
                          className={jumboIndex ? 'h-[15px] w-[15px] shrink-0' : 'h-3 w-3 @[200px]:h-3.5 @[200px]:w-3.5 shrink-0'}
                          strokeWidth={1.65}
                        />
                      </div>
                      {card.esotericGlyphId && (
                        <span className="text-[#8F6F2C]" aria-hidden="true">
                          <ThothEsotericGlyph glyphId={card.esotericGlyphId} className="h-3 w-3 @[200px]:h-3.5 @[200px]:w-3.5" />
                        </span>
                      )}
                    </div>
                  )}

                  <div className="relative z-10 isolate flex-1 min-h-0 overflow-hidden rounded-[2px] border border-[#B8964A]/55">
                    <ThothIllustration
                      suit={card.suit}
                      rankValue={card.numericValue}
                      isMajorArcana={Boolean(card.isMajorArcana)}
                      esotericTitle={card.esotericTitle}
                    />
                  </div>

                  <div className="relative z-10 mt-1 flex min-h-[29px] @[200px]:min-h-[36px] flex-col justify-center border-t border-[#B8964A]/50 pt-1 pb-[1px]">
                    <p
                      className={`font-display font-bold uppercase tracking-[0.055em] leading-[1.12] text-[#1A1511] ${
                        jumboIndex
                          ? 'text-[11px]'
                          : 'text-[9.5px] sm:text-[10px] @[200px]:text-[12.5px]'
                      }`}
                    >
                      {card.name}
                    </p>
                    <p
                      className={`mt-[2px] font-display font-semibold uppercase tracking-[0.18em] text-[#7A561A] ${
                        jumboIndex
                          ? 'text-[8.5px]'
                          : 'text-[7.5px] @[200px]:text-[9px]'
                      }`}
                    >
                      {card.reversed ? 'Reversed' : card.isMajorArcana ? 'Major Arcana' : card.suit}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Tarot78CardShell>
      ) : (
      <div className="rr-card-inner-pad flex h-full w-full flex-col justify-between p-[7px] @[200px]:p-[9px]">
        {isJoker ? (
          <JokerCardFace card={card} />
        ) : isTarot ? (
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#9E7835]/65 bg-[#F6EFE0] px-2 py-1.5 @[200px]:px-2.5 @[200px]:py-2 text-center">
            <PaperStockTint />
            <OrnateCornerFlourishes stroke="#9E7835" opacity={0.55} />

            {/* Engraved Top Roman Numeral Header */}
            <div className="relative z-10 flex items-center justify-center gap-1.5 pb-1 leading-none">
              <span aria-hidden="true" className="h-px w-4 @[200px]:w-5 bg-[#B0873D]/60" />
              <span
                className={`font-display font-bold text-[#5C4118] tabular-nums ${
                  jumboIndex
                    ? 'text-[13.5px] tracking-[0.16em]'
                    : 'text-[11px] @[200px]:text-[13.5px] tracking-[0.2em]'
                }`}
              >
                {card.shortRank}
              </span>
              <span aria-hidden="true" className="h-px w-4 @[200px]:w-5 bg-[#B0873D]/60" />
            </div>

            {/* Full-bleed woodcut illustration plate */}
            <div className="relative z-10 flex-1 min-h-0">
              <TarotIllustration card={card} />
            </div>

            {/* Printed antique letterpress nameplate */}
            <div className="relative z-10 mt-1 flex min-h-[30px] @[200px]:min-h-[38px] flex-col justify-center border-t border-[#B0873D]/48 pt-1 pb-[1px]">
              <p
                className={`font-display font-bold uppercase tracking-[0.055em] leading-[1.15] text-[#1E1913] ${
                  jumboIndex
                    ? 'text-[11.5px]'
                    : 'text-[10px] sm:text-[10.5px] @[200px]:text-[13px]'
                }`}
              >
                {card.name}
              </p>
              <p
                className={`mt-[2px] font-display font-semibold uppercase tracking-[0.18em] text-[#7A561A] ${
                  jumboIndex
                    ? 'text-[8.5px]'
                    : 'text-[8px] @[200px]:text-[9.5px]'
                }`}
              >
                {card.reversed ? 'Reversed' : card.isMajorArcana ? 'Major Arcana' : card.suit}
              </p>
            </div>
          </div>
        ) : isThoth ? (
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#B8964A]/80 bg-[#F5EDE0] p-[2px]">
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[5px] border border-[#B8964A]/45 bg-[#F5EDE0] px-1.5 py-1 @[200px]:px-2 @[200px]:py-1.5 text-center">
              <PaperStockTint />

              {/* Top antique-brass header with crisp playing-scale indices & esoteric margin glyph */}
              {card.isMajorArcana ? (
                <div className="relative z-20 flex items-center justify-center gap-1.5 pb-1 leading-none">
                  <span aria-hidden="true" className="h-px w-3.5 @[200px]:w-4.5 bg-[#B8964A]/65" />
                  <span
                    className={`font-display font-bold text-[#4F3914] tabular-nums ${
                      jumboIndex
                        ? 'text-[13.5px] tracking-[0.16em]'
                        : 'text-[11px] @[200px]:text-[13.5px] tracking-[0.2em]'
                    }`}
                  >
                    {card.shortRank}
                  </span>
                  <span aria-hidden="true" className="h-px w-3.5 @[200px]:w-4.5 bg-[#B8964A]/65" />
                  {card.esotericGlyphId && (
                    <span className="absolute right-0 top-0 text-[#8F6F2C]" aria-hidden="true">
                      <ThothEsotericGlyph glyphId={card.esotericGlyphId} className="h-3 w-3 @[200px]:h-3.5 @[200px]:w-3.5" />
                    </span>
                  )}
                </div>
              ) : (
                <div className="relative z-20 flex items-center justify-between pb-1 leading-none">
                  <div className="flex items-center gap-1">
                    <span
                      className={`font-display font-bold tracking-[-0.02em] text-[#1A1511] tabular-nums ${
                        jumboIndex
                          ? 'text-[15px] leading-none'
                          : 'text-[11.5px] @[200px]:text-[14px]'
                      }`}
                    >
                      {card.shortRank}
                    </span>
                    <ThothSuitGlyph
                      suit={card.suit}
                      className={jumboIndex ? 'h-[15px] w-[15px] shrink-0' : 'h-3 w-3 @[200px]:h-3.5 @[200px]:w-3.5 shrink-0'}
                      strokeWidth={1.65}
                    />
                  </div>
                  {card.esotericGlyphId && (
                    <span className="text-[#8F6F2C]" aria-hidden="true">
                      <ThothEsotericGlyph glyphId={card.esotericGlyphId} className="h-3 w-3 @[200px]:h-3.5 @[200px]:w-3.5" />
                    </span>
                  )}
                </div>
              )}

              {/* Lithograph artwork frame */}
              <div className="relative z-10 isolate flex-1 min-h-0 overflow-hidden rounded-[2px] border border-[#B8964A]/55">
                <ThothIllustration
                  suit={card.suit}
                  rankValue={card.numericValue}
                  isMajorArcana={Boolean(card.isMajorArcana)}
                  esotericTitle={card.esotericTitle}
                />
              </div>

              {/* Refined parlor serif nameplate */}
              <div className="relative z-10 mt-1 flex min-h-[29px] @[200px]:min-h-[36px] flex-col justify-center border-t border-[#B8964A]/50 pt-1 pb-[1px]">
                <p
                  className={`font-display font-bold uppercase tracking-[0.055em] leading-[1.12] text-[#1A1511] ${
                    jumboIndex
                      ? 'text-[11px]'
                      : 'text-[9.5px] sm:text-[10px] @[200px]:text-[12.5px]'
                  }`}
                >
                  {card.name}
                </p>
                <p
                  className={`mt-[2px] font-display font-semibold uppercase tracking-[0.18em] text-[#7A561A] ${
                    jumboIndex
                      ? 'text-[8.5px]'
                      : 'text-[7.5px] @[200px]:text-[9px]'
                  }`}
                >
                  {card.reversed ? 'Reversed' : card.isMajorArcana ? 'Major Arcana' : card.suit}
                </p>
              </div>
            </div>
          </div>
        ) : isSpanish ? (
          <div className="relative h-full w-full">
            {/* Inner card face with overflow-hidden so la pinta breaks on the outer border are NEVER clipped */}
            <div
              data-deck-framework="5-layer"
              className="rr-spanish-inner-shell relative flex h-full flex-col justify-between overflow-hidden rounded-[7px] border-[2px] border-[#3C2F23]/78 bg-[#F6EFE0] px-1.5 py-1.5 @[200px]:px-2 @[200px]:py-2"
            >
              <PaperStockTint />
              <MajoOuterChrome
                variant={card.numericValue >= 10 ? 'court' : card.numericValue === 1 ? 'ace' : 'pip'}
              />

              {/* Clean Integrated Spanish Header (Numeral + Miniature Suit Seal, or Jumbo Gameplay Index) */}
              <div className="rr-compact-index-header relative z-10 flex items-center justify-between px-0.5 leading-none">
                {jumboIndex ? (
                  <div className="rr-compact-index-group flex items-center gap-1 pb-0.5">
                    <span
                      data-two-digit={isTwoDigitRank ? 'true' : undefined}
                      className={`rr-compact-rank font-display text-[25px] font-bold tracking-[-0.04em] leading-none tabular-nums ${ink}`}
                    >
                      {card.shortRank}
                    </span>
                    <SpanishSuitGlyph suit={card.suit} className="rr-compact-suit h-[20px] w-[20px] shrink-0" />
                  </div>
                ) : (
                  <div className="rr-compact-index-group flex items-center gap-1">
                    <span
                      data-two-digit={isTwoDigitRank ? 'true' : undefined}
                      className={`rr-compact-rank font-display text-[14.5px] @[200px]:text-[18px] font-bold tabular-nums ${ink}`}
                    >
                      {card.shortRank}
                    </span>
                    <SpanishSuitGlyph suit={card.suit} className="rr-compact-suit h-3.5 w-3.5 @[200px]:h-[18px] @[200px]:w-[18px]" />
                  </div>
                )}
                <span
                  className={`rr-spanish-suit-word font-display font-bold uppercase tracking-[0.14em] ${
                    jumboIndex
                      ? 'text-[9.5px]'
                      : 'text-[8.5px] @[200px]:text-[10.5px]'
                  }`}
                  style={{ color: suitInkHex }}
                >
                  {card.suit}
                </span>
              </div>

              {/* Artwork or Pip Field */}
              <div className="relative z-10 my-1 flex-1 min-h-0">
                {offlineDeckBlocked ? (
                  <div className="relative h-full w-full overflow-hidden rounded-[4px]">
                    <OfflineFallbackPlate compact />
                  </div>
                ) : card.numericValue >= 10 ? (
                  <SpanishCourtMedallion card={card} />
                ) : (
                  <SpanishPipField suit={card.suit} value={card.numericValue} />
                )}
              </div>

              {/* Dedicated printed cartouche footer (court name for 10–12, inverted index for 1–9) */}
              {spanishCourtTitle ? (
                <div className="rr-spanish-court-footer relative z-10 grid grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-1 border-t border-[#B0873D]/48 px-0.5 pt-1 leading-none">
                  <span
                    className={`justify-self-start font-display font-bold tabular-nums ${ink} ${
                      jumboIndex ? 'text-[14px]' : 'text-[11.5px] @[200px]:text-[14.5px]'
                    }`}
                  >
                    {card.shortRank}
                  </span>
                  <span
                    className={`rr-spanish-court-title font-display font-bold text-center ${
                      jumboIndex ? 'text-[9px] tracking-[0.16em]' : 'text-[9px] @[200px]:text-[11px] tracking-[0.2em]'
                    }`}
                    style={{ color: suitInkHex }}
                  >
                    {spanishCourtTitle}
                  </span>
                  <SpanishSuitGlyph
                    suit={card.suit}
                    className={`justify-self-end ${
                      jumboIndex ? 'h-[15px] w-[15px]' : 'h-3.5 w-3.5 @[200px]:h-4 @[200px]:w-4'
                    }`}
                  />
                </div>
              ) : (
                <div className="rr-compact-index-footer relative z-10 flex items-center justify-between px-0.5 leading-none rotate-180">
                  {jumboIndex ? (
                    <div className="rr-compact-index-group flex items-center gap-1">
                      <span
                        data-two-digit={isTwoDigitRank ? 'true' : undefined}
                        className={`rr-compact-rank font-display text-[21px] font-bold tracking-[-0.04em] leading-none tabular-nums ${ink}`}
                      >
                        {card.shortRank}
                      </span>
                      <SpanishSuitGlyph suit={card.suit} className="rr-compact-suit h-[17px] w-[17px] shrink-0" />
                    </div>
                  ) : (
                    <div className="rr-compact-index-group flex items-center gap-1">
                      <span
                        data-two-digit={isTwoDigitRank ? 'true' : undefined}
                        className={`rr-compact-rank font-display text-[14.5px] @[200px]:text-[18px] font-bold tabular-nums ${ink}`}
                      >
                        {card.shortRank}
                      </span>
                      <SpanishSuitGlyph suit={card.suit} className="rr-compact-suit h-3.5 w-3.5 @[200px]:h-[18px] @[200px]:w-[18px]" />
                    </div>
                  )}
                  <span
                    className={`rr-spanish-suit-word font-display font-bold uppercase tracking-[0.14em] ${
                      jumboIndex ? 'text-[9.5px]' : 'text-[8.5px] @[200px]:text-[10.5px]'
                    }`}
                    style={{ color: suitInkHex }}
                  >
                    {card.suit}
                  </span>
                </div>
              )}
              <MajoSheenOverlay />
            </div>

            {/* Authentic Iberian 'la pinta' border breaks rendered ABOVE overflow-hidden (0 Oros, 1 Copas, 2 Espadas, 3 Bastos) */}
            {spanishBreaks > 0 && (
              <>
                <div
                  aria-hidden="true"
                  data-pinta-breaks={spanishBreaks}
                  className="pointer-events-none absolute top-0 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3"
                >
                  {Array.from({ length: spanishBreaks }).map((_, i) => (
                    <span key={i} className="block h-[3px] w-4 bg-[#F6EFE0]" />
                  ))}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3"
                >
                  {Array.from({ length: spanishBreaks }).map((_, i) => (
                    <span key={i} className="block h-[3px] w-4 bg-[#F6EFE0]" />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          /* Standard 52, Adirondack Euchre 24, Thousand Islands 52, Tarija Baraja 48, La Tigra 52 & Bespoke Euchre 24 */
          <div
            data-deck-framework={isStandard || isEuchre ? '5-layer' : undefined}
            className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[7px] border ${
              isWonderland
                ? 'bg-[#F5EED8] ring-1 ring-inset ring-[#B68B37]/42'
                : isAdirondack
                ? 'bg-[#F3ECD6]'
                : isLaTigra
                ? 'bg-[#F5EFE0]'
                : isTarija
                ? 'bg-[#F0E3C6] ring-1 ring-inset ring-[#B68B37]/40'
                : isThousandIslands
                ? 'bg-[#F4EDE0]'
                : 'bg-[#F6EFE0]'
            } ${
              isWonderland
                ? 'border-[#2B251F]/62'
                : isAdirondack
                ? 'border-[#1A1714]/68'
                : isThousandIslands
                ? 'border-[#1D3347]/56'
                : isTarija
                ? 'border-[#4A2F1E]/62'
                : isLaTigra
                ? 'border-[#2A1812]/58'
                : isEuchre
                ? 'border-[#3B1845]/62'
                : 'border-[#9E7835]/52'
            }`}
          >
            <PaperStockTint className="z-20" />
            {!isAdirondack && !isThousandIslands && (
              <OrnateCornerFlourishes
                stroke={
                  isWonderland
                    ? '#B68B37'
                    : isTarija
                    ? '#9A722A'
                    : isLaTigra
                    ? '#C49234'
                    : isEuchre
                    ? '#5B2B6A'
                    : '#9E7835'
                }
                opacity={isWonderland ? 0.56 : isTarija ? 0.58 : isLaTigra ? 0.62 : isEuchre ? 0.56 : 0.45}
              />
            )}

            {isAdirondack ? (
              <>
                {/* Unified edge-to-edge Barkeater inner linocut frame across Aces, Courts & 9-10 Pips */}
                <div
                  className="rr-adk-frame relative mx-[6px] my-[6px] @[200px]:mx-[8px] @[200px]:my-[8px] flex-1 min-h-0 rounded-[5px] border"
                  style={{ borderColor: 'rgba(26,23,20,0.56)' }}
                >
                  {offlineDeckBlocked ? (
                    <div className="relative h-full w-full overflow-hidden rounded-[4px]">
                      <OfflineFallbackPlate compact />
                    </div>
                  ) : card.numericValue === 1 ? (
                    <AceCenterpiece card={card} />
                  ) : card.numericValue >= 11 ? (
                    <CourtMedallion card={card} />
                  ) : adkPipCoords ? (
                    <div className="relative h-full w-full overflow-hidden rounded-[4px]">
                      <div className="rr-pip-cluster absolute inset-0">
                        <AdirondackPipFrame suit={card.suit} />
                        {adkPipCoords.map(([x, y, inv], idx) => (
                          <div
                            key={idx}
                            aria-hidden="true"
                            className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                              inv ? 'rotate-180' : ''
                            }`}
                            style={{ left: `${x}%`, top: `${y}%` }}
                          >
                            <AdirondackSuitGlyph
                              suit={card.suit}
                              className="h-[22px] w-[22px] sm:h-[25px] sm:w-[25px] @[200px]:h-[34px] @[200px]:w-[34px] @[280px]:h-[45px] @[280px]:w-[45px]"
                            />
                          </div>
                        ))}
                      </div>
                      <div
                        aria-hidden="true"
                        className="rr-pip-compact-emblem pointer-events-none absolute inset-0 items-center justify-center"
                      >
                        <AdirondackSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Per-Deck Carved Corner-Index Cartouche Layer (live vector overlay, never baked into raster art) */}
                <AdirondackCornerIndexCartouche
                  card={card}
                  activeInk={activeInk}
                  jumboIndex={jumboIndex}
                />
                <AdirondackCornerIndexCartouche
                  card={card}
                  activeInk={activeInk}
                  jumboIndex={jumboIndex}
                  mirrored
                />
              </>
            ) : isThousandIslands ? (
              <>
                {/* Unified edge-to-edge River Rat nautical chart inner frame across Aces, 2–10 Pips & Courts */}
                <div
                  className={`rr-ti-frame ${TI_INNER_SLATE_FRAME_CLASS}`}
                  style={{ borderColor: TI_INNER_SLATE_COLOR }}
                >
                  {offlineDeckBlocked ? (
                    <div className="relative h-full w-full overflow-hidden rounded-[4px]">
                      <OfflineFallbackPlate compact />
                    </div>
                  ) : card.numericValue === 1 ? (
                    <AceCenterpiece card={card} />
                  ) : card.numericValue >= 11 ? (
                    <CourtMedallion card={card} />
                  ) : pipCoords ? (
                    <div className="relative h-full w-full overflow-hidden rounded-[4px] bg-[#F4EDE0]">
                      <ThousandIslandsPaperGrain />
                      <div className="rr-pip-cluster absolute inset-0">
                        {(TI_PIP_LAYOUTS[card.numericValue] ?? pipCoords).map(([x, y, inv], idx) => (
                          <div
                            key={idx}
                            aria-hidden="true"
                            className="absolute -translate-x-1/2 -translate-y-1/2"
                            style={{
                              left: `${x}%`,
                              top: `${y}%`,
                              transformOrigin: 'center',
                              transform: inv ? 'rotate(180deg)' : undefined,
                            }}
                          >
                            <ThousandIslandsPipGlyph
                              suit={card.suit}
                              className={
                                card.numericValue >= 9
                                  ? 'h-[18px] w-[18px] @[140px]:h-[29px] @[140px]:w-[29px] @[200px]:h-[40px] @[200px]:w-[40px] @[280px]:h-[49px] @[280px]:w-[49px]'
                                  : card.numericValue >= 7
                                  ? 'h-[19px] w-[19px] @[140px]:h-[32px] @[140px]:w-[32px] @[200px]:h-[43px] @[200px]:w-[43px] @[280px]:h-[54px] @[280px]:w-[54px]'
                                  : card.numericValue >= 4
                                  ? 'h-[21px] w-[21px] @[140px]:h-[36px] @[140px]:w-[36px] @[200px]:h-[50px] @[200px]:w-[50px] @[280px]:h-[64px] @[280px]:w-[64px]'
                                  : 'h-[25px] w-[25px] @[140px]:h-[42px] @[140px]:w-[42px] @[200px]:h-[56px] @[200px]:w-[56px] @[280px]:h-[72px] @[280px]:w-[72px]'
                              }
                            />
                          </div>
                        ))}
                        {/* Subtle maple-leaf corner ornament exclusively on 10s (non-index corners, clear of pips) */}
                        {card.numericValue === 10 && (
                          <>
                            <ThousandIslandsCornerMapleSprig
                              suit={card.suit}
                              className="pointer-events-none absolute right-[8px] top-[8px] h-[9px] w-[9px] @[140px]:right-[10px] @[140px]:top-[10px] @[140px]:h-[12px] @[140px]:w-[12px] @[200px]:right-[12px] @[200px]:top-[12px] @[200px]:h-[15px] @[200px]:w-[15px]"
                            />
                            <ThousandIslandsCornerMapleSprig
                              suit={card.suit}
                              className="pointer-events-none absolute bottom-[8px] left-[8px] h-[9px] w-[9px] @[140px]:bottom-[10px] @[140px]:left-[10px] @[140px]:h-[12px] @[140px]:w-[12px] @[200px]:bottom-[12px] @[200px]:left-[12px] @[200px]:h-[15px] @[200px]:w-[15px]"
                              style={{ transform: 'rotate(180deg)', transformOrigin: 'center' }}
                            />
                          </>
                        )}
                      </div>
                      <div
                        aria-hidden="true"
                        className="rr-pip-compact-emblem pointer-events-none absolute inset-0 items-center justify-center"
                      >
                        <ThousandIslandsPipGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
                      </div>
                    </div>
                  ) : null}
                  <ThousandIslandsInnerFrameChrome />
                </div>

                {/* Live vector Radial Nautical Cutout Corner-Index Layer (top-left & mirrored bottom-right) */}
                <ThousandIslandsRadialCornerIndex
                  card={card}
                  activeInk={activeInk}
                  jumboIndex={jumboIndex}
                />
                <ThousandIslandsRadialCornerIndex
                  card={card}
                  activeInk={activeInk}
                  jumboIndex={jumboIndex}
                  mirrored
                />
              </>
            ) : (
              <>
                {/* Top-Left Engraved Index (compact classic, container-scaled desktop, or side-by-side jumbo index for gameplay) */}
                <div className={`rr-compact-index-header relative z-10 flex items-center justify-between px-1.5 @[200px]:px-2 pt-1 @[200px]:pt-1.5 leading-none ${activeInk}`}>
              {jumboIndex ? (
                <div className="rr-compact-index-group flex items-center gap-[3px] pb-0.5">
                  <span
                    data-two-digit={isTwoDigitRank ? 'true' : undefined}
                    className={`rr-compact-rank font-display text-[26px] font-bold leading-none tabular-nums ${
                      isTwoDigitRank ? 'tracking-[-0.08em]' : 'tracking-[-0.04em]'
                    }`}
                  >
                    {card.shortRank}
                  </span>
                  {isWonderland ? (
                    <WonderlandSuitGlyph suit={card.suit} compact className="rr-compact-suit h-[22px] w-[22px] shrink-0" />
                  ) : isAdirondack ? (
                    <AdirondackSuitGlyph suit={card.suit} className="rr-compact-suit h-[22px] w-[22px] shrink-0" />
                  ) : isThousandIslands ? (
                    <ThousandIslandsSuitGlyph suit={card.suit} className="rr-compact-suit h-[22px] w-[22px] shrink-0" />
                  ) : isTarija ? (
                    <TarijaSuitGlyph suit={card.suit} compact className="rr-compact-suit h-[22px] w-[22px] shrink-0" />
                  ) : isLaTigra ? (
                    <LaTigraSuitGlyph suit={card.suit} className="rr-compact-suit h-[22px] w-[22px] shrink-0" />
                  ) : isEuchre ? (
                    <EuchreSuitGlyph suit={card.suit} className="rr-compact-suit h-[22px] w-[22px] shrink-0" />
                  ) : (
                    <FrenchSuitGlyph suit={card.suit} className="rr-compact-suit h-[22px] w-[22px] shrink-0" />
                  )}
                </div>
              ) : (
                <div className="rr-compact-index-group flex flex-col items-center gap-[1px] @[200px]:gap-[2px]">
                  <span
                    data-two-digit={isTwoDigitRank ? 'true' : undefined}
                    className={`rr-compact-rank font-display text-[15.5px] sm:text-[16.5px] @[200px]:text-[20px] font-bold tabular-nums ${
                      isTwoDigitRank ? 'tracking-[-0.09em]' : 'tracking-tight'
                    }`}
                  >
                    {card.shortRank}
                  </span>
                  {isWonderland ? (
                    <WonderlandSuitGlyph suit={card.suit} compact className="rr-compact-suit h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]" />
                  ) : isAdirondack ? (
                    <AdirondackSuitGlyph suit={card.suit} className="rr-compact-suit h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]" />
                  ) : isThousandIslands ? (
                    <ThousandIslandsSuitGlyph suit={card.suit} className="rr-compact-suit h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]" />
                  ) : isTarija ? (
                    <TarijaSuitGlyph suit={card.suit} compact className="rr-compact-suit h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]" />
                  ) : isLaTigra ? (
                    <LaTigraSuitGlyph suit={card.suit} className="rr-compact-suit h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]" />
                  ) : isEuchre ? (
                    <EuchreSuitGlyph suit={card.suit} className="rr-compact-suit h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]" />
                  ) : (
                    <FrenchSuitGlyph suit={card.suit} className="rr-compact-suit h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]" />
                  )}
                </div>
              )}
              {frenchCourtTitle && !jumboIndex && (
                <span
                  className="pt-0.5 font-display text-[8px] @[200px]:text-[10px] font-bold uppercase tracking-[0.16em] opacity-85"
                  style={{ color: activeInkHex }}
                >
                  {isAdirondack
                    ? `${card.suit} · ADK`
                    : isThousandIslands
                    ? `${card.suit} · Mille-Îles`
                    : isTarija
                    ? `${card.suit} · Chapaco`
                    : isLaTigra
                    ? `${card.suit} · La Tigra`
                    : isEuchre
                    ? `${card.suit} · Euchre`
                    : card.suit}
                </span>
              )}
            </div>

            {/* Center Artwork Field */}
            <div
              className={`${isNumberCard ? 'rr-compact-pip-field ' : ''}relative ${jumboIndex ? 'mx-[12px]' : 'mx-[21px] sm:mx-[23px] @[200px]:mx-[28px]'} my-[2px] flex-1 min-h-0 ${
                card.numericValue <= 10 || isWonderland || isTarija || (isThousandIslands && card.numericValue === 13) || (isAdirondack && (card.numericValue === 13 || card.numericValue === 12)) ? 'rounded-[5px] border' : ''
              }`}
              style={
                card.numericValue <= 10 || isWonderland || isTarija || (isThousandIslands && card.numericValue === 13) || (isAdirondack && (card.numericValue === 13 || card.numericValue === 12))
                  ? {
                      borderColor: isTarija
                        ? 'rgba(74,47,30,0.56)'
                        : isWonderland
                        ? 'rgba(43,37,31,0.48)'
                        : isAdirondack
                        ? 'rgba(26,23,20,0.56)'
                        : isThousandIslands || isLaTigra
                        ? suitBorder
                        : isEuchre
                        ? card.numericValue === 1
                          ? 'rgba(59,24,69,0.36)'
                          : 'rgba(59,24,69,0.44)'
                        : suitBorder,
                    }
                  : undefined
              }
            >
              {offlineDeckBlocked ? (
                <div className="relative h-full w-full overflow-hidden rounded-[4px]">
                  <OfflineFallbackPlate compact />
                </div>
              ) : card.numericValue === 1 ? (
                <AceCenterpiece card={card} />
              ) : (isTarija ? card.numericValue >= 10 : card.numericValue >= 11) ? (
                <CourtMedallion card={card} />
              ) : pipCoords ? (
                <div className="relative h-full w-full overflow-hidden rounded-[4px]">
                  <div className="rr-pip-cluster absolute inset-0">
                    {isWonderland ? (
                      <WonderlandPipFrame suit={card.suit} />
                    ) : isTarija ? (
                      <TarijaPipFrame suit={card.suit} />
                    ) : (
                      <MinorCardWatermark
                        variant={
                          isAdirondack
                            ? 'adirondack'
                            : isThousandIslands
                            ? 'thousand-islands'
                            : isLaTigra
                            ? 'la-tigra'
                            : isEuchre
                            ? 'euchre'
                            : 'french'
                        }
                        suit={card.suit}
                      />
                    )}
                    {isStandard && <EmeraldFiligreeInnerFrameChrome variant="pip" />}
                    {isEuchre && <VictoriaInnerFrameChrome variant="pip" />}
                    {pipCoords.map(([x, y, inv], idx) => (
                      <div
                        key={idx}
                        aria-hidden="true"
                        className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                          inv ? 'rotate-180' : ''
                        }`}
                        style={{ left: `${x}%`, top: `${y}%` }}
                      >
                        {isWonderland ? (
                          <WonderlandSuitGlyph
                            suit={card.suit}
                            className={
                              card.numericValue >= 8
                                ? 'h-[21px] w-[21px] sm:h-[24px] sm:w-[24px] @[200px]:h-[33px] @[200px]:w-[33px] @[280px]:h-[47px] @[280px]:w-[47px]'
                                : 'h-[25px] w-[25px] sm:h-[29px] sm:w-[29px] @[200px]:h-[40px] @[200px]:w-[40px] @[280px]:h-[55px] @[280px]:w-[55px]'
                            }
                          />
                        ) : isAdirondack ? (
                          <AdirondackSuitGlyph
                            suit={card.suit}
                            className={
                              card.numericValue >= 8
                                ? 'h-[21px] w-[21px] sm:h-[24px] sm:w-[24px] @[200px]:h-[30px] @[200px]:w-[30px]'
                                : 'h-[25px] w-[25px] sm:h-[30px] sm:w-[30px] @[200px]:h-[36px] @[200px]:w-[36px]'
                            }
                          />
                        ) : isThousandIslands ? (
                          <ThousandIslandsSuitGlyph
                            suit={card.suit}
                            className={
                              card.numericValue >= 8
                                ? 'h-[21px] w-[21px] sm:h-[24px] sm:w-[24px] @[200px]:h-[30px] @[200px]:w-[30px]'
                                : 'h-[25px] w-[25px] sm:h-[30px] sm:w-[30px] @[200px]:h-[36px] @[200px]:w-[36px]'
                            }
                          />
                        ) : isTarija ? (
                          <TarijaSuitGlyph
                            suit={card.suit}
                            className={
                              card.numericValue >= 8
                                ? 'h-[22px] w-[22px] sm:h-[25px] sm:w-[25px] @[200px]:h-[34px] @[200px]:w-[34px] @[280px]:h-[48px] @[280px]:w-[48px]'
                                : 'h-[26px] w-[26px] sm:h-[30px] sm:w-[30px] @[200px]:h-[41px] @[200px]:w-[41px] @[280px]:h-[56px] @[280px]:w-[56px]'
                            }
                          />
                        ) : isLaTigra ? (
                          <LaTigraSuitGlyph
                            suit={card.suit}
                            className={
                              card.numericValue >= 8
                                ? 'h-[21px] w-[21px] sm:h-[24px] sm:w-[24px] @[200px]:h-[30px] @[200px]:w-[30px]'
                                : 'h-[25px] w-[25px] sm:h-[30px] sm:w-[30px] @[200px]:h-[36px] @[200px]:w-[36px]'
                            }
                          />
                        ) : isEuchre ? (
                          <EuchreSuitGlyph
                            suit={card.suit}
                            className={
                              card.numericValue >= 8
                                ? 'h-[21px] w-[21px] sm:h-[24px] sm:w-[24px] @[200px]:h-[30px] @[200px]:w-[30px]'
                                : 'h-[25px] w-[25px] sm:h-[30px] sm:w-[30px] @[200px]:h-[36px] @[200px]:w-[36px]'
                            }
                          />
                        ) : (
                          <FrenchSuitGlyph
                            suit={card.suit}
                            className={
                              card.numericValue >= 8
                                ? 'h-[21px] w-[21px] sm:h-[24px] sm:w-[24px] @[200px]:h-[30px] @[200px]:w-[30px]'
                                : 'h-[25px] w-[25px] sm:h-[30px] sm:w-[30px] @[200px]:h-[36px] @[200px]:w-[36px]'
                            }
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <div
                    aria-hidden="true"
                    className="rr-pip-compact-emblem pointer-events-none absolute inset-0 items-center justify-center"
                  >
                    {isWonderland ? (
                      <WonderlandSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
                    ) : isAdirondack ? (
                      <AdirondackSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
                    ) : isThousandIslands ? (
                      <ThousandIslandsSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
                    ) : isTarija ? (
                      <TarijaSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
                    ) : isLaTigra ? (
                      <LaTigraSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
                    ) : isEuchre ? (
                      <EuchreSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
                    ) : (
                      <FrenchSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Bottom Footer — Dedicated printed ribbon for Courts with matched lower index, mirrored index for Ace/Pips */}
            {frenchCourtTitle ? (
              <div className="rr-court-footer relative z-10 grid grid-cols-[minmax(4px,1fr)_auto_minmax(max-content,1fr)] items-end gap-1.5 px-1.5 @[200px]:px-2 pb-1 @[200px]:pb-1.5 leading-none">
                <span
                  className="rr-court-footer-rule h-px w-full mb-1.5"
                  style={{
                    backgroundColor: isAdirondack
                      ? 'rgba(26,23,20,0.42)'
                      : isTarija
                      ? 'rgba(212,148,36,0.58)'
                      : isLaTigra
                      ? 'rgba(196,146,52,0.58)'
                      : isThousandIslands
                      ? 'rgba(184,141,72,0.52)'
                      : isEuchre
                      ? 'rgba(59,24,69,0.38)'
                      : 'rgba(176,135,61,0.45)',
                  }}
                  aria-hidden="true"
                />
                <span
                  className={`rr-court-footer-title mb-0.5 font-display font-bold text-center ${
                    jumboIndex
                      ? 'text-[8.5px] tracking-[0.18em]'
                      : 'text-[9px] @[200px]:text-[11px] tracking-[0.22em]'
                  }`}
                  style={{ color: activeInkHex }}
                >
                  {frenchCourtTitle}
                </span>
                <div className={`rr-court-footer-index justify-self-end flex rotate-180 items-center ${jumboIndex ? 'gap-[2px]' : 'flex-col gap-[1px] @[200px]:gap-[2px]'} ${activeInk}`}>
                  <span
                    className={`rr-court-footer-rank font-display font-bold tracking-tight tabular-nums leading-none ${
                      jumboIndex ? 'text-[19px]' : 'text-[14.5px] sm:text-[15.5px] @[200px]:text-[19px]'
                    }`}
                  >
                    {card.shortRank}
                  </span>
                  {isAdirondack ? (
                    <AdirondackSuitGlyph
                      suit={card.suit}
                      className={`rr-court-footer-suit ${jumboIndex ? 'h-[15px] w-[15px] shrink-0' : 'h-2.5 w-2.5 sm:h-3 sm:w-3 @[200px]:h-[15px] @[200px]:w-[15px]'}`}
                    />
                  ) : isThousandIslands ? (
                    <ThousandIslandsSuitGlyph
                      suit={card.suit}
                      className={`rr-court-footer-suit ${jumboIndex ? 'h-[15px] w-[15px] shrink-0' : 'h-2.5 w-2.5 sm:h-3 sm:w-3 @[200px]:h-[15px] @[200px]:w-[15px]'}`}
                    />
                  ) : isTarija ? (
                    <TarijaSuitGlyph
                      suit={card.suit}
                      compact
                      className={`rr-court-footer-suit ${jumboIndex ? 'h-[15px] w-[15px] shrink-0' : 'h-2.5 w-2.5 sm:h-3 sm:w-3 @[200px]:h-[15px] @[200px]:w-[15px]'}`}
                    />
                  ) : isLaTigra ? (
                    <LaTigraSuitGlyph
                      suit={card.suit}
                      className={`rr-court-footer-suit ${jumboIndex ? 'h-[15px] w-[15px] shrink-0' : 'h-2.5 w-2.5 sm:h-3 sm:w-3 @[200px]:h-[15px] @[200px]:w-[15px]'}`}
                    />
                  ) : isEuchre ? (
                    <EuchreSuitGlyph
                      suit={card.suit}
                      className={`rr-court-footer-suit ${jumboIndex ? 'h-[15px] w-[15px] shrink-0' : 'h-2.5 w-2.5 sm:h-3 sm:w-3 @[200px]:h-[15px] @[200px]:w-[15px]'}`}
                    />
                  ) : (
                    <FrenchSuitGlyph
                      suit={card.suit}
                      className={`rr-court-footer-suit ${jumboIndex ? 'h-[15px] w-[15px] shrink-0' : 'h-2.5 w-2.5 sm:h-3 sm:w-3 @[200px]:h-[15px] @[200px]:w-[15px]'}`}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className={`rr-compact-index-footer relative z-10 flex items-end justify-end px-1.5 @[200px]:px-2 pb-1 @[200px]:pb-1.5 leading-none ${activeInk}`}>
                <div className={`rr-compact-index-group flex rotate-180 items-center ${jumboIndex ? 'gap-[3px]' : 'flex-col gap-[1px] @[200px]:gap-[2px]'}`}>
                  <span
                    data-two-digit={isTwoDigitRank ? 'true' : undefined}
                    className={`rr-compact-rank font-display font-bold tabular-nums leading-none ${
                      isTwoDigitRank ? 'tracking-[-0.09em]' : 'tracking-tight'
                    } ${
                      jumboIndex ? 'text-[22px]' : 'text-[15.5px] sm:text-[16.5px] @[200px]:text-[20px]'
                    }`}
                  >
                    {card.shortRank}
                  </span>
                  {isWonderland ? (
                    <WonderlandSuitGlyph
                      suit={card.suit}
                      compact
                      className={`rr-compact-suit ${jumboIndex ? 'h-[18px] w-[18px] shrink-0' : 'h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]'}`}
                    />
                  ) : isAdirondack ? (
                    <AdirondackSuitGlyph
                      suit={card.suit}
                      className={`rr-compact-suit ${jumboIndex ? 'h-[18px] w-[18px] shrink-0' : 'h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]'}`}
                    />
                  ) : isThousandIslands ? (
                    <ThousandIslandsSuitGlyph
                      suit={card.suit}
                      className={`rr-compact-suit ${jumboIndex ? 'h-[18px] w-[18px] shrink-0' : 'h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]'}`}
                    />
                  ) : isTarija ? (
                    <TarijaSuitGlyph
                      suit={card.suit}
                      compact
                      className={`rr-compact-suit ${jumboIndex ? 'h-[18px] w-[18px] shrink-0' : 'h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]'}`}
                    />
                  ) : isLaTigra ? (
                    <LaTigraSuitGlyph
                      suit={card.suit}
                      className={`rr-compact-suit ${jumboIndex ? 'h-[18px] w-[18px] shrink-0' : 'h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]'}`}
                    />
                  ) : isEuchre ? (
                    <EuchreSuitGlyph
                      suit={card.suit}
                      className={`rr-compact-suit ${jumboIndex ? 'h-[18px] w-[18px] shrink-0' : 'h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]'}`}
                    />
                  ) : (
                    <FrenchSuitGlyph
                      suit={card.suit}
                      className={`rr-compact-suit ${jumboIndex ? 'h-[18px] w-[18px] shrink-0' : 'h-3 w-3 sm:h-3.5 sm:w-3.5 @[200px]:h-[17px] @[200px]:w-[17px]'}`}
                    />
                  )}
                </div>
              </div>
            )}
              </>
            )}
            {isStandard && (
              <>
                <EmeraldFiligreeOuterChrome
                  variant={card.numericValue === 1 ? 'ace' : card.numericValue >= 11 ? 'court' : 'pip'}
                />
                <EmeraldFiligreeSheenOverlay />
              </>
            )}
            {isEuchre && (
              <>
                <VictoriaOuterChrome
                  variant={card.numericValue === 1 ? 'ace' : card.numericValue >= 11 ? 'court' : 'pip'}
                />
                <VictoriaSheenOverlay />
              </>
            )}
          </div>
        )}
      </div>
      )}
      {/* Micro tier (<= 48px wide): single upright centered rank stacked cleanly over a crisp suit pip */}
      {!isTarot78Shell && (
        <div
          data-micro-face="true"
          style={{ backgroundColor: faceGroundBg }}
          className={`rr-card-micro-face absolute inset-0 z-30 flex-col items-center justify-center rounded-[inherit] select-none ${activeInk}`}
        >
          <PaperStockTint className="z-10" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[2px] rounded-[3px] border border-[#9E7835]/35"
          />
          <span
            data-two-digit={isTwoDigitRank || isJoker ? 'true' : undefined}
            className="rr-micro-rank relative z-20 font-display font-bold leading-none tabular-nums"
          >
            {isJoker ? 'JK' : card.shortRank}
          </span>
          {isJoker ? (
            <span
              aria-hidden="true"
              className="rr-micro-joker-star relative z-20 font-display leading-none text-[#9E7835]"
            >
              ✦
            </span>
          ) : isSpanish ? (
            <SpanishSuitGlyph suit={card.suit} className="rr-micro-suit relative z-20 shrink-0" />
          ) : isWonderland ? (
            <WonderlandSuitGlyph suit={card.suit} compact className="rr-micro-suit relative z-20 shrink-0" />
          ) : isAdirondack ? (
            <AdirondackSuitGlyph suit={card.suit} className="rr-micro-suit relative z-20 shrink-0" />
          ) : isThousandIslands ? (
            <ThousandIslandsSuitGlyph suit={card.suit} className="rr-micro-suit relative z-20 shrink-0" />
          ) : isTarija ? (
            <TarijaSuitGlyph suit={card.suit} compact className="rr-micro-suit relative z-20 shrink-0" />
          ) : isLaTigra ? (
            <LaTigraSuitGlyph suit={card.suit} className="rr-micro-suit relative z-20 shrink-0" />
          ) : isEuchre ? (
            <EuchreSuitGlyph suit={card.suit} className="rr-micro-suit relative z-20 shrink-0" />
          ) : isCimarron ? (
            <CimarronSuitGlyph suit={card.suit} className="rr-micro-suit relative z-20 shrink-0" />
          ) : (
            <FrenchSuitGlyph suit={card.suit} className="rr-micro-suit relative z-20 shrink-0" />
          )}
        </div>
      )}
      {/* Optional blind-embossed letterpress visual Braille in outer warm-ivory bottom-left margin (strictly aria-hidden) */}
      <EmbossedBrailleMargin
        card={card}
        className="absolute bottom-[0.5px] @[200px]:bottom-[1.5px] left-[10px] z-30"
      />
    </div>
    </CardFaceHiddenContext.Provider>
  );
};

export const InteractiveCard: React.FC<InteractiveCardProps> = ({
  card,
  faceUp,
  selected = false,
  marked = false,
  multiSelectActive = false,
  cardSize = 'default',
  jumboIndex = false,
  linkedCount = 0,
  onInspectTie,
  onHoverChange,
  onFlip,
  onSelect,
  onToggleMark,
  onContextMenu,
  style,
  className = '',
}) => {
  const isTarot = isTarotDeck(card.deckType);
  const isLinked = faceUp && linkedCount > 0;
  const ariaLabel = formatCardAriaLabel({
    card,
    faceUp,
    reversed: isTarot && Boolean(card.reversed),
    selected: marked,
    marked,
    linkedCount,
  });
  const reducedMotion = usePrefersReducedMotion();
  const prevFaceUpRef = useRef(faceUp);
  const [flipSheenKey, setFlipSheenKey] = useState(0);

  useEffect(() => {
    if (prevFaceUpRef.current !== faceUp) {
      prevFaceUpRef.current = faceUp;
      if (!reducedMotion) {
        setFlipSheenKey((k) => k + 1);
      }
    }
  }, [faceUp, reducedMotion]);

  const sizeClass = isTarot
    ? cardSize === 'compact'
      ? 'h-[273px] w-[158px] sm:h-[304px] sm:w-[176px]'
      : 'h-[273px] w-[158px] sm:h-[321px] sm:w-[186px] lg:h-[353px] lg:w-[204px] xl:h-[373px] xl:w-[216px]'
    : cardSize === 'compact'
      ? 'h-[222px] w-[158px] sm:h-[248px] sm:w-[176px]'
      : 'h-[222px] w-[158px] sm:h-[262px] sm:w-[186px] lg:h-[302px] lg:w-[214px] xl:h-[327px] xl:w-[232px]';

  return (
    <div
      style={style}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      onContextMenu={onContextMenu}
      className={`${reducedMotion ? '' : 'card-deal-in '}group relative ${sizeClass} shrink-0 transition-[transform,filter] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-2 hover:z-20 hover:[filter:drop-shadow(7px_14px_14px_rgba(0,0,0,0.44))] ${className}`}
    >
      <button
        type="button"
        onClick={(e) => {
          if (e.shiftKey && onToggleMark) {
            onToggleMark();
            return;
          }
          onFlip();
          onSelect?.();
        }}
        onFocus={() => onSelect?.()}
        aria-label={ariaLabel}
        aria-pressed={faceUp}
        className={`perspective-1200 relative h-full w-full rounded-[12px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] ${
          marked
            ? 'ring-2 ring-[#F2C974] ring-offset-2 ring-offset-[#0D2E22]'
            : selected
            ? 'ring-2 ring-[#C89B54]/85 ring-offset-2 ring-offset-[#0D2E22]'
            : isLinked
            ? 'shadow-[0_0_0_1.5px_rgba(224,185,104,0.68),0_0_18px_rgba(200,155,84,0.34)]'
            : ''
        }`}
      >
        <div
          className={`preserve-3d relative h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            faceUp ? '' : 'rotate-y-180'
          }`}
        >
          {/* Front Face — Unified Warm Rag-Paper Antique Woodblock Press Frame */}
          <CardFacePlate
            card={card}
            jumboIndex={jumboIndex}
            faceDown={!faceUp}
            className="backface-hidden absolute inset-0 h-full w-full"
          />

          {/* Back Face */}
          <div
            aria-hidden={faceUp || undefined}
            className="backface-hidden rotate-y-180 absolute inset-0"
          >
            <CardBackArt
              deckType={card.deckType}
              alt={faceUp ? '' : 'Face-down card'}
              className="h-full w-full"
            />
          </div>

          {!reducedMotion && flipSheenKey > 0 && (
            <div
              key={flipSheenKey}
              aria-hidden="true"
              className="card-flip-sheen pointer-events-none absolute inset-0 z-20 rounded-[12px]"
            />
          )}
        </div>
      </button>

      {/* Floating brass diamond jewel perched cleanly above the outer top border (never overlaps K/Q/J/A indices) */}
      {isLinked && onInspectTie && (
        <button
          type="button"
          data-testid="card-tie-indicator"
          onClick={(e) => {
            e.stopPropagation();
            onInspectTie();
          }}
          title={`View ${linkedCount} active parlor ${linkedCount === 1 ? 'tie' : 'ties'}`}
          aria-label={`${formatCardShortLabel(card)} · ${linkedCount} ${linkedCount === 1 ? 'tie' : 'ties'}`}
          className="absolute -top-[13px] left-2.5 z-30 flex h-5 w-5 items-center justify-center rounded-full border border-[#E8C882] bg-[#1A130C]/95 text-[9px] leading-none text-[#F2D59B] shadow-[0_2px_8px_rgba(0,0,0,0.72)] transition-transform hover:scale-110 hover:bg-[#C89B54] hover:text-[#111915] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22]"
        >
          ◆
        </button>
      )}

      {/* Selection checkbox badge — hidden at rest on unselected cards; appears on hover, focus, or active multi-select */}
      {onToggleMark && (
        <button
          type="button"
          data-testid="card-select-checkbox"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMark();
          }}
          aria-pressed={marked}
          aria-label={
            marked
              ? `${faceUp ? formatCardShortLabel(card) : 'Facedown'} · unmark return`
              : `${faceUp ? formatCardShortLabel(card) : 'Facedown'} · mark return`
          }
          title="Select card to return (or Shift+click card)"
          className={`absolute -right-1.5 -top-1.5 z-30 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border transition-[opacity,background-color,transform] duration-150 focus-visible:opacity-100 focus-visible:pointer-events-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] ${
            marked
              ? 'opacity-100 pointer-events-auto border-[#FAF7F0] bg-[#C89B54] text-[#111915] shadow-md scale-105'
              : multiSelectActive
              ? 'opacity-90 pointer-events-auto border-[#C89B54]/85 bg-[#0D1112]/88 text-[#FAF7F0] hover:bg-[#C89B54] hover:text-[#111915]'
              : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto border-[#C89B54]/80 bg-[#0D1112]/85 text-[#FAF7F0] hover:bg-[#C89B54]/90 hover:text-[#111915]'
          }`}
        >
          {marked ? (
            <Check className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />
          ) : (
            <span className="h-2 w-2 rounded-full border border-[#FAF7F0]/75" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
};
