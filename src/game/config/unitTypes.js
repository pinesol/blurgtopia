export const UNIT_TYPES = {
  INFANTRY: 'infantry',
  CAVALRY: 'cavalry',
  TANK: 'tank',
}

export const UNIT_STATS = {
  [UNIT_TYPES.INFANTRY]: {
    name: 'Infantry',
    strength: 3,
    hitPoints: 2,
    speed: 1,
    color: 0x555555,
  },
  [UNIT_TYPES.CAVALRY]: {
    name: 'Cavalry',
    strength: 2,
    hitPoints: 1,
    speed: 3,
    color: 0x666666,
  },
  [UNIT_TYPES.TANK]: {
    name: 'Tank',
    strength: 2,
    hitPoints: 3,
    speed: 1,
    color: 0x444444,
  },
}

export const PLAYER_COLORS = {
  A: 0x4169e1, // Blue
  B: 0xdc143c, // Red
  NONE: 0x808080, // Gray
}

export const PLAYERS = {
  A: 'A',
  B: 'B',
  NONE: null,
}
