import gameState from '../../state/GameState.js'
import { PLAYERS } from '../config/unitTypes.js'
import City from '../entities/City.js'

const QUADRANTS = {
  TOP_LEFT: 'topLeft',
  TOP_RIGHT: 'topRight',
  BOTTOM_LEFT: 'bottomLeft',
  BOTTOM_RIGHT: 'bottomRight',
}

const OPPOSITE_CORNERS = {
  [QUADRANTS.TOP_LEFT]: QUADRANTS.BOTTOM_RIGHT,
  [QUADRANTS.BOTTOM_RIGHT]: QUADRANTS.TOP_LEFT,
  [QUADRANTS.TOP_RIGHT]: QUADRANTS.BOTTOM_LEFT,
  [QUADRANTS.BOTTOM_LEFT]: QUADRANTS.TOP_RIGHT,
}

class MapManager {
  constructor() {
    this.mapSize = 16
    this.quadrantSize = 8
    this.citiesPerQuadrant = 3
    this.minCityDistance = 3 // At least 2 spaces between cities means distance of 3
  }

  generateMap() {
    gameState.reset()

    // Randomly assign starting quadrants to players
    const quadrantKeys = Object.values(QUADRANTS)
    const playerAQuadrant = quadrantKeys[Math.floor(Math.random() * 4)]
    const playerBQuadrant = OPPOSITE_CORNERS[playerAQuadrant]

    // Generate cities for each quadrant
    Object.values(QUADRANTS).forEach(quadrant => {
      let owner = PLAYERS.NONE
      if (quadrant === playerAQuadrant) owner = PLAYERS.A
      else if (quadrant === playerBQuadrant) owner = PLAYERS.B

      this.generateCitiesForQuadrant(quadrant, owner)
    })

    return {
      playerAQuadrant,
      playerBQuadrant,
    }
  }

  getQuadrantBounds(quadrant) {
    const half = this.quadrantSize
    switch (quadrant) {
      case QUADRANTS.TOP_LEFT:
        return { minX: 0, maxX: half - 1, minY: 0, maxY: half - 1 }
      case QUADRANTS.TOP_RIGHT:
        return { minX: half, maxX: this.mapSize - 1, minY: 0, maxY: half - 1 }
      case QUADRANTS.BOTTOM_LEFT:
        return { minX: 0, maxX: half - 1, minY: half, maxY: this.mapSize - 1 }
      case QUADRANTS.BOTTOM_RIGHT:
        return { minX: half, maxX: this.mapSize - 1, minY: half, maxY: this.mapSize - 1 }
      default:
        return null
    }
  }

  generateCitiesForQuadrant(quadrant, owner) {
    const bounds = this.getQuadrantBounds(quadrant)
    const cities = []

    for (let i = 0; i < this.citiesPerQuadrant; i++) {
      let attempts = 0
      const maxAttempts = 100

      while (attempts < maxAttempts) {
        const x = bounds.minX + Math.floor(Math.random() * (bounds.maxX - bounds.minX + 1))
        const y = bounds.minY + Math.floor(Math.random() * (bounds.maxY - bounds.minY + 1))

        if (this.isValidCityPosition(x, y, cities)) {
          const city = new City(x, y, owner)
          cities.push(city)
          gameState.addCity(city)
          break
        }

        attempts++
      }

      if (attempts >= maxAttempts) {
        console.warn(`Could not place city ${i + 1} in quadrant ${quadrant}`)
      }
    }

    return cities
  }

  isValidCityPosition(x, y, existingCities) {
    // Check distance from all existing cities
    for (const city of existingCities) {
      const distance = Math.max(Math.abs(city.x - x), Math.abs(city.y - y))
      if (distance < this.minCityDistance) {
        return false
      }
    }

    // Also check against cities already in game state
    for (const city of gameState.cities) {
      const distance = Math.max(Math.abs(city.x - x), Math.abs(city.y - y))
      if (distance < this.minCityDistance) {
        return false
      }
    }

    return true
  }

  getQuadrantForPosition(x, y) {
    const half = this.quadrantSize
    if (x < half && y < half) return QUADRANTS.TOP_LEFT
    if (x >= half && y < half) return QUADRANTS.TOP_RIGHT
    if (x < half && y >= half) return QUADRANTS.BOTTOM_LEFT
    return QUADRANTS.BOTTOM_RIGHT
  }
}

const mapManager = new MapManager()

export default mapManager
export { QUADRANTS, OPPOSITE_CORNERS }
