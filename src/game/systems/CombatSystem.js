import gameState from '../../state/GameState.js'

class CombatSystem {
  resolveCombat(attacker, defender) {
    const result = {
      attacker,
      defender,
      attackerDamageDealt: attacker.strength,
      defenderDamageDealt: 0,
      attackerDestroyed: false,
      defenderDestroyed: false,
      attackerHPBefore: attacker.currentHitPoints,
      defenderHPBefore: defender.currentHitPoints,
    }

    // Attacker deals damage first
    defender.currentHitPoints -= attacker.strength

    if (defender.currentHitPoints <= 0) {
      // Defender destroyed
      result.defenderDestroyed = true
      gameState.removeUnit(defender)
    } else {
      // Defender counter-attacks
      result.defenderDamageDealt = defender.strength
      attacker.currentHitPoints -= defender.strength

      if (attacker.currentHitPoints <= 0) {
        result.attackerDestroyed = true
        gameState.removeUnit(attacker)
      }
    }

    result.attackerHPAfter = attacker.currentHitPoints
    result.defenderHPAfter = defender.currentHitPoints

    return result
  }

  canAttack(attacker, defender) {
    if (!attacker.canAct()) return false
    if (attacker.owner === defender.owner) return false
    if (!gameState.isAdjacent(attacker.x, attacker.y, defender.x, defender.y)) return false
    return true
  }

  calculateDamage(attackerStrength) {
    return attackerStrength
  }

  wouldKill(attacker, defender) {
    return defender.currentHitPoints <= attacker.strength
  }

  wouldDieFromCounterAttack(attacker, defender) {
    if (this.wouldKill(attacker, defender)) return false
    return attacker.currentHitPoints <= defender.strength
  }
}

const combatSystem = new CombatSystem()

export default combatSystem
