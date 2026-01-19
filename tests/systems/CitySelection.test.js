import { describe, it, expect, beforeEach, vi } from 'vitest'
import gameState from '../../src/state/GameState.js'
import { PLAYERS } from '../../src/game/config/unitTypes.js'
import City from '../../src/game/entities/City.js'
import Unit from '../../src/game/entities/Unit.js'
import { UNIT_TYPES } from '../../src/game/config/unitTypes.js'
import { setCallbacks, getCallbacks } from '../../src/game/callbacks.js'

describe('City Selection', () => {
  beforeEach(() => {
    gameState.reset()
  })

  describe('selecting a city for production', () => {
    it('should allow selecting an owned city without a unit on it', () => {
      const city = new City(5, 5, PLAYERS.A)
      gameState.addCity(city)
      gameState.currentPlayer = PLAYERS.A

      // Simulate the selection logic from MainScene.handleClick
      const clickedCity = gameState.getCityAt(5, 5)
      const hasUnitOnCity = gameState.getUnitAt(5, 5)

      const canSelect = clickedCity &&
                        clickedCity.owner === gameState.currentPlayer &&
                        !hasUnitOnCity

      expect(canSelect).toBe(true)
    })

    it('should not allow selecting a city owned by opponent', () => {
      const city = new City(5, 5, PLAYERS.B)
      gameState.addCity(city)
      gameState.currentPlayer = PLAYERS.A

      const clickedCity = gameState.getCityAt(5, 5)
      const hasUnitOnCity = gameState.getUnitAt(5, 5)

      const canSelect = clickedCity &&
                        clickedCity.owner === gameState.currentPlayer &&
                        !hasUnitOnCity

      expect(canSelect).toBe(false)
    })

    it('should not allow selecting a neutral city', () => {
      const city = new City(5, 5, PLAYERS.NONE)
      gameState.addCity(city)
      gameState.currentPlayer = PLAYERS.A

      const clickedCity = gameState.getCityAt(5, 5)
      const hasUnitOnCity = gameState.getUnitAt(5, 5)

      const canSelect = clickedCity &&
                        clickedCity.owner === gameState.currentPlayer &&
                        !hasUnitOnCity

      expect(canSelect).toBe(false)
    })

    it('should not allow selecting a city with a unit on it', () => {
      const city = new City(5, 5, PLAYERS.A)
      const unit = new Unit(UNIT_TYPES.INFANTRY, PLAYERS.A, 5, 5)
      gameState.addCity(city)
      gameState.addUnit(unit)
      gameState.currentPlayer = PLAYERS.A

      const clickedCity = gameState.getCityAt(5, 5)
      const hasUnitOnCity = gameState.getUnitAt(5, 5)

      const canSelect = clickedCity &&
                        clickedCity.owner === gameState.currentPlayer &&
                        !hasUnitOnCity

      expect(canSelect).toBe(false)
    })

    it('should call onCitySelected callback when city is selected', () => {
      const city = new City(5, 5, PLAYERS.A)
      gameState.addCity(city)
      gameState.currentPlayer = PLAYERS.A

      const onCitySelected = vi.fn()
      const callbacks = { onCitySelected }

      // Simulate the selection logic from MainScene.handleClick
      const clickedCity = gameState.getCityAt(5, 5)
      const hasUnitOnCity = gameState.getUnitAt(5, 5)

      if (clickedCity && clickedCity.owner === gameState.currentPlayer && !hasUnitOnCity) {
        gameState.setSelectedCity(clickedCity)
        if (callbacks.onCitySelected) {
          callbacks.onCitySelected(clickedCity)
        }
      }

      expect(onCitySelected).toHaveBeenCalledTimes(1)
      expect(onCitySelected).toHaveBeenCalledWith(city)
      expect(gameState.selectedCity).toBe(city)
    })

    it('should set selectedCity in gameState when city is clicked', () => {
      const city = new City(5, 5, PLAYERS.A)
      gameState.addCity(city)
      gameState.currentPlayer = PLAYERS.A

      gameState.setSelectedCity(city)

      expect(gameState.selectedCity).toBe(city)
      expect(gameState.selectedUnit).toBe(null)
    })
  })

  describe('callbacks module integration', () => {
    beforeEach(() => {
      // Reset callbacks before each test
      setCallbacks({ onCitySelected: null })
    })

    it('should store and retrieve callbacks via shared module', () => {
      const onCitySelected = vi.fn()

      // Simulate what createGame does
      setCallbacks({ onCitySelected })

      // Simulate what MainScene does
      const callbacks = getCallbacks()

      expect(callbacks.onCitySelected).toBe(onCitySelected)
    })

    it('should allow callbacks to be set before game creation and retrieved in scene', () => {
      const onCitySelected = vi.fn()
      const city = new City(5, 5, PLAYERS.A)

      // This simulates the order of operations:
      // 1. createGame calls setCallbacks
      setCallbacks({ onCitySelected })

      // 2. Scene create() calls getCallbacks()
      const callbacks = getCallbacks()

      // 3. handleClick uses the callbacks
      if (callbacks.onCitySelected) {
        callbacks.onCitySelected(city)
      }

      expect(onCitySelected).toHaveBeenCalledWith(city)
    })

    it('should handle missing callbacks gracefully', () => {
      setCallbacks({ onCitySelected: null })

      const callbacks = getCallbacks()

      expect(callbacks.onCitySelected).toBeNull()

      // Should not throw when checking callback
      if (callbacks.onCitySelected) {
        callbacks.onCitySelected({})
      }
    })
  })
})
