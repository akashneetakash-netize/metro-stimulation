/**
 * 100% Exact match theme configuration for Chennai Metro 3D (Vercel clone)
 */

export const THEME = {
  scene: {
    background: '#E7E6EF',
    fog: null, // No fog in reference, pure crisp isometric visibility
    ground: '#E9E8F0',
    sea: '#CFE0EC',
    river: '#CFE0EC',
    beach: '#EFE5D2',
    park: '#D9E9DF',
    airport: '#E3E5EA',
    runway: '#B9BCC8',
    buildings: {
      palette: [
        '#F7F7FA',
        '#F7F7FA',
        '#EEECF5',
        '#EAE3D9',
        '#E3E8F2',
        '#F2EFF7',
        '#E8E2EE',
        '#F4F1EA',
      ],
    },
    trees: {
      foliagePalette: ['#7CC6A0', '#6DBB95', '#8ACFAA', '#76BFA0'],
      trunk: '#BFAE9C',
    },
    lights: {
      hemiSky: '#FFFFFF',
      hemiGround: '#C7C4D8',
      hemiIntensity: 0.8,
      sunColor: '#FFFFFF',
      sunIntensity: 0.58,
    },
  },

  metro: {
    blueLine: '#2F6BEB',
    greenLine: '#14A06A',
    phase2: {
      line3: '#8B5CF6',
      line4: '#F08A24',
      line5: '#E5484D',
    },
    viaductDeck: '#F1F1F6',
    pillars: '#DCDBE6',
    concourse: '#FAFAFD',
    platformSurface: '#F2F1F7',
    platformEdgeStripe: '#F2C94C',
    canopy: '#FFFFFF',
  },

  train: {
    body: '#FBFBFE',
    windows: '#353B52',
    roof: '#DFE0EA',
    doors: '#B8BED0',
    glow: '#FFE6A0',
    cab: '#2A2F44',
  },

  ui: {
    bg: '#E7E6EF',
    card: 'rgba(255, 255, 255, 0.86)',
    cardSolid: '#FFFFFF',
    ink: '#14151C',
    muted: '#6C6E82',
    hair: '#E3E2EC',
    chip: '#F4F3F9',
    blue: '#2F6BEB',
    green: '#14A06A',
    amber: '#F2B53A',
    dark: '#2C2F3D',
    infoBanner: '#2E3140',
    stationHighlight: '#F5B72A',
  },
} as const;
