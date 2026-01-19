import gameState from '../../state/GameState.js'
import { PLAYERS } from '../config/unitTypes.js'

class TurnManager {
  endTurn() {
    // Process city captures - units that were occupying an enemy/neutral city since last turn
    this.processCityCaptures()

    // Switch to next player
    const previousPlayer = gameState.currentPlayer
    gameState.currentPlayer = gameState.currentPlayer === PLAYERS.A ? PLAYERS.B : PLAYERS.A
    gameState.turnNumber++

    // Reset all units' hasActed flag for the new player
    gameState.units.forEach(unit => {
      unit.hasActed = false
    })

    // Reset all cities' hasProduced flag
    gameState.cities.forEach(city => {
      city.hasProduced = false
    })

    gameState.clearSelection()

    // Check win condition
    this.checkWinCondition()

    gameState.notify()

    return {
      previousPlayer,
      currentPlayer: gameState.currentPlayer,
      turnNumber: gameState.turnNumber,
    }
  }

  processCityCaptures() {
    gameState.units.forEach(unit => {
      // Check if unit has been occupying a city since last turn
      if (unit.occupyingCitySince !== null && unit.occupyingCitySince < gameState.turnNumber) {
        const city = gameState.getCityAt(unit.x, unit.y)
        if (city && city.owner !== unit.owner) {
          city.owner = unit.owner
          unit.occupyingCitySince = null // Reset after capture
        }
      }
    })
  }

  checkWinCondition() {
    const cityCounts = {
      [PLAYERS.A]: 0,
      [PLAYERS.B]: 0,
      neutral: 0,
    }

    gameState.cities.forEach(city => {
      if (city.owner === PLAYERS.A) cityCounts[PLAYERS.A]++
      else if (city.owner === PLAYERS.B) cityCounts[PLAYERS.B]++
      else cityCounts.neutral++
    })

    const totalCities = gameState.cities.length

    if (cityCounts[PLAYERS.A] === totalCities) {
      gameState.gameOver = true
      gameState.winner = PLAYERS.A
      return PLAYERS.A
    }

    if (cityCounts[PLAYERS.B] === totalCities) {
      gameState.gameOver = true
      gameState.winner = PLAYERS.B
      return PLAYERS.B
    }

    return null
  }

  getCurrentPlayer() {
    return gameState.currentPlayer
  }

  getTurnNumber() {
    return gameState.turnNumber
  }

  isGameOver() {
    return gameState.gameOver
  }

  getWinner() {
    return gameState.winner
  }

  hasActionsRemaining(player) {
    // Check if any units can still act
    const canAnyUnitAct = gameState.units.some(
      unit => unit.owner === player && !unit.hasActed
    )

    // Check if any cities can still produce
    const canAnyCityProduce = gameState.cities.some(
      city => city.owner === player && !city.hasProduced && !gameState.getUnitAt(city.x, city.y)
    )

    return canAnyUnitAct || canAnyCityProduce
  }
}

const turnManager = new TurnManager()

export default turnManager
