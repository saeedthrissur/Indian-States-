import { MapDefinition, Point } from '../types/game';

/**
 * Refined Pan-India vector polygons sharing exact boundary vertices for crisp,
 * gap-free State.io-style borders across India (virtual space: 800 x 960).
 */
const INDIA_STATES_POLYGONS: Record<string, { label: string; center: Point; polygon: Point[] }> = {
  jk_ladakh: {
    label: 'J&K & Ladakh',
    center: { x: 315, y: 112 },
    polygon: [
      { x: 245, y: 65 }, { x: 325, y: 38 }, { x: 406, y: 74 }, { x: 420, y: 138 },
      { x: 365, y: 175 }, { x: 295, y: 185 }, { x: 248, y: 145 },
    ],
  },
  punjab_hp: {
    label: 'Punjab & HP',
    center: { x: 282, y: 222 },
    polygon: [
      { x: 248, y: 145 }, { x: 295, y: 185 }, { x: 365, y: 175 }, { x: 372, y: 248 },
      { x: 312, y: 278 }, { x: 238, y: 268 }, { x: 222, y: 205 },
    ],
  },
  rajasthan: {
    label: 'Rajasthan',
    center: { x: 218, y: 365 },
    polygon: [
      { x: 238, y: 268 }, { x: 312, y: 278 }, { x: 332, y: 365 }, { x: 292, y: 448 },
      { x: 215, y: 462 }, { x: 132, y: 410 }, { x: 142, y: 328 },
    ],
  },
  gujarat: {
    label: 'Gujarat',
    center: { x: 158, y: 512 },
    polygon: [
      { x: 132, y: 410 }, { x: 215, y: 462 }, { x: 262, y: 505 }, { x: 248, y: 582 },
      { x: 186, y: 598 }, { x: 148, y: 558 }, { x: 112, y: 575 }, { x: 84, y: 515 },
      { x: 120, y: 472 },
    ],
  },
  up_uk: {
    label: 'UP & UK',
    center: { x: 420, y: 312 },
    polygon: [
      { x: 365, y: 175 }, { x: 438, y: 215 }, { x: 508, y: 302 }, { x: 486, y: 392 },
      { x: 398, y: 405 }, { x: 332, y: 365 }, { x: 312, y: 278 }, { x: 372, y: 248 },
    ],
  },
  mp_cg: {
    label: 'MP & CG',
    center: { x: 376, y: 472 },
    polygon: [
      { x: 332, y: 365 }, { x: 398, y: 405 }, { x: 486, y: 392 }, { x: 482, y: 498 },
      { x: 418, y: 542 }, { x: 262, y: 505 }, { x: 292, y: 448 },
    ],
  },
  bihar_jh: {
    label: 'Bihar & JH',
    center: { x: 546, y: 368 },
    polygon: [
      { x: 508, y: 302 }, { x: 598, y: 318 }, { x: 604, y: 416 }, { x: 538, y: 448 },
      { x: 486, y: 392 },
    ],
  },
  bengal: {
    label: 'Bengal & Sikkim',
    center: { x: 615, y: 454 },
    polygon: [
      { x: 598, y: 318 }, { x: 642, y: 330 }, { x: 668, y: 442 }, { x: 632, y: 522 },
      { x: 572, y: 515 }, { x: 538, y: 448 }, { x: 604, y: 416 },
    ],
  },
  northeast: {
    label: 'Northeast',
    center: { x: 712, y: 365 },
    polygon: [
      { x: 642, y: 330 }, { x: 738, y: 286 }, { x: 782, y: 348 }, { x: 752, y: 448 },
      { x: 696, y: 468 }, { x: 668, y: 442 },
    ],
  },
  odisha: {
    label: 'Odisha',
    center: { x: 530, y: 546 },
    polygon: [
      { x: 486, y: 392 }, { x: 538, y: 448 }, { x: 572, y: 515 }, { x: 582, y: 588 },
      { x: 495, y: 625 }, { x: 452, y: 572 }, { x: 482, y: 498 },
    ],
  },
  maharashtra: {
    label: 'Maharashtra',
    center: { x: 296, y: 595 },
    polygon: [
      { x: 262, y: 505 }, { x: 418, y: 542 }, { x: 452, y: 572 }, { x: 405, y: 655 },
      { x: 305, y: 668 }, { x: 222, y: 678 }, { x: 205, y: 598 }, { x: 248, y: 582 },
    ],
  },
  telangana: {
    label: 'Telangana',
    center: { x: 412, y: 662 },
    polygon: [
      { x: 452, y: 572 }, { x: 495, y: 625 }, { x: 468, y: 710 }, { x: 368, y: 722 },
      { x: 348, y: 662 }, { x: 405, y: 655 },
    ],
  },
  karnataka: {
    label: 'Karnataka & Goa',
    center: { x: 302, y: 745 },
    polygon: [
      { x: 222, y: 678 }, { x: 305, y: 668 }, { x: 348, y: 662 }, { x: 368, y: 722 },
      { x: 356, y: 805 }, { x: 282, y: 816 }, { x: 245, y: 752 },
    ],
  },
  andhra: {
    label: 'Andhra',
    center: { x: 442, y: 765 },
    polygon: [
      { x: 495, y: 625 }, { x: 535, y: 678 }, { x: 465, y: 785 }, { x: 428, y: 822 },
      { x: 356, y: 805 }, { x: 368, y: 722 }, { x: 468, y: 710 },
    ],
  },
  kerala: {
    label: 'Kerala',
    center: { x: 298, y: 874 },
    polygon: [
      { x: 282, y: 816 }, { x: 332, y: 812 }, { x: 348, y: 892 }, { x: 332, y: 938 },
      { x: 298, y: 922 }, { x: 266, y: 858 },
    ],
  },
  tamilnadu: {
    label: 'Tamil Nadu',
    center: { x: 392, y: 876 },
    polygon: [
      { x: 332, y: 812 }, { x: 356, y: 805 }, { x: 428, y: 822 }, { x: 438, y: 892 },
      { x: 382, y: 942 }, { x: 332, y: 938 }, { x: 348, y: 892 },
    ],
  },
};

export const PAN_INDIA_HUB_POLYGONS = Object.entries(INDIA_STATES_POLYGONS).map(([id, data]) => ({
  id,
  ...data,
}));

export const CAMPAIGN_MAPS: MapDefinition[] = [
  // LEVEL 1 — Malabar & Southern Coast (South India 1v1 Starter)
  {
    id: 'lvl_1_dakshin',
    levelNumber: 1,
    nameKey: 'mapDakshin',
    fallbackName: 'Southern Coast',
    regionLabel: 'South India',
    difficulty: 'EASY',
    mode: 'CAMPAIGN',
    viewBox: { width: 800, height: 960 },
    rewardCoins: 140,
    nodes: [
      {
        id: 'kerala_south',
        label: 'Kochi',
        ownerId: 'player',
        center: { x: 300, y: 790 },
        initialTroops: 24,
        polygon: [
          { x: 225, y: 690 }, { x: 345, y: 685 }, { x: 370, y: 830 },
          { x: 330, y: 915 }, { x: 245, y: 870 }, { x: 205, y: 765 },
        ],
      },
      {
        id: 'malabar',
        label: 'Kozhikode',
        ownerId: 'neutral',
        center: { x: 245, y: 585 },
        initialTroops: 10,
        polygon: [
          { x: 170, y: 470 }, { x: 318, y: 495 }, { x: 345, y: 685 },
          { x: 225, y: 690 }, { x: 162, y: 580 },
        ],
      },
      {
        id: 'tamil_south',
        label: 'Madurai',
        ownerId: 'neutral',
        center: { x: 465, y: 780 },
        initialTroops: 12,
        polygon: [
          { x: 345, y: 685 }, { x: 545, y: 660 }, { x: 575, y: 785 },
          { x: 460, y: 905 }, { x: 330, y: 915 }, { x: 370, y: 830 },
        ],
      },
      {
        id: 'mysuru',
        label: 'Mysuru',
        ownerId: 'neutral',
        center: { x: 365, y: 485 },
        initialTroops: 14,
        polygon: [
          { x: 318, y: 495 }, { x: 300, y: 345 }, { x: 478, y: 370 },
          { x: 515, y: 515 }, { x: 480, y: 605 }, { x: 345, y: 685 },
        ],
      },
      {
        id: 'coromandel',
        label: 'Chennai',
        ownerId: 'neutral',
        center: { x: 575, y: 560 },
        initialTroops: 14,
        polygon: [
          { x: 478, y: 370 }, { x: 642, y: 410 }, { x: 665, y: 570 },
          { x: 545, y: 660 }, { x: 480, y: 605 }, { x: 515, y: 515 },
        ],
      },
      {
        id: 'goa_konkan',
        label: 'Panaji',
        ownerId: 'neutral',
        center: { x: 215, y: 355 },
        initialTroops: 12,
        polygon: [
          { x: 140, y: 245 }, { x: 295, y: 230 }, { x: 300, y: 345 },
          { x: 318, y: 495 }, { x: 170, y: 470 }, { x: 128, y: 340 },
        ],
      },
      {
        id: 'telangana_n',
        label: 'Hyderabad',
        ownerId: 'neutral',
        center: { x: 430, y: 255 },
        initialTroops: 15,
        polygon: [
          { x: 295, y: 230 }, { x: 455, y: 155 }, { x: 590, y: 230 },
          { x: 478, y: 370 }, { x: 300, y: 345 },
        ],
      },
      {
        id: 'andhra_n',
        label: 'Visakhapatnam',
        ownerId: 'rival_1',
        center: { x: 600, y: 295 },
        initialTroops: 20,
        polygon: [
          { x: 590, y: 230 }, { x: 702, y: 255 }, { x: 642, y: 410 },
          { x: 478, y: 370 },
        ],
      },
    ],
    hazards: [],
  },

  // LEVEL 2 — Deccan Plateau (Introduces Radar Turret)
  {
    id: 'lvl_2_deccan',
    levelNumber: 2,
    nameKey: 'mapDeccan',
    fallbackName: 'Deccan Forts',
    regionLabel: 'Sahyadri & Deccan',
    difficulty: 'EASY',
    mode: 'CAMPAIGN',
    viewBox: { width: 800, height: 960 },
    rewardCoins: 180,
    nodes: [
      {
        id: 'mumbai',
        label: 'Mumbai',
        ownerId: 'player',
        center: { x: 185, y: 520 },
        initialTroops: 26,
        polygon: [
          { x: 100, y: 380 }, { x: 258, y: 390 }, { x: 270, y: 620 },
          { x: 145, y: 660 }, { x: 92, y: 515 },
        ],
      },
      {
        id: 'pune',
        label: 'Pune',
        ownerId: 'neutral',
        center: { x: 325, y: 585 },
        initialTroops: 12,
        polygon: [
          { x: 258, y: 390 }, { x: 415, y: 450 }, { x: 415, y: 670 },
          { x: 270, y: 620 },
        ],
      },
      {
        id: 'karnataka_d',
        label: 'Belagavi',
        ownerId: 'neutral',
        center: { x: 300, y: 765 },
        initialTroops: 14,
        polygon: [
          { x: 145, y: 660 }, { x: 270, y: 620 }, { x: 415, y: 670 },
          { x: 420, y: 845 }, { x: 235, y: 875 }, { x: 155, y: 770 },
        ],
      },
      {
        id: 'marathwada',
        label: 'Sambhajinagar',
        ownerId: 'neutral',
        center: { x: 400, y: 360 },
        initialTroops: 16,
        structureType: 'turret_base',
        polygon: [
          { x: 258, y: 390 }, { x: 320, y: 235 }, { x: 505, y: 255 },
          { x: 520, y: 435 }, { x: 415, y: 450 },
        ],
      },
      {
        id: 'vidarbha',
        label: 'Nagpur',
        ownerId: 'neutral',
        center: { x: 590, y: 345 },
        initialTroops: 14,
        polygon: [
          { x: 505, y: 255 }, { x: 695, y: 240 }, { x: 705, y: 430 },
          { x: 520, y: 435 },
        ],
      },
      {
        id: 'golconda',
        label: 'Warangal',
        ownerId: 'neutral',
        center: { x: 545, y: 565 },
        initialTroops: 15,
        polygon: [
          { x: 415, y: 450 }, { x: 520, y: 435 }, { x: 705, y: 430 },
          { x: 665, y: 645 }, { x: 415, y: 670 },
        ],
      },
      {
        id: 'rayalaseema',
        label: 'Kurnool',
        ownerId: 'neutral',
        center: { x: 535, y: 765 },
        initialTroops: 14,
        polygon: [
          { x: 415, y: 670 }, { x: 665, y: 645 }, { x: 625, y: 840 },
          { x: 420, y: 845 },
        ],
      },
      {
        id: 'malwa_d',
        label: 'Indore',
        ownerId: 'neutral',
        center: { x: 290, y: 175 },
        initialTroops: 15,
        polygon: [
          { x: 135, y: 150 }, { x: 445, y: 115 }, { x: 505, y: 255 },
          { x: 320, y: 235 }, { x: 258, y: 390 }, { x: 100, y: 380 },
        ],
      },
      {
        id: 'kalinga_d',
        label: 'Raipur',
        ownerId: 'rival_1',
        center: { x: 625, y: 168 },
        initialTroops: 24,
        polygon: [
          { x: 445, y: 115 }, { x: 710, y: 118 }, { x: 695, y: 240 },
          { x: 505, y: 255 },
        ],
      },
    ],
    hazards: [
      {
        id: 'turret_daulatabad',
        type: 'RADAR_TURRET',
        associatedNodeId: 'marathwada',
        center: { x: 400, y: 360 },
        radius: 175,
        fireRate: 3.6,
      },
    ],
  },

  // LEVEL 3 — Western Plains & Rann (3-Faction + Slow Field + Radar)
  {
    id: 'lvl_3_rajputana',
    levelNumber: 3,
    nameKey: 'mapRajputana',
    fallbackName: 'Western Frontiers',
    regionLabel: 'West India',
    difficulty: 'MEDIUM',
    mode: 'CAMPAIGN',
    viewBox: { width: 800, height: 960 },
    rewardCoins: 240,
    nodes: [
      {
        id: 'kutch',
        label: 'Kutch',
        ownerId: 'player',
        center: { x: 170, y: 645 },
        initialTroops: 28,
        polygon: [
          { x: 72, y: 550 }, { x: 270, y: 555 }, { x: 285, y: 715 },
          { x: 140, y: 760 }, { x: 68, y: 655 },
        ],
      },
      {
        id: 'saurashtra',
        label: 'Rajkot',
        ownerId: 'neutral',
        center: { x: 220, y: 825 },
        initialTroops: 12,
        polygon: [
          { x: 140, y: 760 }, { x: 285, y: 715 }, { x: 355, y: 840 },
          { x: 240, y: 920 }, { x: 118, y: 855 },
        ],
      },
      {
        id: 'ahmedabad',
        label: 'Ahmedabad',
        ownerId: 'neutral',
        center: { x: 385, y: 720 },
        initialTroops: 15,
        polygon: [
          { x: 270, y: 555 }, { x: 472, y: 585 }, { x: 492, y: 805 },
          { x: 355, y: 840 }, { x: 285, y: 715 },
        ],
      },
      {
        id: 'surat',
        label: 'Surat',
        ownerId: 'neutral',
        center: { x: 580, y: 765 },
        initialTroops: 15,
        polygon: [
          { x: 472, y: 585 }, { x: 678, y: 615 }, { x: 660, y: 845 },
          { x: 492, y: 805 },
        ],
      },
      {
        id: 'thar_marwar',
        label: 'Jaisalmer',
        ownerId: 'neutral',
        center: { x: 235, y: 405 },
        initialTroops: 16,
        structureType: 'slow_field_hub',
        polygon: [
          { x: 95, y: 290 }, { x: 355, y: 290 }, { x: 372, y: 500 },
          { x: 270, y: 555 }, { x: 72, y: 550 },
        ],
      },
      {
        id: 'mewar',
        label: 'Udaipur',
        ownerId: 'neutral',
        center: { x: 465, y: 470 },
        initialTroops: 18,
        structureType: 'turret_base',
        polygon: [
          { x: 355, y: 290 }, { x: 565, y: 345 }, { x: 588, y: 535 },
          { x: 472, y: 585 }, { x: 372, y: 500 },
        ],
      },
      {
        id: 'bikaner',
        label: 'Bikaner',
        ownerId: 'rival_1',
        center: { x: 290, y: 185 },
        initialTroops: 26,
        polygon: [
          { x: 145, y: 118 }, { x: 445, y: 112 }, { x: 432, y: 265 },
          { x: 355, y: 290 }, { x: 95, y: 290 },
        ],
      },
      {
        id: 'jaipur',
        label: 'Jaipur',
        ownerId: 'neutral',
        center: { x: 550, y: 215 },
        initialTroops: 16,
        polygon: [
          { x: 445, y: 112 }, { x: 688, y: 135 }, { x: 695, y: 320 },
          { x: 565, y: 345 }, { x: 432, y: 265 },
        ],
      },
      {
        id: 'kota_malwa',
        label: 'Ajmer',
        ownerId: 'rival_2',
        center: { x: 672, y: 475 },
        initialTroops: 26,
        polygon: [
          { x: 565, y: 345 }, { x: 695, y: 320 }, { x: 745, y: 495 },
          { x: 678, y: 615 }, { x: 588, y: 535 },
        ],
      },
    ],
    hazards: [
      {
        id: 'slow_thar',
        type: 'SLOW_FIELD',
        associatedNodeId: 'thar_marwar',
        center: { x: 235, y: 405 },
        radius: 120,
        speedMultiplier: 0.42,
      },
      {
        id: 'turret_mewar',
        type: 'RADAR_TURRET',
        associatedNodeId: 'mewar',
        center: { x: 465, y: 470 },
        radius: 170,
        fireRate: 3.8,
      },
    ],
  },

  // LEVEL 4 — Northern Plains (3-Faction + Dual Radar + Slow Field)
  {
    id: 'lvl_4_gangetic',
    levelNumber: 4,
    nameKey: 'mapGangetic',
    fallbackName: 'Northern Heartland',
    regionLabel: 'North India',
    difficulty: 'MEDIUM',
    mode: 'CAMPAIGN',
    viewBox: { width: 800, height: 960 },
    rewardCoins: 300,
    nodes: [
      {
        id: 'punjab_g',
        label: 'Amritsar',
        ownerId: 'player',
        center: { x: 185, y: 215 },
        initialTroops: 30,
        polygon: [
          { x: 85, y: 130 }, { x: 305, y: 115 }, { x: 315, y: 295 },
          { x: 120, y: 315 },
        ],
      },
      {
        id: 'himachal_g',
        label: 'Leh & Shimla',
        ownerId: 'neutral',
        center: { x: 425, y: 175 },
        initialTroops: 15,
        polygon: [
          { x: 305, y: 115 }, { x: 560, y: 105 }, { x: 540, y: 260 },
          { x: 315, y: 295 },
        ],
      },
      {
        id: 'delhi_g',
        label: 'New Delhi',
        ownerId: 'neutral',
        center: { x: 265, y: 415 },
        initialTroops: 20,
        structureType: 'turret_base',
        polygon: [
          { x: 120, y: 315 }, { x: 315, y: 295 }, { x: 412, y: 410 },
          { x: 335, y: 530 }, { x: 130, y: 500 },
        ],
      },
      {
        id: 'doab_g',
        label: 'Lucknow',
        ownerId: 'neutral',
        center: { x: 488, y: 390 },
        initialTroops: 18,
        polygon: [
          { x: 315, y: 295 }, { x: 540, y: 260 }, { x: 645, y: 375 },
          { x: 545, y: 510 }, { x: 412, y: 410 },
        ],
      },
      {
        id: 'kashi_g',
        label: 'Varanasi',
        ownerId: 'neutral',
        center: { x: 440, y: 590 },
        initialTroops: 22,
        structureType: 'turret_base',
        polygon: [
          { x: 335, y: 530 }, { x: 412, y: 410 }, { x: 545, y: 510 },
          { x: 550, y: 685 }, { x: 345, y: 710 },
        ],
      },
      {
        id: 'bundel_g',
        label: 'Bhopal',
        ownerId: 'neutral',
        center: { x: 225, y: 655 },
        initialTroops: 16,
        polygon: [
          { x: 130, y: 500 }, { x: 335, y: 530 }, { x: 345, y: 710 },
          { x: 255, y: 825 }, { x: 112, y: 710 },
        ],
      },
      {
        id: 'magadh_g',
        label: 'Patna',
        ownerId: 'rival_1',
        center: { x: 665, y: 565 },
        initialTroops: 30,
        polygon: [
          { x: 645, y: 375 }, { x: 745, y: 425 }, { x: 730, y: 690 },
          { x: 550, y: 685 }, { x: 545, y: 510 },
        ],
      },
      {
        id: 'mithila_g',
        label: 'Saran',
        ownerId: 'neutral',
        center: { x: 665, y: 245 },
        initialTroops: 16,
        polygon: [
          { x: 560, y: 105 }, { x: 740, y: 175 }, { x: 745, y: 425 },
          { x: 645, y: 375 }, { x: 540, y: 260 },
        ],
      },
      {
        id: 'vindhya_g',
        label: 'Ranchi',
        ownerId: 'rival_2',
        center: { x: 485, y: 815 },
        initialTroops: 28,
        polygon: [
          { x: 345, y: 710 }, { x: 550, y: 685 }, { x: 675, y: 820 },
          { x: 465, y: 905 }, { x: 255, y: 825 },
        ],
      },
    ],
    hazards: [
      {
        id: 'turret_delhi',
        type: 'RADAR_TURRET',
        associatedNodeId: 'delhi_g',
        center: { x: 265, y: 415 },
        radius: 160,
        fireRate: 3.8,
      },
      {
        id: 'turret_kashi',
        type: 'RADAR_TURRET',
        associatedNodeId: 'kashi_g',
        center: { x: 440, y: 590 },
        radius: 175,
        fireRate: 4.0,
      },
      {
        id: 'slow_kashi',
        type: 'SLOW_FIELD',
        associatedNodeId: 'kashi_g',
        center: { x: 440, y: 590 },
        radius: 95,
        speedMultiplier: 0.4,
      },
    ],
  },

  // LEVEL 5 — Eastern & Northeast Hills (4-Faction)
  {
    id: 'lvl_5_purvottar',
    levelNumber: 5,
    nameKey: 'mapPurvottar',
    fallbackName: 'Eastern & Northeast Hills',
    regionLabel: 'East & Northeast',
    difficulty: 'HARD',
    mode: 'CAMPAIGN',
    viewBox: { width: 800, height: 960 },
    rewardCoins: 360,
    nodes: [
      {
        id: 'kolkata',
        label: 'Kolkata',
        ownerId: 'player',
        center: { x: 225, y: 720 },
        initialTroops: 32,
        polygon: [
          { x: 110, y: 615 }, { x: 335, y: 625 }, { x: 345, y: 830 },
          { x: 145, y: 855 }, { x: 92, y: 730 },
        ],
      },
      {
        id: 'kalinga',
        label: 'Bhubaneswar',
        ownerId: 'neutral',
        center: { x: 175, y: 475 },
        initialTroops: 18,
        polygon: [
          { x: 82, y: 345 }, { x: 285, y: 365 }, { x: 335, y: 625 },
          { x: 110, y: 615 },
        ],
      },
      {
        id: 'sikkim',
        label: 'Darjeeling',
        ownerId: 'rival_1',
        center: { x: 215, y: 220 },
        initialTroops: 30,
        polygon: [
          { x: 95, y: 120 }, { x: 345, y: 118 }, { x: 365, y: 315 },
          { x: 285, y: 365 }, { x: 82, y: 345 },
        ],
      },
      {
        id: 'sundarbans',
        label: 'Sundarbans',
        ownerId: 'neutral',
        center: { x: 465, y: 765 },
        initialTroops: 20,
        structureType: 'slow_field_hub',
        polygon: [
          { x: 335, y: 625 }, { x: 565, y: 645 }, { x: 590, y: 855 },
          { x: 345, y: 830 },
        ],
      },
      {
        id: 'brahmaputra',
        label: 'Guwahati',
        ownerId: 'neutral',
        center: { x: 445, y: 485 },
        initialTroops: 24,
        structureType: 'turret_base',
        polygon: [
          { x: 285, y: 365 }, { x: 365, y: 315 }, { x: 570, y: 365 },
          { x: 565, y: 645 }, { x: 335, y: 625 },
        ],
      },
      {
        id: 'shillong',
        label: 'Shillong',
        ownerId: 'neutral',
        center: { x: 495, y: 235 },
        initialTroops: 18,
        polygon: [
          { x: 345, y: 118 }, { x: 610, y: 115 }, { x: 615, y: 335 },
          { x: 570, y: 365 }, { x: 365, y: 315 },
        ],
      },
      {
        id: 'kaziranga',
        label: 'Dibrugarh',
        ownerId: 'rival_2',
        center: { x: 685, y: 245 },
        initialTroops: 30,
        polygon: [
          { x: 610, y: 115 }, { x: 755, y: 155 }, { x: 748, y: 395 },
          { x: 615, y: 335 },
        ],
      },
      {
        id: 'imphal',
        label: 'Imphal',
        ownerId: 'neutral',
        center: { x: 670, y: 500 },
        initialTroops: 20,
        polygon: [
          { x: 570, y: 365 }, { x: 615, y: 335 }, { x: 748, y: 395 },
          { x: 740, y: 640 }, { x: 565, y: 645 },
        ],
      },
      {
        id: 'agartala',
        label: 'Agartala',
        ownerId: 'rival_3',
        center: { x: 665, y: 760 },
        initialTroops: 30,
        polygon: [
          { x: 565, y: 645 }, { x: 740, y: 640 }, { x: 725, y: 865 },
          { x: 590, y: 855 },
        ],
      },
    ],
    hazards: [
      {
        id: 'turret_guwahati',
        type: 'RADAR_TURRET',
        associatedNodeId: 'brahmaputra',
        center: { x: 445, y: 485 },
        radius: 185,
        fireRate: 4.2,
      },
      {
        id: 'slow_brahmaputra',
        type: 'SLOW_FIELD',
        associatedNodeId: 'brahmaputra',
        center: { x: 445, y: 485 },
        radius: 95,
        speedMultiplier: 0.4,
      },
      {
        id: 'slow_sundarbans',
        type: 'SLOW_FIELD',
        associatedNodeId: 'sundarbans',
        center: { x: 465, y: 765 },
        radius: 105,
        speedMultiplier: 0.45,
      },
    ],
  },

  // LEVEL 6 — United India Finale (Full 16-Region Subcontinent Campaign)
  {
    id: 'lvl_6_bharat_samrat',
    levelNumber: 6,
    nameKey: 'mapBharatSamrat',
    fallbackName: 'United India Finale',
    regionLabel: 'All India',
    difficulty: 'HARD',
    mode: 'CAMPAIGN',
    viewBox: { width: 800, height: 960 },
    rewardCoins: 480,
    nodes: Object.entries(INDIA_STATES_POLYGONS).map(([id, state]) => {
      let ownerId: 'neutral' | 'player' | 'rival_1' | 'rival_2' | 'rival_3' = 'neutral';
      let initialTroops = 18;
      let structureType: 'standard_base' | 'turret_base' | 'slow_field_hub' = 'standard_base';

      if (id === 'kerala') {
        ownerId = 'player';
        initialTroops = 36;
      } else if (id === 'jk_ladakh') {
        ownerId = 'rival_1';
        initialTroops = 34;
      } else if (id === 'northeast') {
        ownerId = 'rival_2';
        initialTroops = 34;
      } else if (id === 'gujarat') {
        ownerId = 'rival_3';
        initialTroops = 32;
      } else if (id === 'mp_cg') {
        initialTroops = 26;
        structureType = 'turret_base';
      } else if (id === 'telangana') {
        initialTroops = 22;
        structureType = 'slow_field_hub';
      }

      return {
        id,
        label: state.label,
        ownerId,
        center: state.center,
        polygon: state.polygon,
        initialTroops,
        structureType,
      };
    }),
    hazards: [
      {
        id: 'turret_mp_central',
        type: 'RADAR_TURRET',
        associatedNodeId: 'mp_cg',
        center: INDIA_STATES_POLYGONS.mp_cg.center,
        radius: 175,
        fireRate: 4.2,
      },
      {
        id: 'slow_deccan_central',
        type: 'SLOW_FIELD',
        associatedNodeId: 'telangana',
        center: INDIA_STATES_POLYGONS.telangana.center,
        radius: 105,
        speedMultiplier: 0.42,
      },
    ],
  },
];

// 4-Player All-India Arena
export const PVP_ARENA_MAP: MapDefinition = {
  id: 'arena_akhand_bharat',
  levelNumber: 99,
  nameKey: 'mapAkhandArena',
  fallbackName: 'All-India 4P Arena',
  regionLabel: 'All India Arena',
  difficulty: 'ARENA',
  mode: 'PVP_ARENA',
  viewBox: { width: 800, height: 960 },
  neutralGrowthRate: 0.22,
  rewardCoins: 350,
  nodes: Object.entries(INDIA_STATES_POLYGONS).map(([id, state]) => {
    let ownerId: 'neutral' | 'player' | 'rival_1' | 'rival_2' | 'rival_3' = 'neutral';
    let initialTroops = 20;
    let structureType: 'standard_base' | 'turret_base' | 'slow_field_hub' = 'standard_base';

    if (id === 'tamilnadu') {
      ownerId = 'player';
      initialTroops = 34;
    } else if (id === 'punjab_hp') {
      ownerId = 'rival_1';
      initialTroops = 34;
    } else if (id === 'gujarat') {
      ownerId = 'rival_2';
      initialTroops = 34;
    } else if (id === 'bengal') {
      ownerId = 'rival_3';
      initialTroops = 34;
    } else if (id === 'mp_cg') {
      initialTroops = 28;
      structureType = 'turret_base';
    }

    return {
      id,
      label: state.label,
      ownerId,
      center: state.center,
      polygon: state.polygon,
      initialTroops,
      structureType,
    };
  }),
  hazards: [
    {
      id: 'arena_turret_mp',
      type: 'RADAR_TURRET',
      associatedNodeId: 'mp_cg',
      center: INDIA_STATES_POLYGONS.mp_cg.center,
      radius: 165,
      fireRate: 3.6,
    },
  ],
};

// Inclusive Unity Festival Arena (Shared Cities Across India)
export const FESTIVE_EVENT_MAP: MapDefinition = {
  id: 'festive_utsav_mandala',
  levelNumber: 100,
  nameKey: 'mapFestiveMandala',
  fallbackName: 'Unity Festival Arena',
  regionLabel: 'All-Faiths Celebration',
  difficulty: 'ARENA',
  mode: 'FESTIVE',
  viewBox: { width: 800, height: 960 },
  neutralGrowthRate: 0.15,
  rewardCoins: 500,
  nodes: [
    {
      id: 'mandala_core',
      label: 'Nagpur Hub',
      ownerId: 'neutral',
      center: { x: 400, y: 480 },
      initialTroops: 30,
      structureType: 'turret_base',
      polygon: [
        { x: 400, y: 365 }, { x: 505, y: 425 }, { x: 505, y: 535 },
        { x: 400, y: 595 }, { x: 295, y: 535 }, { x: 295, y: 425 },
      ],
    },
    {
      id: 'petal_n',
      label: 'Amritsar',
      ownerId: 'rival_1',
      center: { x: 400, y: 195 },
      initialTroops: 34,
      polygon: [
        { x: 280, y: 115 }, { x: 520, y: 115 }, { x: 560, y: 270 },
        { x: 400, y: 365 }, { x: 240, y: 270 },
      ],
    },
    {
      id: 'petal_s',
      label: 'Thrissur',
      ownerId: 'player',
      center: { x: 400, y: 765 },
      initialTroops: 34,
      polygon: [
        { x: 400, y: 595 }, { x: 560, y: 690 }, { x: 520, y: 855 },
        { x: 280, y: 855 }, { x: 240, y: 690 },
      ],
    },
    {
      id: 'petal_w',
      label: 'Panaji',
      ownerId: 'rival_2',
      center: { x: 160, y: 480 },
      initialTroops: 34,
      polygon: [
        { x: 68, y: 350 }, { x: 240, y: 270 }, { x: 295, y: 425 },
        { x: 295, y: 535 }, { x: 240, y: 690 }, { x: 68, y: 610 },
      ],
    },
    {
      id: 'petal_e',
      label: 'Kolkata',
      ownerId: 'rival_3',
      center: { x: 640, y: 480 },
      initialTroops: 34,
      polygon: [
        { x: 560, y: 270 }, { x: 732, y: 350 }, { x: 732, y: 610 },
        { x: 560, y: 690 }, { x: 505, y: 535 }, { x: 505, y: 425 },
      ],
    },
    {
      id: 'diya_nw',
      label: 'Ajmer',
      ownerId: 'neutral',
      center: { x: 185, y: 215 },
      initialTroops: 14,
      polygon: [
        { x: 88, y: 165 }, { x: 280, y: 115 }, { x: 240, y: 270 }, { x: 68, y: 350 },
      ],
    },
    {
      id: 'diya_ne',
      label: 'Bodh Gaya',
      ownerId: 'neutral',
      center: { x: 615, y: 215 },
      initialTroops: 14,
      polygon: [
        { x: 520, y: 115 }, { x: 712, y: 165 }, { x: 732, y: 350 }, { x: 560, y: 270 },
      ],
    },
    {
      id: 'diya_sw',
      label: 'Kochi',
      ownerId: 'neutral',
      center: { x: 185, y: 745 },
      initialTroops: 14,
      polygon: [
        { x: 68, y: 610 }, { x: 240, y: 690 }, { x: 280, y: 855 }, { x: 88, y: 795 },
      ],
    },
    {
      id: 'diya_se',
      label: 'Velankanni',
      ownerId: 'neutral',
      center: { x: 615, y: 745 },
      initialTroops: 14,
      polygon: [
        { x: 560, y: 690 }, { x: 732, y: 610 }, { x: 712, y: 795 }, { x: 520, y: 855 },
      ],
    },
  ],
  hazards: [
    {
      id: 'mandala_turret',
      type: 'RADAR_TURRET',
      associatedNodeId: 'mandala_core',
      center: { x: 400, y: 480 },
      radius: 175,
      fireRate: 3.8,
    },
    {
      id: 'mandala_slow',
      type: 'SLOW_FIELD',
      associatedNodeId: 'mandala_core',
      center: { x: 400, y: 480 },
      radius: 95,
      speedMultiplier: 0.45,
    },
  ],
};

export function getMapById(mapId: string): MapDefinition {
  if (mapId === PVP_ARENA_MAP.id) return PVP_ARENA_MAP;
  if (mapId === FESTIVE_EVENT_MAP.id) return FESTIVE_EVENT_MAP;
  return CAMPAIGN_MAPS.find((m) => m.id === mapId) ?? CAMPAIGN_MAPS[0];
}
