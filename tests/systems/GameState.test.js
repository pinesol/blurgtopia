import { describe, it, expect, beforeEach, vi } from 'vitest'
import gameState from '../../src/state/GameState.js'
import { PLAYERS } from '../../src/game/config/unitTypes.js'
import Unit from '../../src/game/entities/Unit.js'
import City from '../../src/game/entities/City.js'

describe('GameState', () => {
  beforeEach(() => {
    gameState.reset()
  })

  describe('reset', () => {
    it('should reset all state to initial values', () => {
      gameState.currentPlayer = PLAYERS.B
      gameState.turnNumber = 5
      gameState.gameOver = true
      gameState.winner = PLAYERS.A

      gameState.reset()

      expect(gameState.currentPlayer).toBe(PLAYERS.A)
      expect(gameState.turnNumber).toBe(1)
      expect(gameState.gameOver).toBe(false)
      expect(gameState.winner).toBe(null)
      expect(gameState.units).toEqual([])
      expect(gameState.cities).toEqual([])
    })
  })

  describe('subscribe/notify', () => {
    it('should call subscribers when notified', () => {
      const listener = vi.fn()
      gameState.subscribe(listener)
      gameState.notify()
      expect(listener).toHaveBeenCalledWith(gameState)
    })

    it('should allow unsubscribing', () => {
      const listener = vi.fn()
      const unsubscribe = gameState.subscribe(listener)
      unsubscribe()
      gameState.notify()
      expect(listener).not.toHaveBeenCalled()
    })
  })

  describe('unit management', () => {
    it('should add units', () => {
      const unit = { x: 0, y: 0 }
      gameState.addUnit(unit)
      expect(gameState.units).toContain(unit)
    })

    it('should remove units', () => {
      const unit = { x: 0, y: 0 }
      gameState.addUnit(unit)
      gameState.removeUnit(unit)
      expect(gameState.units).not.toContain(unit)
    })

    it('should get unit at position', () => {
      const unit = { x: 5, y: 10 }
      gameState.addUnit(unit)
      expect(gameState.getUnitAt(5, 10)).toBe(unit)
      expect(gameState.getUnitAt(0, 0)).toBeUndefined()
    })
  })

  describe('city management', () => {
    it('should add cities', () => {
      const city = { x: 0, y: 0 }
      gameState.addCity(city)
      expect(gameState.cities).toContain(city)
    })

    it('should get city at position', () => {
      const city = { x: 5, y: 10 }
      gameState.addCity(city)
      expect(gameState.getCityAt(5, 10)).toBe(city)
      expect(gameState.getCityAt(0, 0)).toBeUndefined()
    })
  })

  describe('selection', () => {
    it('should set selected unit and clear city selection', () => {
      const unit = { x: 0, y: 0 }
      const city = { x: 1, y: 1 }
      gameState.selectedCity = city

      gameState.setSelectedUnit(unit)

      expect(gameState.selectedUnit).toBe(unit)
      expect(gameState.selectedCity).toBe(null)
    })

    it('should set selected city and clear unit selection', () => {
      const unit = { x: 0, y: 0 }
      const city = { x: 1, y: 1 }
      gameState.selectedUnit = unit

      gameState.setSelectedCity(city)

      expect(gameState.selectedCity).toBe(city)
      expect(gameState.selectedUnit).toBe(null)
    })

    it('should clear both selections', () => {
      gameState.selectedUnit = { x: 0, y: 0 }
      gameState.selectedCity = { x: 1, y: 1 }

      gameState.clearSelection()

      expect(gameState.selectedUnit).toBe(null)
      expect(gameState.selectedCity).toBe(null)
    })
  })

  describe('isAdjacent', () => {
    it('should return true for adjacent tiles', () => {
      expect(gameState.isAdjacent(5, 5, 6, 5)).toBe(true) // right
      expect(gameState.isAdjacent(5, 5, 4, 5)).toBe(true) // left
      expect(gameState.isAdjacent(5, 5, 5, 6)).toBe(true) // down
      expect(gameState.isAdjacent(5, 5, 5, 4)).toBe(true) // up
      expect(gameState.isAdjacent(5, 5, 6, 6)).toBe(true) // diagonal
    })

    it('should return false for same tile', () => {
      expect(gameState.isAdjacent(5, 5, 5, 5)).toBe(false)
    })

    it('should return false for non-adjacent tiles', () => {
      expect(gameState.isAdjacent(5, 5, 7, 5)).toBe(false)
      expect(gameState.isAdjacent(5, 5, 5, 7)).toBe(false)
    })
  })

  describe('isValidPosition', () => {
    it('should return true for valid positions', () => {
      expect(gameState.isValidPosition(0, 0)).toBe(true)
      expect(gameState.isValidPosition(15, 15)).toBe(true)
      expect(gameState.isValidPosition(8, 8)).toBe(true)
    })

    it('should return false for positions outside map', () => {
      expect(gameState.isValidPosition(-1, 0)).toBe(false)
      expect(gameState.isValidPosition(0, -1)).toBe(false)
      expect(gameState.isValidPosition(16, 0)).toBe(false)
      expect(gameState.isValidPosition(0, 16)).toBe(false)
    })
  })

  describe('checkWinCondition', () => {
    it('should set gameOver when player A owns all cities', () => {
      gameState.addCity(new City(0, 0, PLAYERS.A))
      gameState.addCity(new City(1, 1, PLAYERS.A))
      gameState.addCity(new City(2, 2, PLAYERS.A))

      gameState.checkWinCondition()

      expect(gameState.gameOver).toBe(true)
      expect(gameState.winner).toBe(PLAYERS.A)
    })

    it('should set gameOver when player B owns all cities', () => {
      gameState.addCity(new City(0, 0, PLAYERS.B))
      gameState.addCity(new City(1, 1, PLAYERS.B))

      gameState.checkWinCondition()

      expect(gameState.gameOver).toBe(true)
      expect(gameState.winner).toBe(PLAYERS.B)
    })

    it('should not set gameOver when cities are split', () => {
      gameState.addCity(new City(0, 0, PLAYERS.A))
      gameState.addCity(new City(1, 1, PLAYERS.B))

      gameState.checkWinCondition()

      expect(gameState.gameOver).toBe(false)
      expect(gameState.winner).toBe(null)
    })
  })
})
