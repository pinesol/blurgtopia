import { describe, it, expect, beforeEach } from 'vitest'
import City from '../../src/game/entities/City.js'
import { PLAYERS, PLAYER_COLORS } from '../../src/game/config/unitTypes.js'

describe('City', () => {
  describe('constructor', () => {
    it('should create city with correct position and owner', () => {
      const city = new City(5, 10, PLAYERS.A)
      expect(city.x).toBe(5)
      expect(city.y).toBe(10)
      expect(city.owner).toBe(PLAYERS.A)
    })

    it('should default to no owner', () => {
      const city = new City(0, 0)
      expect(city.owner).toBe(PLAYERS.NONE)
    })

    it('should start with hasProduced = false', () => {
      const city = new City(0, 0, PLAYERS.A)
      expect(city.hasProduced).toBe(false)
    })
  })

  describe('getColor', () => {
    it('should return blue for Player A', () => {
      const city = new City(0, 0, PLAYERS.A)
      expect(city.getColor()).toBe(PLAYER_COLORS.A)
    })

    it('should return red for Player B', () => {
      const city = new City(0, 0, PLAYERS.B)
      expect(city.getColor()).toBe(PLAYER_COLORS.B)
    })

    it('should return gray for unowned city', () => {
      const city = new City(0, 0)
      expect(city.getColor()).toBe(PLAYER_COLORS.NONE)
    })
  })

  describe('canProduce', () => {
    it('should return true for owned city that has not produced', () => {
      const city = new City(0, 0, PLAYERS.A)
      expect(city.canProduce(PLAYERS.A)).toBe(true)
    })

    it('should return false for city owned by other player', () => {
      const city = new City(0, 0, PLAYERS.B)
      expect(city.canProduce(PLAYERS.A)).toBe(false)
    })

    it('should return false if already produced this turn', () => {
      const city = new City(0, 0, PLAYERS.A)
      city.hasProduced = true
      expect(city.canProduce(PLAYERS.A)).toBe(false)
    })

    it('should return false for unowned city', () => {
      const city = new City(0, 0)
      expect(city.canProduce(PLAYERS.A)).toBe(false)
    })
  })

  describe('setProduced', () => {
    it('should set hasProduced to true', () => {
      const city = new City(0, 0, PLAYERS.A)
      city.setProduced()
      expect(city.hasProduced).toBe(true)
    })
  })

  describe('resetProduction', () => {
    it('should set hasProduced to false', () => {
      const city = new City(0, 0, PLAYERS.A)
      city.hasProduced = true
      city.resetProduction()
      expect(city.hasProduced).toBe(false)
    })
  })

  describe('setOwner', () => {
    it('should change city owner', () => {
      const city = new City(0, 0, PLAYERS.A)
      city.setOwner(PLAYERS.B)
      expect(city.owner).toBe(PLAYERS.B)
    })
  })
})
