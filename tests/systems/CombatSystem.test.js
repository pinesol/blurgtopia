import { describe, it, expect, beforeEach } from 'vitest'
import combatSystem from '../../src/game/systems/CombatSystem.js'
import Unit from '../../src/game/entities/Unit.js'
import { UNIT_TYPES, PLAYERS } from '../../src/game/config/unitTypes.js'
import gameState from '../../src/state/GameState.js'

describe('CombatSystem', () => {
  beforeEach(() => {
    gameState.reset()
  })

  describe('resolveCombat', () => {
    it('should deal attacker strength as damage to defender', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5) // strength 3
      const defender = new Unit(UNIT_TYPES.TANK, PLAYERS.B, 6, 5) // HP 3
      gameState.addUnit(attacker)
      gameState.addUnit(defender)

      const result = combatSystem.resolveCombat(attacker, defender)

      expect(result.attackerDamageDealt).toBe(3)
      expect(result.defenderHPBefore).toBe(3)
    })

    it('should destroy defender if HP goes to 0', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5) // strength 3
      const defender = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.B, 6, 5) // HP 1
      gameState.addUnit(attacker)
      gameState.addUnit(defender)

      const result = combatSystem.resolveCombat(attacker, defender)

      expect(result.defenderDestroyed).toBe(true)
      expect(gameState.units).not.toContain(defender)
    })

    it('should allow defender counter-attack if not destroyed', () => {
      const attacker = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.A, 5, 5) // strength 2
      const defender = new Unit(UNIT_TYPES.TANK, PLAYERS.B, 6, 5) // strength 2, HP 3
      gameState.addUnit(attacker)
      gameState.addUnit(defender)

      const result = combatSystem.resolveCombat(attacker, defender)

      expect(result.defenderDestroyed).toBe(false)
      expect(result.defenderDamageDealt).toBe(2) // Tank strength
    })

    it('should destroy attacker if counter-attack kills them', () => {
      const attacker = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.A, 5, 5) // HP 1
      const defender = new Unit(UNIT_TYPES.TANK, PLAYERS.B, 6, 5) // strength 2
      gameState.addUnit(attacker)
      gameState.addUnit(defender)

      const result = combatSystem.resolveCombat(attacker, defender)

      expect(result.attackerDestroyed).toBe(true)
      expect(gameState.units).not.toContain(attacker)
    })
  })

  describe('canAttack', () => {
    it('should return true for adjacent enemy', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      const defender = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.B, 6, 5)
      attacker.hasActed = false
      gameState.currentPlayer = PLAYERS.A

      expect(combatSystem.canAttack(attacker, defender)).toBe(true)
    })

    it('should return false for friendly unit', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      const friendly = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 6, 5)
      attacker.hasActed = false
      gameState.currentPlayer = PLAYERS.A

      expect(combatSystem.canAttack(attacker, friendly)).toBe(false)
    })

    it('should return false for non-adjacent unit', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      const defender = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.B, 8, 5)
      attacker.hasActed = false
      gameState.currentPlayer = PLAYERS.A

      expect(combatSystem.canAttack(attacker, defender)).toBe(false)
    })
  })

  describe('wouldKill', () => {
    it('should return true if attack would kill defender', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5) // strength 3
      const defender = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.B, 6, 5) // HP 1

      expect(combatSystem.wouldKill(attacker, defender)).toBe(true)
    })

    it('should return false if attack would not kill defender', () => {
      const attacker = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.A, 5, 5) // strength 2
      const defender = new Unit(UNIT_TYPES.TANK, PLAYERS.B, 6, 5) // HP 3

      expect(combatSystem.wouldKill(attacker, defender)).toBe(false)
    })
  })

  describe('wouldDieFromCounterAttack', () => {
    it('should return true if attacker would die from counter', () => {
      const attacker = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.A, 5, 5) // HP 1
      const defender = new Unit(UNIT_TYPES.TANK, PLAYERS.B, 6, 5) // strength 2, HP 3

      expect(combatSystem.wouldDieFromCounterAttack(attacker, defender)).toBe(true)
    })

    it('should return false if attacker would kill defender', () => {
      const attacker = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5) // strength 3
      const defender = new Unit(UNIT_TYPES.CAVALRY, PLAYERS.B, 6, 5) // HP 1

      expect(combatSystem.wouldDieFromCounterAttack(attacker, defender)).toBe(false)
    })
  })
})
