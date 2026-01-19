import { PLAYERS, PLAYER_COLORS } from '../config/unitTypes.js'

class City {
  constructor(x, y, owner = PLAYERS.NONE) {
    this.x = x
    this.y = y
    this.owner = owner
    this.hasProduced = false
    this.sprite = null
  }

  getColor() {
    if (this.owner === PLAYERS.A) return PLAYER_COLORS.A
    if (this.owner === PLAYERS.B) return PLAYER_COLORS.B
    return PLAYER_COLORS.NONE
  }

  canProduce(currentPlayer) {
    // City must be owned by current player
    if (this.owner !== currentPlayer) return false
    // City must not have produced this turn
    if (this.hasProduced) return false
    return true
  }

  setProduced() {
    this.hasProduced = true
  }

  resetProduction() {
    this.hasProduced = false
  }

  setOwner(player) {
    this.owner = player
  }
}

export default City
