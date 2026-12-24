import React, { useId } from 'react';
import { RRMonogramMark } from './RRMonogramMark';

interface RifflerollerWordmarkProps {
  /** 'table' matches the main parlor header scale; 'gallery' matches the Archive bar; 'foyer' commands the entrance screen */
  variant?: 'table' | 'gallery' | 'foyer';
  /** 'chiseled' activates the chiseled 3D facet bevel ridges; 'foil' uses hot-stamped gold foil */
  monogramTone?: 'foil' | 'chiseled';
  className?: string;
}

/**
 * Pure-vector bespoke SVG contours derived from Fraunces Italic (opsz 144, SOFT 10, wght 600)
 * with custom woodblock engraving customizations:
 *  - Italic capital R: slanted diamond waist spur + elongated tapered calligraphic tail
 *  - Custom ffl ligature: unified continuous crossbar + twin G1 arched crown bridges
 *  - Custom ll ligature: matching arched crown bridge echoing ffl
 *  - Closing italic r: softly tapered upward bookend terminal mirroring opening R
 * Rendered as separate <path> siblings under one shared userSpaceOnUse ivory gradient
 * so overlapping joins union cleanly with zero winding holes or seam lines.
 */
const LOGOTYPE_PATHS: readonly string[] = [
  // R stem and bowl
  'M41.5,65.2 L41.8,64.45 Q44.3,65.75 46.7,66.3 Q49.1,66.85 51.5,66.85 Q56.75,66.85 60.83,64.47 Q64.9,62.1 67.62,57.47 Q70.35,52.85 71.6,46.05 Q72.85,39.35 71.83,35.12 Q70.8,30.9 67.95,28.9 Q65.1,26.9 60.9,26.9 Q58.4,26.9 56.83,27.8 Q55.25,28.7 54.6,30.8 Q54.05,32.7 53.0,36.52 Q51.95,40.35 50.58,45.38 Q49.2,50.4 47.68,56.05 Q46.15,61.7 44.65,67.35 Q43.15,73.0 41.83,78.0 Q40.5,83.0 39.53,86.8 Q38.55,90.6 38.05,92.5 Q37.85,93.3 38.15,93.9 Q38.45,94.5 39.4,94.65 L44.2,95.2 Q44.55,95.2 44.73,95.33 Q44.9,95.45 44.9,95.6 Q44.9,95.8 44.75,95.9 Q44.6,96.0 44.3,96.0 L17.3,96.0 Q17.05,96.0 16.9,95.92 Q16.75,95.85 16.75,95.65 Q16.75,95.45 16.93,95.35 Q17.1,95.25 17.35,95.2 L22.05,94.65 Q23.0,94.55 23.5,93.92 Q24.0,93.3 24.3,92.3 Q24.85,90.4 25.95,86.53 Q27.05,82.65 28.45,77.53 Q29.85,72.4 31.45,66.6 Q33.05,60.8 34.6,55.02 Q36.15,49.25 37.55,44.12 Q38.95,39.0 39.95,35.17 Q40.95,31.35 41.4,29.55 Q41.6,28.55 41.23,28.05 Q40.85,27.55 39.95,27.45 L35.25,26.8 Q34.85,26.75 34.73,26.65 Q34.6,26.55 34.6,26.35 Q34.6,26.2 34.75,26.1 Q34.9,26.0 35.2,26.0 L63.15,26.0 Q70.25,26.0 75.25,28.55 Q80.25,31.1 82.58,35.75 Q84.9,40.4 83.9,46.8 Q83.0,52.95 78.98,57.75 Q74.95,62.55 68.33,65.28 Q61.7,68.0 53.0,68.0 Q48.6,68.0 46.03,67.12 Q43.45,66.25 41.5,65.2 Z',
  // R slanted diamond waist spur
  'M38.5,53.2 L35.05,53.6 Q33.3,56.85 28.9,58.0 Q28.55,58.15 28.85,58.4 Q32.3,60.45 32.3,64.1 L36.0,64.0 Z',
  // R elongated tapered tail
  'M52.4,67.75 L64.5,65.9 L69.3,81.0 Q73.1,92.8 79.9,96.4 Q86.1,99.7 95.3,99.2 Q97.7,99.05 99.3,97.9 Q99.65,97.65 99.75,97.9 Q99.85,98.2 98.95,99.15 Q95.2,101.85 87.2,101.95 Q76.8,102.05 69.5,97.95 Q61.9,93.7 57.5,82.6 L52.4,67.75 Z',
  // i
  'M96.35,85.1 Q95.0,89.45 95.38,90.95 Q95.75,92.45 97.0,92.45 Q98.05,92.45 99.33,91.55 Q100.6,90.65 102.45,88.3 Q102.75,87.85 102.88,87.72 Q103.0,87.6 103.15,87.65 Q103.35,87.7 103.33,87.97 Q103.3,88.25 103.05,88.75 Q101.05,92.4 97.53,94.65 Q94.0,96.9 89.0,96.9 Q86.1,96.9 84.68,95.85 Q83.25,94.8 83.15,92.6 Q83.05,90.4 84.1,87.1 L91.6,63.85 Q92.95,59.75 92.75,58.2 Q92.55,56.65 91.2,56.65 Q90.2,56.65 88.85,57.52 Q87.5,58.4 85.25,61.05 Q85.0,61.3 84.85,61.4 Q84.7,61.5 84.5,61.5 Q84.35,61.45 84.4,61.27 Q84.45,61.1 84.6,60.8 Q87.4,56.4 91.12,53.8 Q94.85,51.2 98.9,51.2 Q101.4,51.2 102.93,52.35 Q104.45,53.5 104.75,55.8 Q105.05,58.1 103.9,61.7 L96.35,85.1 Z M100.65,45.0 Q98.2,45.0 96.88,43.75 Q95.55,42.5 95.55,40.55 Q95.55,38.6 96.73,36.42 Q97.9,34.25 99.88,32.72 Q101.85,31.2 104.4,31.2 Q107.3,31.2 108.55,32.47 Q109.8,33.75 109.8,35.65 Q109.8,37.9 108.68,40.07 Q107.55,42.25 105.5,43.62 Q103.45,45.0 100.65,45.0 Z',
  // f1 (trimmed crown for ffl ligature)
  'M111.30,52.60 Q111.30,52.40 111.45,52.25 Q111.60,52.10 111.95,52.10 L118.00,52.10 L121.90,38.10 Q124.00,30.60 127.60,27.60 Q130.60,25.00 134.80,23.60 L136.60,24.40 Q132.40,26.20 130.40,27.50 Q128.75,27.50 127.43,28.88 Q126.10,30.25 125.65,32.30 Q125.35,34.10 126.18,36.27 Q127.00,38.45 128.08,40.82 Q129.15,43.20 129.83,45.60 Q130.50,48.00 129.85,50.30 L115.70,102.25 Q115.25,103.90 115.03,105.05 Q114.80,106.20 114.80,107.10 Q114.80,108.35 115.35,109.08 Q115.90,109.80 116.48,110.28 Q117.05,110.75 117.05,111.35 Q117.05,112.10 115.45,113.15 Q113.85,114.20 111.28,115.00 Q108.70,115.80 105.70,115.80 Q102.80,115.80 102.10,114.05 Q101.40,112.30 102.55,108.15 L116.25,58.70 Q117.10,55.55 116.25,54.35 Q115.40,53.15 111.95,53.05 Q111.60,53.05 111.45,52.90 Q111.30,52.75 111.30,52.60 Z',
  // f2 (trimmed crown for ffl ligature)
  'M135.45,52.60 Q135.45,52.40 135.60,52.25 Q135.75,52.10 136.10,52.10 L142.15,52.10 L146.05,38.10 Q148.15,30.60 151.75,27.60 Q154.75,25.00 158.95,23.60 L160.75,24.40 Q156.55,26.20 154.55,27.50 Q152.90,27.50 151.58,28.88 Q150.25,30.25 149.80,32.30 Q149.50,34.10 150.33,36.27 Q151.15,38.45 152.22,40.82 Q153.30,43.20 153.98,45.60 Q154.65,48.00 154.00,50.30 L139.85,102.25 Q139.40,103.90 139.18,105.05 Q138.95,106.20 138.95,107.10 Q138.95,108.35 139.50,109.08 Q140.05,109.80 140.62,110.28 Q141.20,110.75 141.20,111.35 Q141.20,112.10 139.60,113.15 Q138.00,114.20 135.43,115.00 Q132.85,115.80 129.85,115.80 Q126.95,115.80 126.25,114.05 Q125.55,112.30 126.70,108.15 L140.40,58.70 Q141.25,55.55 140.40,54.35 Q139.55,53.15 136.10,53.05 Q135.75,53.05 135.60,52.90 Q135.45,52.75 135.45,52.60 Z',
  // l1 (terminal crown of ffl ligature)
  'M185.45,23.15 Q189.0,23.15 190.7,24.4 Q192.4,25.65 192.4,27.4 Q192.4,28.95 191.33,29.97 Q190.25,31.0 188.3,31.0 Q186.9,31.0 185.43,30.42 Q183.95,29.85 182.48,29.05 Q181.0,28.25 179.65,27.67 Q178.3,27.1 177.25,27.1 Q176.3,27.1 175.43,27.77 Q174.55,28.45 174.03,29.52 Q173.5,30.6 173.5,31.8 Q173.5,33.0 174.2,34.15 Q174.9,35.3 175.88,36.6 Q176.85,37.9 177.65,39.57 Q178.45,41.25 178.65,43.5 Q178.85,45.75 178.0,48.85 L167.55,85.1 Q166.25,89.5 166.58,90.97 Q166.9,92.45 168.15,92.45 Q169.2,92.45 170.48,91.55 Q171.75,90.65 173.6,88.3 Q173.95,87.85 174.08,87.72 Q174.2,87.6 174.35,87.65 Q174.55,87.7 174.53,87.97 Q174.5,88.25 174.25,88.75 Q172.9,91.2 170.85,93.03 Q168.8,94.85 166.2,95.88 Q163.6,96.9 160.5,96.9 Q157.65,96.9 156.2,95.8 Q154.75,94.7 154.55,92.53 Q154.35,90.35 155.3,87.1 L170.3,35.05 Q172.1,28.85 175.88,26.0 Q179.65,23.15 185.45,23.15 Z',
  // ffl continuous crossbar
  'M111.15,52.8 Q111.15,51.85 112.05,51.85 L161.3,51.85 Q162.6,51.85 162.85,52.5 Q163.0,53.2 161.65,53.5 L112.0,53.5 Q111.15,53.4 111.15,52.8 Z',
  // ffl bridge arch f1->f2
  'M124.5,31.8 C129.0,24.4 135.4,20.0 144.6,20.0 C152.9,20.0 158.1,22.2 162.8,23.5 L159.4,26.6 C155.1,24.5 150.5,22.9 144.6,22.9 C138.0,22.9 132.6,25.8 128.6,31.2 Z',
  // ffl bridge arch f2->l1
  'M148.7,31.8 C153.2,24.4 159.6,20.0 168.6,20.0 C176.4,20.0 181.4,22.0 186.0,23.2 L182.6,26.4 C178.4,24.4 174.0,22.9 168.6,22.9 C162.2,22.9 156.8,25.8 152.8,31.2 Z',
  // e1
  'M184.1,74.95 Q184.1,74.95 185.93,74.33 Q187.75,73.7 190.6,72.72 Q193.45,71.75 196.62,70.65 Q199.8,69.55 202.53,68.62 Q205.25,67.7 206.8,67.2 L205.65,68.2 Q206.25,66.8 206.65,64.65 Q207.05,62.5 207.1,59.55 Q207.1,56.2 206.1,54.12 Q205.1,52.05 203.3,52.05 Q201.3,52.05 199.33,53.6 Q197.35,55.15 195.58,58.1 Q193.8,61.05 192.45,65.2 Q191.1,69.35 190.35,74.55 Q189.3,82.3 191.75,86.47 Q194.2,90.65 199.8,90.65 Q202.6,90.65 205.12,89.5 Q207.65,88.35 209.8,85.95 Q211.95,83.55 213.65,79.95 Q213.85,79.6 214.0,79.47 Q214.15,79.35 214.35,79.45 Q214.55,79.45 214.6,79.7 Q214.65,79.95 214.45,80.3 Q212.3,85.6 209.03,89.33 Q205.75,93.05 201.43,94.97 Q197.1,96.9 191.85,96.9 Q186.9,96.9 183.48,94.7 Q180.05,92.5 178.55,88.17 Q177.05,83.85 177.85,77.55 Q178.55,72.05 180.83,67.22 Q183.1,62.4 186.6,58.75 Q190.1,55.1 194.48,53.0 Q198.85,50.9 203.7,50.9 Q207.95,50.9 210.73,52.6 Q213.5,54.3 214.8,57.02 Q216.1,59.75 216.0,62.9 Q215.95,63.5 216.25,63.82 Q216.55,64.15 217.35,64.15 Q217.7,64.15 217.83,64.25 Q217.95,64.35 217.95,64.5 Q218.0,64.65 217.9,64.78 Q217.8,64.9 217.5,65.0 Q216.8,65.2 214.12,66.05 Q211.45,66.9 207.7,68.15 Q203.95,69.4 199.9,70.72 Q195.85,72.05 192.33,73.22 Q188.8,74.4 186.6,75.15 Q184.4,75.9 184.4,75.9 L184.1,74.95 Z',
  // r1
  'M218.7,61.5 Q218.55,61.45 218.58,61.3 Q218.6,61.15 218.8,60.8 Q220.65,57.9 223.03,55.72 Q225.4,53.55 228.1,52.38 Q230.8,51.2 233.45,51.2 Q236.2,51.2 237.48,52.42 Q238.75,53.65 238.75,55.8 Q238.75,57.65 238.2,59.7 Q237.65,61.75 236.73,64.25 Q235.8,66.75 234.7,69.92 Q233.6,73.1 232.5,77.3 L232.0,77.1 Q233.85,71.35 236.18,66.62 Q238.5,61.9 241.18,58.45 Q243.85,55.0 246.75,53.1 Q249.65,51.2 252.6,51.2 Q255.6,51.2 257.0,53.45 Q258.4,55.7 257.95,58.9 Q257.65,61.25 256.65,62.9 Q255.65,64.55 254.23,65.4 Q252.8,66.25 251.05,66.25 Q249.2,66.25 248.08,65.38 Q246.95,64.5 246.95,62.7 Q246.95,61.65 247.2,60.65 Q247.45,59.65 247.45,58.8 Q247.45,57.85 247.12,57.32 Q246.8,56.8 246.05,56.8 Q244.35,56.8 242.0,59.25 Q239.65,61.7 237.15,66.58 Q234.65,71.45 232.45,78.8 Q231.5,82.15 230.85,84.53 Q230.2,86.9 230.2,88.5 Q230.2,89.65 230.78,90.3 Q231.35,90.95 231.93,91.38 Q232.5,91.8 232.5,92.3 Q232.5,93.05 230.9,94.15 Q229.3,95.25 226.62,96.08 Q223.95,96.9 220.8,96.9 Q218.85,96.9 218.0,96.15 Q217.15,95.4 217.12,93.97 Q217.1,92.55 217.7,90.5 L225.8,63.8 Q227.1,59.65 226.9,58.15 Q226.7,56.65 225.4,56.65 Q224.35,56.65 223.0,57.52 Q221.65,58.4 219.4,61.05 Q219.2,61.3 219.03,61.4 Q218.85,61.5 218.7,61.5 Z',
  // o
  'M281.0,51.0 Q286.6,51.1 290.53,53.7 Q294.45,56.3 296.28,61.02 Q298.1,65.75 297.25,72.15 Q296.6,77.3 294.5,81.78 Q292.4,86.25 288.98,89.65 Q285.55,93.05 281.03,94.97 Q276.5,96.9 271.05,96.9 Q265.85,96.9 261.8,94.45 Q257.75,92.0 255.78,87.35 Q253.8,82.7 254.6,76.15 Q255.35,70.55 257.6,65.92 Q259.85,61.3 263.35,57.9 Q266.85,54.5 271.35,52.7 Q275.85,50.9 281.0,51.0 Z M271.1,95.65 Q272.95,95.65 274.93,93.58 Q276.9,91.5 278.75,88.08 Q280.6,84.65 282.12,80.45 Q283.65,76.25 284.68,71.9 Q285.7,67.55 286.0,63.7 Q286.55,59.6 286.05,57.12 Q285.55,54.65 284.32,53.5 Q283.1,52.35 281.4,52.25 Q279.45,52.2 277.4,54.2 Q275.35,56.2 273.43,59.62 Q271.5,63.05 269.9,67.3 Q268.3,71.55 267.23,76.03 Q266.15,80.5 265.8,84.55 Q265.3,88.8 265.88,91.22 Q266.45,93.65 267.85,94.65 Q269.25,95.65 271.1,95.65 Z',
  // l2 (trimmed crown for ll ligature)
  'M325.60,23.40 L327.00,24.60 Q323.50,26.00 321.10,27.10 Q320.15,27.10 319.28,27.77 Q318.40,28.45 317.88,29.52 Q317.35,30.60 317.35,31.80 Q317.35,33.00 318.05,34.15 Q318.75,35.30 319.73,36.60 Q320.70,37.90 321.50,39.57 Q322.30,41.25 322.50,43.50 Q322.70,45.75 321.85,48.85 L311.40,85.10 Q310.10,89.50 310.43,90.97 Q310.75,92.45 312.00,92.45 Q313.05,92.45 314.33,91.55 Q315.60,90.65 317.45,88.30 Q317.80,87.85 317.93,87.72 Q318.05,87.60 318.20,87.65 Q318.40,87.70 318.38,87.97 Q318.35,88.25 318.10,88.75 Q316.75,91.20 314.70,93.03 Q312.65,94.85 310.05,95.88 Q307.45,96.90 304.35,96.90 Q301.50,96.90 300.05,95.80 Q298.60,94.70 298.40,92.53 Q298.20,90.35 299.15,87.10 L314.15,35.05 Q315.95,28.85 319.73,26.00 Q322.20,23.60 325.60,23.40 Z',
  // l3 (terminal crown of ll ligature)
  'M352.05,23.15 Q355.6,23.15 357.3,24.4 Q359.0,25.65 359.0,27.4 Q359.0,28.95 357.93,29.97 Q356.85,31.0 354.9,31.0 Q353.5,31.0 352.03,30.42 Q350.55,29.85 349.08,29.05 Q347.6,28.25 346.25,27.67 Q344.9,27.1 343.85,27.1 Q342.9,27.1 342.03,27.77 Q341.15,28.45 340.62,29.52 Q340.1,30.6 340.1,31.8 Q340.1,33.0 340.8,34.15 Q341.5,35.3 342.48,36.6 Q343.45,37.9 344.25,39.57 Q345.05,41.25 345.25,43.5 Q345.45,45.75 344.6,48.85 L334.15,85.1 Q332.85,89.5 333.18,90.97 Q333.5,92.45 334.75,92.45 Q335.8,92.45 337.08,91.55 Q338.35,90.65 340.2,88.3 Q340.55,87.85 340.68,87.72 Q340.8,87.6 340.95,87.65 Q341.15,87.7 341.12,87.97 Q341.1,88.25 340.85,88.75 Q339.5,91.2 337.45,93.03 Q335.4,94.85 332.8,95.88 Q330.2,96.9 327.1,96.9 Q324.25,96.9 322.8,95.8 Q321.35,94.7 321.15,92.53 Q320.95,90.35 321.9,87.1 L336.9,35.05 Q338.7,28.85 342.48,26.0 Q346.25,23.15 352.05,23.15 Z',
  // ll bridge arch l2->l3
  'M316.4,31.0 C320.8,24.0 327.0,20.0 335.8,20.0 C343.2,20.0 348.0,22.0 352.4,23.2 L349.2,26.4 C345.0,24.4 340.7,22.9 335.8,22.9 C329.4,22.9 324.0,25.6 320.2,30.8 Z',
  // e2
  'M350.7,74.95 Q350.7,74.95 352.53,74.33 Q354.35,73.7 357.2,72.72 Q360.05,71.75 363.23,70.65 Q366.4,69.55 369.12,68.62 Q371.85,67.7 373.4,67.2 L372.25,68.2 Q372.85,66.8 373.25,64.65 Q373.65,62.5 373.7,59.55 Q373.7,56.2 372.7,54.12 Q371.7,52.05 369.9,52.05 Q367.9,52.05 365.93,53.6 Q363.95,55.15 362.18,58.1 Q360.4,61.05 359.05,65.2 Q357.7,69.35 356.95,74.55 Q355.9,82.3 358.35,86.47 Q360.8,90.65 366.4,90.65 Q369.2,90.65 371.73,89.5 Q374.25,88.35 376.4,85.95 Q378.55,83.55 380.25,79.95 Q380.45,79.6 380.6,79.47 Q380.75,79.35 380.95,79.45 Q381.15,79.45 381.2,79.7 Q381.25,79.95 381.05,80.3 Q378.9,85.6 375.62,89.33 Q372.35,93.05 368.03,94.97 Q363.7,96.9 358.45,96.9 Q353.5,96.9 350.08,94.7 Q346.65,92.5 345.15,88.17 Q343.65,83.85 344.45,77.55 Q345.15,72.05 347.43,67.22 Q349.7,62.4 353.2,58.75 Q356.7,55.1 361.08,53.0 Q365.45,50.9 370.3,50.9 Q374.55,50.9 377.33,52.6 Q380.1,54.3 381.4,57.02 Q382.7,59.75 382.6,62.9 Q382.55,63.5 382.85,63.82 Q383.15,64.15 383.95,64.15 Q384.3,64.15 384.43,64.25 Q384.55,64.35 384.55,64.5 Q384.6,64.65 384.5,64.78 Q384.4,64.9 384.1,65.0 Q383.4,65.2 380.73,66.05 Q378.05,66.9 374.3,68.15 Q370.55,69.4 366.5,70.72 Q362.45,72.05 358.93,73.22 Q355.4,74.4 353.2,75.15 Q351.0,75.9 351.0,75.9 L350.7,74.95 Z',
  // r2 (sculpted upward bookend finish mirroring opening R tail)
  'M385.3,61.5 Q385.15,61.45 385.18,61.3 Q385.2,61.15 385.4,60.8 Q387.25,57.9 389.62,55.72 Q392.0,53.55 394.7,52.38 Q397.4,51.2 400.05,51.2 Q402.8,51.2 404.08,52.42 Q405.35,53.65 405.35,55.8 Q405.35,57.65 404.8,59.7 Q404.25,61.75 403.33,64.25 Q402.4,66.75 401.3,69.92 Q400.2,73.1 399.1,77.3 L398.6,77.1 Q400.45,71.35 402.78,66.62 Q405.1,61.9 407.78,58.45 Q410.45,55.0 413.35,53.1 Q416.4,51.2 419.8,51.5 Q423.6,51.85 426.9,50.45 Q427.45,50.2 427.6,50.6 Q427.75,51.1 426.8,53.0 Q424.4,57.9 420.6,60.2 Q417.6,62.0 414.6,61.0 Q413.0,60.45 413.2,58.6 Q413.35,57.15 412.65,56.8 Q410.95,56.8 408.6,59.25 Q406.25,61.7 403.75,66.58 Q401.25,71.45 399.05,78.8 Q398.1,82.15 397.45,84.53 Q396.8,86.9 396.8,88.5 Q396.8,89.65 397.38,90.3 Q397.95,90.95 398.53,91.38 Q399.1,91.8 399.1,92.3 Q399.1,93.05 397.5,94.15 Q395.9,95.25 393.23,96.08 Q390.55,96.9 387.4,96.9 Q385.45,96.9 384.6,96.15 Q383.75,95.4 383.73,93.97 Q383.7,92.55 384.3,90.5 L392.4,63.8 Q393.7,59.65 393.5,58.15 Q393.3,56.65 392.0,56.65 Q390.95,56.65 389.6,57.52 Q388.25,58.4 386.0,61.05 Q385.8,61.3 385.62,61.4 Q385.45,61.5 385.3,61.5 Z',
];

// Baseline rule geometry: sits gracefully below R's sweeping tail, breaks cleanly around
// the ff descenders, and splits around a centered concave antique-gold diamond lozenge.
const RULE_Y = 105.8;
const LOZENGE_CX = 220;
const LOZENGE_RX = 6.8;
const LOZENGE_RY = 4.6;
const LOZENGE_D = `M${LOZENGE_CX - LOZENGE_RX},${RULE_Y} Q${LOZENGE_CX - LOZENGE_RX * 0.28},${RULE_Y - LOZENGE_RY * 0.28} ${LOZENGE_CX},${RULE_Y - LOZENGE_RY} Q${LOZENGE_CX + LOZENGE_RX * 0.28},${RULE_Y - LOZENGE_RY * 0.28} ${LOZENGE_CX + LOZENGE_RX},${RULE_Y} Q${LOZENGE_CX + LOZENGE_RX * 0.28},${RULE_Y + LOZENGE_RY * 0.28} ${LOZENGE_CX},${RULE_Y + LOZENGE_RY} Q${LOZENGE_CX - LOZENGE_RX * 0.28},${RULE_Y + LOZENGE_RY * 0.28} ${LOZENGE_CX - LOZENGE_RX},${RULE_Y} Z`;

/**
 * Custom Riffleroller™ wordmark lockup pairing the interlocking
 * double-R gold monogram, a fine vertical brass rule, bespoke all-italic
 * engraved vector "Riffleroller" in uniform ivory letterpress ink, a tapered
 * brass baseline rule, and a nested serif TM.
 */
export const RifflerollerWordmark: React.FC<RifflerollerWordmarkProps> = ({
  variant = 'table',
  monogramTone,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `rr-wm-ivory-${uid}`;
  const shadowId = `rr-wm-deboss-${uid}`;
  const ruleLId = `rr-wm-rule-l-${uid}`;
  const ruleCLId = `rr-wm-rule-cl-${uid}`;
  const ruleRId = `rr-wm-rule-r-${uid}`;
  const diamondGradId = `rr-wm-diamond-${uid}`;
  const ruleMaskId = `rr-wm-rule-mask-${uid}`;
  const ruleGlintId = `rr-wm-rule-glint-${uid}`;

  const resolvedTone = monogramTone ?? (variant === 'foyer' ? 'chiseled' : 'foil');

  const sizeClass =
    variant === 'foyer'
      ? 'text-[2.45rem] sm:text-[3.55rem] lg:text-[4.2rem]'
      : variant === 'gallery'
        ? 'text-[1.45rem] sm:text-[1.78rem]'
        : 'text-[1.82rem] sm:text-[2.38rem]';

  const ruleSegments = (
    <>
      <line
        x1="16"
        y1={RULE_Y}
        x2="97"
        y2={RULE_Y}
        stroke={`url(#${ruleLId})`}
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <line
        x1="144.6"
        y1={RULE_Y}
        x2={LOZENGE_CX - LOZENGE_RX - 4.4}
        y2={RULE_Y}
        stroke={`url(#${ruleCLId})`}
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path d={LOZENGE_D} fill={`url(#${diamondGradId})`} />
      <line
        x1={LOZENGE_CX + LOZENGE_RX + 4.4}
        y1={RULE_Y}
        x2="425"
        y2={RULE_Y}
        stroke={`url(#${ruleRId})`}
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </>
  );

  return (
    <span
      data-arrival-glint={variant === 'foyer' ? 'true' : undefined}
      className={`wordmark-display group/wm inline-flex items-center whitespace-nowrap shrink-0 ${sizeClass} ${className}`}
    >
      <RRMonogramMark
        variant={resolvedTone}
        foilGlint
        className={
          resolvedTone === 'chiseled'
            ? 'h-[1.22em] w-auto shrink-0 translate-y-[0.02em]'
            : 'h-[1.08em] w-auto shrink-0 translate-y-[0.02em]'
        }
      />

      {/* Quiet vertical brass hairline divider between monogram and capital R */}
      <span
        aria-hidden="true"
        className="mx-[0.28em] h-[0.76em] w-px shrink-0 bg-gradient-to-b from-transparent via-[#C89B54]/52 to-transparent transition-colors duration-700 group-hover/wm:via-[#F4D99B]/80"
      />

      {/* Bespoke pure-vector italicized engraved logotype with ff-knockout brass rule & center lozenge */}
      <span className="relative inline-flex items-baseline pb-[0.04em]">
        <svg
          aria-hidden="true"
          viewBox="14 16 417 102"
          className="h-[1.02em] w-auto shrink-0 translate-y-[0.13em] overflow-visible pl-[0.03em] pr-[0.06em]"
          focusable="false"
        >
          <defs>
            <linearGradient
              id={gradId}
              x1="0"
              y1="20"
              x2="0"
              y2="106"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#fffbf2" />
              <stop offset="58%" stopColor="#f5ecda" />
              <stop offset="100%" stopColor="#e2d1b0" />
            </linearGradient>
            <linearGradient
              id={ruleLId}
              x1="16"
              y1="0"
              x2="97"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#C89B54" stopOpacity="0" />
              <stop offset="38%" stopColor="#D6AD5E" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#D6AD5E" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient
              id={ruleCLId}
              x1="144.6"
              y1="0"
              x2={LOZENGE_CX - LOZENGE_RX - 4.4}
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#D6AD5E" stopOpacity="0.70" />
              <stop offset="100%" stopColor="#E7C980" stopOpacity="0.82" />
            </linearGradient>
            <linearGradient
              id={ruleRId}
              x1={LOZENGE_CX + LOZENGE_RX + 4.4}
              y1="0"
              x2="425"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#E7C980" stopOpacity="0.82" />
              <stop offset="55%" stopColor="#D6AD5E" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#C89B54" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id={diamondGradId}
              x1={LOZENGE_CX - LOZENGE_RX}
              y1={RULE_Y - LOZENGE_RY}
              x2={LOZENGE_CX + LOZENGE_RX}
              y2={RULE_Y + LOZENGE_RY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F7E5B4" />
              <stop offset="55%" stopColor="#D6AD5E" />
              <stop offset="100%" stopColor="#A67B31" />
            </linearGradient>
            <linearGradient id={ruleGlintId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0" />
              <stop offset="50%" stopColor="#FFF7DC" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#FFF7DC" stopOpacity="0" />
            </linearGradient>
            <mask id={ruleMaskId} maskUnits="userSpaceOnUse" x="14" y="96" width="420" height="22">
              <rect x="14" y="96" width="420" height="22" fill="black" />
              <line x1="16" y1={RULE_Y} x2="97" y2={RULE_Y} stroke="white" strokeWidth="2.2" strokeLinecap="round" />
              <line
                x1="144.6"
                y1={RULE_Y}
                x2={LOZENGE_CX - LOZENGE_RX - 4.4}
                y2={RULE_Y}
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path d={LOZENGE_D} fill="white" />
              <line
                x1={LOZENGE_CX + LOZENGE_RX + 4.4}
                y1={RULE_Y}
                x2="425"
                y2={RULE_Y}
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </mask>
            <filter id={shadowId} x="-2%" y="-10%" width="104%" height="130%">
              <feDropShadow
                dx="0"
                dy="1"
                stdDeviation="0"
                floodColor="#000000"
                floodOpacity="0.58"
              />
            </filter>
          </defs>

          {/* Uniform ivory letterpress wordmark */}
          <g fill={`url(#${gradId})`} filter={`url(#${shadowId})`}>
            {LOGOTYPE_PATHS.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
          </g>

          {/* Engraved baseline rule with ff descender knockout & centered antique-gold lozenge */}
          <g filter={`url(#${shadowId})`}>{ruleSegments}</g>

          {/* Masked quiet foil sheen gliding strictly along the brass rule on hover */}
          <g mask={`url(#${ruleMaskId})`}>
            <rect
              className="rr-foil-glint-rule"
              x="-110"
              y="96"
              width="95"
              height="22"
              fill={`url(#${ruleGlintId})`}
              transform="skewX(-22)"
            />
          </g>
        </svg>

        <sup className="wordmark-tm relative -ml-[0.04em] -top-[1.72em] text-[0.23em] text-[#DCBA74]/76 transition-colors duration-500 group-hover/wm:text-[#F4D99B]/95">
          TM
        </sup>
      </span>
    </span>
  );
};
