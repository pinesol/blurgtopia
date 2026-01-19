import { UNIT_TYPES, UNIT_STATS } from '../game/config/unitTypes.js'
import gameState from '../state/GameState.js'
import Unit from '../game/entities/Unit.js'

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 500,
  },
  menu: {
    backgroundColor: '#1a1a2e',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
    border: '1px solid #3a3a5c',
    minWidth: '300px',
  },
  title: {
    color: '#fff',
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '20px',
    textAlign: 'center',
  },
  unitList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  unitButton: {
    padding: '15px',
    backgroundColor: '#2a2a4e',
    border: '1px solid #3a3a5c',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textAlign: 'left',
  },
  unitName: {
    color: '#fff',
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '5px',
  },
  unitStats: {
    color: '#aaa',
    fontSize: '12px',
  },
  closeButton: {
    marginTop: '15px',
    padding: '10px 20px',
    width: '100%',
    backgroundColor: '#dc3545',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'all 0.2s ease',
  },
  disabledMessage: {
    color: '#ff6b6b',
    fontSize: '14px',
    textAlign: 'center',
    marginBottom: '15px',
  },
}

function CityMenu({ city, onClose }) {
  const canProduce = city.canProduce(gameState.currentPlayer)
  const hasUnitOnCity = gameState.getUnitAt(city.x, city.y) !== undefined

  const handleBuildUnit = (unitType) => {
    if (!canProduce || hasUnitOnCity) return

    const unit = new Unit(unitType, city.owner, city.x, city.y)
    gameState.addUnit(unit)
    city.setProduced()
    onClose()
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.menu} onClick={(e) => e.stopPropagation()}>
        <h3 style={styles.title}>Build Unit</h3>

        {!canProduce && (
          <p style={styles.disabledMessage}>
            {hasUnitOnCity
              ? 'City is occupied by a unit'
              : 'City has already produced this turn'}
          </p>
        )}

        <div style={styles.unitList}>
          {Object.values(UNIT_TYPES).map((type) => {
            const stats = UNIT_STATS[type]
            return (
              <button
                key={type}
                style={{
                  ...styles.unitButton,
                  opacity: canProduce && !hasUnitOnCity ? 1 : 0.5,
                  cursor: canProduce && !hasUnitOnCity ? 'pointer' : 'not-allowed',
                }}
                onClick={() => handleBuildUnit(type)}
                disabled={!canProduce || hasUnitOnCity}
                onMouseOver={(e) => {
                  if (canProduce && !hasUnitOnCity) {
                    e.currentTarget.style.backgroundColor = '#3a3a6e'
                    e.currentTarget.style.borderColor = '#5a5a8c'
                  }
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#2a2a4e'
                  e.currentTarget.style.borderColor = '#3a3a5c'
                }}
              >
                <div style={styles.unitName}>{stats.name}</div>
                <div style={styles.unitStats}>
                  STR: {stats.strength} | HP: {stats.hitPoints} | SPD: {stats.speed}
                </div>
              </button>
            )
          })}
        </div>

        <button
          style={styles.closeButton}
          onClick={onClose}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = '#e65c6c'
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = '#dc3545'
          }}
        >
          Close
        </button>
      </div>
    </div>
  )
}

export default CityMenu
