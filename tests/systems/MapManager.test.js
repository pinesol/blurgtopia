import { describe, it, expect, beforeEach } from 'vitest'
import mapManager, { QUADRANTS, OPPOSITE_CORNERS } from '../../src/game/systems/MapManager.js'
import gameState from '../../src/state/GameState.js'
import { PLAYERS } from '../../src/game/config/unitTypes.js'

describe('MapManager', () => {
  beforeEach(() => {
    gameState.reset()
  })

  describe('getQuadrantBounds', () => {
    it('should return correct bounds for top-left quadrant', () => {
      const bounds = mapManager.getQuadrantBounds(QUADRANTS.TOP_LEFT)
      expect(bounds).toEqual({ minX: 0, maxX: 7, minY: 0, maxY: 7 })
    })

    it('should return correct bounds for top-right quadrant', () => {
      const bounds = mapManager.getQuadrantBounds(QUADRANTS.TOP_RIGHT)
      expect(bounds).toEqual({ minX: 8, maxX: 15, minY: 0, maxY: 7 })
    })

    it('should return correct bounds for bottom-left quadrant', () => {
      const bounds = mapManager.getQuadrantBounds(QUADRANTS.BOTTOM_LEFT)
      expect(bounds).toEqual({ minX: 0, maxX: 7, minY: 8, maxY: 15 })
    })

    it('should return correct bounds for bottom-right quadrant', () => {
      const bounds = mapManager.getQuadrantBounds(QUADRANTS.BOTTOM_RIGHT)
      expect(bounds).toEqual({ minX: 8, maxX: 15, minY: 8, maxY: 15 })
    })
  })

  describe('getQuadrantForPosition', () => {
    it('should identify top-left quadrant', () => {
      expect(mapManager.getQuadrantForPosition(0, 0)).toBe(QUADRANTS.TOP_LEFT)
      expect(mapManager.getQuadrantForPosition(7, 7)).toBe(QUADRANTS.TOP_LEFT)
    })

    it('should identify top-right quadrant', () => {
      expect(mapManager.getQuadrantForPosition(8, 0)).toBe(QUADRANTS.TOP_RIGHT)
      expect(mapManager.getQuadrantForPosition(15, 7)).toBe(QUADRANTS.TOP_RIGHT)
    })

    it('should identify bottom-left quadrant', () => {
      expect(mapManager.getQuadrantForPosition(0, 8)).toBe(QUADRANTS.BOTTOM_LEFT)
      expect(mapManager.getQuadrantForPosition(7, 15)).toBe(QUADRANTS.BOTTOM_LEFT)
    })

    it('should identify bottom-right quadrant', () => {
      expect(mapManager.getQuadrantForPosition(8, 8)).toBe(QUADRANTS.BOTTOM_RIGHT)
      expect(mapManager.getQuadrantForPosition(15, 15)).toBe(QUADRANTS.BOTTOM_RIGHT)
    })
  })

  describe('generateMap', () => {
    it('should generate 12 cities (3 per quadrant)', () => {
      mapManager.generateMap()
      expect(gameState.cities.length).toBe(12)
    })

    it('should assign player quadrants at opposite corners', () => {
      const result = mapManager.generateMap()
      expect(OPPOSITE_CORNERS[result.playerAQuadrant]).toBe(result.playerBQuadrant)
    })

    it('should have Player A own cities in their quadrant', () => {
      const result = mapManager.generateMap()
      const bounds = mapManager.getQuadrantBounds(result.playerAQuadrant)

      const playerACities = gameState.cities.filter(c => c.owner === PLAYERS.A)
      expect(playerACities.length).toBe(3)

      playerACities.forEach(city => {
        expect(city.x).toBeGreaterThanOrEqual(bounds.minX)
        expect(city.x).toBeLessThanOrEqual(bounds.maxX)
        expect(city.y).toBeGreaterThanOrEqual(bounds.minY)
        expect(city.y).toBeLessThanOrEqual(bounds.maxY)
      })
    })

    it('should have Player B own cities in their quadrant', () => {
      const result = mapManager.generateMap()
      const bounds = mapManager.getQuadrantBounds(result.playerBQuadrant)

      const playerBCities = gameState.cities.filter(c => c.owner === PLAYERS.B)
      expect(playerBCities.length).toBe(3)

      playerBCities.forEach(city => {
        expect(city.x).toBeGreaterThanOrEqual(bounds.minX)
        expect(city.x).toBeLessThanOrEqual(bounds.maxX)
        expect(city.y).toBeGreaterThanOrEqual(bounds.minY)
        expect(city.y).toBeLessThanOrEqual(bounds.maxY)
      })
    })

    it('should have 6 neutral cities in non-player quadrants', () => {
      mapManager.generateMap()
      const neutralCities = gameState.cities.filter(c => c.owner === PLAYERS.NONE)
      expect(neutralCities.length).toBe(6)
    })

    it('should ensure cities are at least 3 tiles apart', () => {
      mapManager.generateMap()

      for (let i = 0; i < gameState.cities.length; i++) {
        for (let j = i + 1; j < gameState.cities.length; j++) {
          const city1 = gameState.cities[i]
          const city2 = gameState.cities[j]
          const distance = Math.max(
            Math.abs(city1.x - city2.x),
            Math.abs(city1.y - city2.y)
          )
          expect(distance).toBeGreaterThanOrEqual(3)
        }
      }
    })
  })

  describe('isValidCityPosition', () => {
    it('should return true for position with no nearby cities', () => {
      expect(mapManager.isValidCityPosition(5, 5, [])).toBe(true)
    })

    it('should return false for position too close to existing city', () => {
      const existingCities = [{ x: 5, y: 5 }]
      expect(mapManager.isValidCityPosition(6, 5, existingCities)).toBe(false) // 1 tile away
      expect(mapManager.isValidCityPosition(7, 5, existingCities)).toBe(false) // 2 tiles away
    })

    it('should return true for position far enough from existing city', () => {
      const existingCities = [{ x: 5, y: 5 }]
      expect(mapManager.isValidCityPosition(8, 5, existingCities)).toBe(true) // 3 tiles away
    })
  })

  describe('OPPOSITE_CORNERS', () => {
    it('should define correct opposite corners', () => {
      expect(OPPOSITE_CORNERS[QUADRANTS.TOP_LEFT]).toBe(QUADRANTS.BOTTOM_RIGHT)
      expect(OPPOSITE_CORNERS[QUADRANTS.BOTTOM_RIGHT]).toBe(QUADRANTS.TOP_LEFT)
      expect(OPPOSITE_CORNERS[QUADRANTS.TOP_RIGHT]).toBe(QUADRANTS.BOTTOM_LEFT)
      expect(OPPOSITE_CORNERS[QUADRANTS.BOTTOM_LEFT]).toBe(QUADRANTS.TOP_RIGHT)
    })
  })
})
