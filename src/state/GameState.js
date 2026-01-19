import { PLAYERS } from '../game/config/unitTypes.js'

class GameState {
  constructor() {
    this.reset()
  }

  reset() {
    this.currentPlayer = PLAYERS.A
    this.units = []
    this.cities = []
    this.mapSize = 16
    this.selectedUnit = null
    this.selectedCity = null
    this.gameOver = false
    this.winner = null
    this.turnNumber = 1
    this.listeners = new Set()
  }

  subscribe(listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  notify() {
    this.listeners.forEach(listener => listener(this))
  }

  addUnit(unit) {
    this.units.push(unit)
    this.notify()
  }

  removeUnit(unit) {
    const index = this.units.indexOf(unit)
    if (index > -1) {
      this.units.splice(index, 1)
      this.notify()
    }
  }

  getUnitAt(x, y) {
    return this.units.find(u => u.x === x && u.y === y)
  }

  addCity(city) {
    this.cities.push(city)
    this.notify()
  }

  getCityAt(x, y) {
    return this.cities.find(c => c.x === x && c.y === y)
  }

  setSelectedUnit(unit) {
    this.selectedUnit = unit
    this.selectedCity = null
    this.notify()
  }

  setSelectedCity(city) {
    this.selectedCity = city
    this.selectedUnit = null
    this.notify()
  }

  clearSelection() {
    this.selectedUnit = null
    this.selectedCity = null
    this.notify()
  }

  switchPlayer() {
    this.currentPlayer = this.currentPlayer === PLAYERS.A ? PLAYERS.B : PLAYERS.A
    this.turnNumber++

    // Reset all units' hasActed flag
    this.units.forEach(unit => {
      unit.hasActed = false
    })

    // Reset all cities' hasProduced flag
    this.cities.forEach(city => {
      city.hasProduced = false
    })

    // Check for city captures (units that occupied enemy cities last turn)
    this.units.forEach(unit => {
      if (unit.occupyingCitySince !== null && unit.occupyingCitySince < this.turnNumber - 1) {
        const city = this.getCityAt(unit.x, unit.y)
        if (city && city.owner !== unit.owner) {
          city.owner = unit.owner
        }
      }
    })

    this.clearSelection()
    this.checkWinCondition()
    this.notify()
  }

  checkWinCondition() {
    const ownedCities = {
      [PLAYERS.A]: 0,
      [PLAYERS.B]: 0,
    }

    this.cities.forEach(city => {
      if (city.owner) {
        ownedCities[city.owner]++
      }
    })

    const totalCities = this.cities.length

    if (ownedCities[PLAYERS.A] === totalCities) {
      this.gameOver = true
      this.winner = PLAYERS.A
    } else if (ownedCities[PLAYERS.B] === totalCities) {
      this.gameOver = true
      this.winner = PLAYERS.B
    }

    if (this.gameOver) {
      this.notify()
    }
  }

  getQuadrant(x, y) {
    const halfSize = this.mapSize / 2
    if (x < halfSize && y < halfSize) return 'topLeft'
    if (x >= halfSize && y < halfSize) return 'topRight'
    if (x < halfSize && y >= halfSize) return 'bottomLeft'
    return 'bottomRight'
  }

  isAdjacent(x1, y1, x2, y2) {
    const dx = Math.abs(x1 - x2)
    const dy = Math.abs(y1 - y2)
    return dx <= 1 && dy <= 1 && !(dx === 0 && dy === 0)
  }

  isValidPosition(x, y) {
    return x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize
  }
}

// Singleton instance
const gameState = new GameState()

export default gameState
