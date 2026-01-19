import gameState from '../../state/GameState.js'

class SelectionManager {
  selectUnit(unit) {
    if (unit.owner !== gameState.currentPlayer) return false
    if (!unit.canAct()) return false

    gameState.setSelectedUnit(unit)
    return true
  }

  selectCity(city) {
    if (city.owner !== gameState.currentPlayer) return false

    // Can't select city if there's a unit on it
    if (gameState.getUnitAt(city.x, city.y)) return false

    gameState.setSelectedCity(city)
    return true
  }

  clearSelection() {
    gameState.clearSelection()
  }

  getSelectedUnit() {
    return gameState.selectedUnit
  }

  getSelectedCity() {
    return gameState.selectedCity
  }

  hasSelection() {
    return gameState.selectedUnit !== null || gameState.selectedCity !== null
  }

  getValidActionsForSelectedUnit() {
    const unit = gameState.selectedUnit
    if (!unit) return { moves: [], attacks: [] }

    return {
      moves: unit.getValidMoves(),
      attacks: unit.getValidAttacks(),
    }
  }
}

const selectionManager = new SelectionManager()

export default selectionManager
