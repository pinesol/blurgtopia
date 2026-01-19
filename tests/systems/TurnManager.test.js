import { describe, it, expect, beforeEach } from 'vitest'
import turnManager from '../../src/game/systems/TurnManager.js'
import gameState from '../../src/state/GameState.js'
import { PLAYERS } from '../../src/game/config/unitTypes.js'
import Unit from '../../src/game/entities/Unit.js'
import City from '../../src/game/entities/City.js'
import { UNIT_TYPES } from '../../src/game/config/unitTypes.js'

describe('TurnManager', () => {
  beforeEach(() => {
    gameState.reset()
  })

  describe('endTurn', () => {
    it('should switch from Player A to Player B', () => {
      gameState.currentPlayer = PLAYERS.A
      turnManager.endTurn()
      expect(gameState.currentPlayer).toBe(PLAYERS.B)
    })

    it('should switch from Player B to Player A', () => {
      gameState.currentPlayer = PLAYERS.B
      turnManager.endTurn()
      expect(gameState.currentPlayer).toBe(PLAYERS.A)
    })

    it('should increment turn number', () => {
      expect(gameState.turnNumber).toBe(1)
      turnManager.endTurn()
      expect(gameState.turnNumber).toBe(2)
      turnManager.endTurn()
      expect(gameState.turnNumber).toBe(3)
    })

    it('should reset all units hasActed flag', () => {
      const unit1 = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 0, 0)
      const unit2 = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.B, 5, 5)
      unit1.hasActed = true
      unit2.hasActed = true
      gameState.addUnit(unit1)
      gameState.addUnit(unit2)

      turnManager.endTurn()

      expect(unit1.hasActed).toBe(false)
      expect(unit2.hasActed).toBe(false)
    })

    it('should reset all cities hasProduced flag', () => {
      const city1 = new City(0, 0, PLAYERS.A)
      const city2 = new City(5, 5, PLAYERS.B)
      city1.hasProduced = true
      city2.hasProduced = true
      gameState.addCity(city1)
      gameState.addCity(city2)

      turnManager.endTurn()

      expect(city1.hasProduced).toBe(false)
      expect(city2.hasProduced).toBe(false)
    })

    it('should clear selection', () => {
      gameState.selectedUnit = {}
      gameState.selectedCity = {}

      turnManager.endTurn()

      expect(gameState.selectedUnit).toBe(null)
      expect(gameState.selectedCity).toBe(null)
    })
  })

  describe('processCityCaptures', () => {
    it('should capture city if unit occupied since previous turn', () => {
      const city = new City(5, 5, PLAYERS.B)
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      unit.occupyingCitySince = 1 // Started occupying on turn 1
      gameState.turnNumber = 2 // Current turn is 2
      gameState.addCity(city)
      gameState.addUnit(unit)

      turnManager.endTurn() // This processes captures

      expect(city.owner).toBe(PLAYERS.A)
    })

    it('should not capture city if unit just arrived this turn', () => {
      const city = new City(5, 5, PLAYERS.B)
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      unit.occupyingCitySince = 1 // Started occupying on turn 1
      gameState.turnNumber = 1 // Same turn
      gameState.addCity(city)
      gameState.addUnit(unit)

      turnManager.endTurn()

      // City should still be owned by B because capture happens after a full turn
      // The capture logic checks if occupyingCitySince < turnNumber
      expect(city.owner).toBe(PLAYERS.B)
    })
  })

  describe('checkWinCondition', () => {
    it('should return Player A when A owns all cities', () => {
      gameState.addCity(new City(0, 0, PLAYERS.A))
      gameState.addCity(new City(5, 5, PLAYERS.A))

      const winner = turnManager.checkWinCondition()

      expect(winner).toBe(PLAYERS.A)
      expect(gameState.gameOver).toBe(true)
      expect(gameState.winner).toBe(PLAYERS.A)
    })

    it('should return Player B when B owns all cities', () => {
      gameState.addCity(new City(0, 0, PLAYERS.B))
      gameState.addCity(new City(5, 5, PLAYERS.B))

      const winner = turnManager.checkWinCondition()

      expect(winner).toBe(PLAYERS.B)
      expect(gameState.gameOver).toBe(true)
      expect(gameState.winner).toBe(PLAYERS.B)
    })

    it('should return null when cities are split', () => {
      gameState.addCity(new City(0, 0, PLAYERS.A))
      gameState.addCity(new City(5, 5, PLAYERS.B))

      const winner = turnManager.checkWinCondition()

      expect(winner).toBe(null)
      expect(gameState.gameOver).toBe(false)
    })

    it('should return null when there are neutral cities', () => {
      gameState.addCity(new City(0, 0, PLAYERS.A))
      gameState.addCity(new City(5, 5, PLAYERS.NONE))

      const winner = turnManager.checkWinCondition()

      expect(winner).toBe(null)
      expect(gameState.gameOver).toBe(false)
    })
  })

  describe('hasActionsRemaining', () => {
    it('should return true if a unit can act', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 0, 0)
      unit.hasActed = false
      gameState.addUnit(unit)

      expect(turnManager.hasActionsRemaining(PLAYERS.A)).toBe(true)
    })

    it('should return true if a city can produce', () => {
      const city = new City(0, 0, PLAYERS.A)
      city.hasProduced = false
      gameState.addCity(city)

      expect(turnManager.hasActionsRemaining(PLAYERS.A)).toBe(true)
    })

    it('should return false if city has unit on it', () => {
      const city = new City(0, 0, PLAYERS.A)
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 0, 0)
      unit.hasActed = true
      gameState.addCity(city)
      gameState.addUnit(unit)

      expect(turnManager.hasActionsRemaining(PLAYERS.A)).toBe(false)
    })

    it('should return false if all units acted and cities produced', () => {
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 1, 1)
      const city = new City(0, 0, PLAYERS.A)
      unit.hasActed = true
      city.hasProduced = true
      gameState.addUnit(unit)
      gameState.addCity(city)

      expect(turnManager.hasActionsRemaining(PLAYERS.A)).toBe(false)
    })
  })
})
