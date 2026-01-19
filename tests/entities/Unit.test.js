import { describe, it, expect, beforeEach } from 'vitest'
import Unit from '../../src/game/entities/Unit.js'
import { UNIT_TYPES, PLAYERS } from '../../src/game/config/unitTypes.js'
import gameState from '../../src/state/GameState.js'

describe('Unit', () => {
  beforeEach(() => {
    gameState.reset()
  })

  describe('constructor', () => {
    it('should create infantry with correct stats', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 0, 0)
      expect(unit.type).toBe(UNIT_TYPES.INFANTRY)
      expect(unit.owner).toBe(PLAYERS.A)
      expect(unit.strength).toBe(3)
      expect(unit.maxHitPoints).toBe(2)
      expect(unit.currentHitPoints).toBe(2)
      expect(unit.speed).toBe(1)
    })

    it('should create cavalry with correct stats', () => {
      const unit = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.B, 5, 5)
      expect(unit.type).toBe(UNIT_TYPES.CAVALRY)
      expect(unit.owner).toBe(PLAYERS.B)
      expect(unit.strength).toBe(2)
      expect(unit.maxHitPoints).toBe(1)
      expect(unit.currentHitPoints).toBe(1)
      expect(unit.speed).toBe(3)
    })

    it('should create tank with correct stats', () => {
      const unit = new Unit(UNIT_TYPES.TANK, PLAYERS.A, 3, 3)
      expect(unit.type).toBe(UNIT_TYPES.TANK)
      expect(unit.strength).toBe(2)
      expect(unit.maxHitPoints).toBe(3)
      expect(unit.currentHitPoints).toBe(3)
      expect(unit.speed).toBe(1)
    })

    it('should start with hasActed = true (cannot act on creation turn)', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 0, 0)
      expect(unit.hasActed).toBe(true)
    })
  })

  describe('canAct', () => {
    it('should return false if unit has already acted', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 0, 0)
      unit.hasActed = true
      expect(unit.canAct()).toBe(false)
    })

    it('should return false if not current player turn', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.B, 0, 0)
      unit.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      expect(unit.canAct()).toBe(false)
    })

    it('should return true if can act and is current player', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 0, 0)
      unit.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      expect(unit.canAct()).toBe(true)
    })
  })

  describe('canMoveTo', () => {
    it('should allow movement within speed range', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      unit.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      expect(unit.canMoveTo(6, 5)).toBe(true) // 1 tile away
      expect(unit.canMoveTo(5, 6)).toBe(true) // 1 tile away
      expect(unit.canMoveTo(6, 6)).toBe(true) // diagonal, still 1 tile
    })

    it('should not allow movement beyond speed range', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      unit.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      expect(unit.canMoveTo(7, 5)).toBe(false) // 2 tiles away, infantry speed = 1
    })

    it('should allow cavalry to move 3 tiles', () => {
      const unit = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.A, 5, 5)
      unit.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      expect(unit.canMoveTo(8, 5)).toBe(true) // 3 tiles away
      expect(unit.canMoveTo(9, 5)).toBe(false) // 4 tiles away
    })

    it('should not allow movement to occupied tile', () => {
      const unit1 = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      const unit2 = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 6, 5)
      unit1.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      gameState.addUnit(unit1)
      gameState.addUnit(unit2)

      expect(unit1.canMoveTo(6, 5)).toBe(false)
    })

    it('should not allow movement outside map bounds', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 0, 0)
      unit.hasActed = false
      gameState.currentPlayer = PLAYERS.A

      expect(unit.canMoveTo(-1, 0)).toBe(false)
      expect(unit.canMoveTo(0, -1)).toBe(false)
    })
  })

  describe('getValidMoves', () => {
    it('should return empty array if unit cannot act', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      unit.hasActed = true
      expect(unit.getValidMoves()).toEqual([])
    })

    it('should return all valid moves for infantry', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      unit.hasActed = false
      gameState.currentPlayer = PLAYERS.A

      const moves = unit.getValidMoves()
      expect(moves.length).toBe(8) // 8 adjacent tiles for infantry (speed 1)
    })
  })

  describe('moveTo', () => {
    it('should update position on valid move', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      unit.hasActed = false
      gameState.currentPlayer = PLAYERS.A

      const result = unit.moveTo(6, 5)
      expect(result).toBe(true)
      expect(unit.x).toBe(6)
      expect(unit.y).toBe(5)
      expect(unit.hasActed).toBe(true)
    })

    it('should return false on invalid move', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      unit.hasActed = false
      gameState.currentPlayer = PLAYERS.A

      const result = unit.moveTo(10, 10) // Too far
      expect(result).toBe(false)
      expect(unit.x).toBe(5)
      expect(unit.y).toBe(5)
    })
  })

  describe('canAttack', () => {
    it('should allow attack on adjacent enemy', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      const defender = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.B, 6, 5)
      attacker.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      gameState.addUnit(attacker)
      gameState.addUnit(defender)

      expect(attacker.canAttack(6, 5)).toBe(true)
    })

    it('should not allow attack on friendly unit', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      const friendly = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 6, 5)
      attacker.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      gameState.addUnit(attacker)
      gameState.addUnit(friendly)

      expect(attacker.canAttack(6, 5)).toBe(false)
    })

    it('should not allow attack on non-adjacent unit', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      const defender = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.B, 8, 5)
      attacker.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      gameState.addUnit(attacker)
      gameState.addUnit(defender)

      expect(attacker.canAttack(8, 5)).toBe(false)
    })
  })

  describe('attack', () => {
    it('should deal damage equal to strength', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5) // strength 3
      const defender = new Unit(UNIT_TYPES.TANK, PLAYERS.B, 6, 5) // HP 3
      attacker.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      gameState.addUnit(attacker)
      gameState.addUnit(defender)

      const result = attacker.attack(defender)

      expect(result.attackerDamageDealt).toBe(3)
      expect(defender.currentHitPoints).toBe(0)
      expect(result.defenderDestroyed).toBe(true)
    })

    it('should receive counter-attack damage if defender survives', () => {
      const attacker = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.A, 5, 5) // strength 2, HP 1
      const defender = new Unit(UNIT_TYPES.TANK, PLAYERS.B, 6, 5) // strength 2, HP 3
      attacker.hasActed = false
      gameState.currentPlayer = PLAYERS.A
      gameState.addUnit(attacker)
      gameState.addUnit(defender)

      const result = attacker.attack(defender)

      expect(defender.currentHitPoints).toBe(1) // 3 - 2 = 1
      expect(result.defenderDamageDealt).toBe(2)
      expect(attacker.currentHitPoints).toBe(-1)
      expect(result.attackerDestroyed).toBe(true)
    })
  })
})
