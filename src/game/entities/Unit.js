import { UNIT_STATS, PLAYER_COLORS } from '../config/unitTypes.js'
import gameState from '../../state/GameState.js'

class Unit {
  constructor(type, owner, x, y) {
    this.type = type
    this.owner = owner
    this.x = x
    this.y = y

    const stats = UNIT_STATS[type]
    this.strength = stats.strength
    this.maxHitPoints = stats.hitPoints
    this.currentHitPoints = stats.hitPoints
    this.speed = stats.speed

    this.hasActed = true // Units can't act on the turn they're created
    this.occupyingCitySince = null
    this.sprite = null
  }

  getColor() {
    return PLAYER_COLORS[this.owner]
  }

  getName() {
    return UNIT_STATS[this.type].name
  }

  canAct() {
    return !this.hasActed && this.owner === gameState.currentPlayer
  }

  canMoveTo(targetX, targetY) {
    if (!this.canAct()) return false
    if (!gameState.isValidPosition(targetX, targetY)) return false

    // Check if within movement range (Chebyshev distance)
    const distance = Math.max(Math.abs(targetX - this.x), Math.abs(targetY - this.y))
    if (distance > this.speed) return false

    // Can't move to a tile with another unit
    const unitAtTarget = gameState.getUnitAt(targetX, targetY)
    if (unitAtTarget && unitAtTarget !== this) return false

    return true
  }

  getValidMoves() {
    const moves = []
    if (!this.canAct()) return moves

    for (let dx = -this.speed; dx <= this.speed; dx++) {
      for (let dy = -this.speed; dy <= this.speed; dy++) {
        if (dx === 0 && dy === 0) continue
        const targetX = this.x + dx
        const targetY = this.y + dy
        if (this.canMoveTo(targetX, targetY)) {
          moves.push({ x: targetX, y: targetY })
        }
      }
    }

    return moves
  }

  moveTo(targetX, targetY) {
    if (!this.canMoveTo(targetX, targetY)) return false

    // Check if leaving a city
    const currentCity = gameState.getCityAt(this.x, this.y)
    if (currentCity) {
      this.occupyingCitySince = null
    }

    this.x = targetX
    this.y = targetY
    this.hasActed = true

    // Check if occupying a city
    const targetCity = gameState.getCityAt(targetX, targetY)
    if (targetCity && targetCity.owner !== this.owner) {
      this.occupyingCitySince = gameState.turnNumber
    }

    gameState.notify()
    return true
  }

  canAttack(targetX, targetY) {
    if (!this.canAct()) return false
    if (!gameState.isValidPosition(targetX, targetY)) return false

    // Must be adjacent (including diagonals)
    if (!gameState.isAdjacent(this.x, this.y, targetX, targetY)) return false

    // Must have an enemy unit at target
    const targetUnit = gameState.getUnitAt(targetX, targetY)
    if (!targetUnit || targetUnit.owner === this.owner) return false

    return true
  }

  getValidAttacks() {
    const attacks = []
    if (!this.canAct()) return attacks

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (dx === 0 && dy === 0) continue
        const targetX = this.x + dx
        const targetY = this.y + dy
        if (this.canAttack(targetX, targetY)) {
          attacks.push({ x: targetX, y: targetY })
        }
      }
    }

    return attacks
  }

  attack(defender) {
    if (!this.canAttack(defender.x, defender.y)) return null

    const result = {
      attacker: this,
      defender: defender,
      attackerDamageDealt: this.strength,
      defenderDamageDealt: 0,
      attackerDestroyed: false,
      defenderDestroyed: false,
    }

    // Attacker deals damage
    defender.currentHitPoints -= this.strength

    if (defender.currentHitPoints <= 0) {
      result.defenderDestroyed = true
      gameState.removeUnit(defender)
    } else {
      // Defender counter-attacks
      result.defenderDamageDealt = defender.strength
      this.currentHitPoints -= defender.strength

      if (this.currentHitPoints <= 0) {
        result.attackerDestroyed = true
        gameState.removeUnit(this)
      }
    }

    this.hasActed = true
    gameState.notify()

    return result
  }

  takeDamage(amount) {
    this.currentHitPoints -= amount
    if (this.currentHitPoints <= 0) {
      gameState.removeUnit(this)
      return true // Unit destroyed
    }
    return false
  }

  resetAction() {
    this.hasActed = false
  }
}

export default Unit
