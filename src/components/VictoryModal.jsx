import { PLAYERS } from '../game/config/unitTypes.js'

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#1a1a2e',
    padding: '40px 60px',
    borderRadius: '16px',
    textAlign: 'center',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
    border: '2px solid',
  },
  title: {
    fontSize: '36px',
    fontWeight: 'bold',
    marginBottom: '20px',
    textShadow: '0 0 20px currentColor',
  },
  subtitle: {
    color: '#aaa',
    fontSize: '18px',
    marginBottom: '30px',
  },
  button: {
    padding: '15px 40px',
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: '#28a745',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 15px rgba(40, 167, 69, 0.4)',
  },
}

function VictoryModal({ winner, onOk }) {
  const isPlayerA = winner === PLAYERS.A
  const color = isPlayerA ? '#4169e1' : '#dc143c'

  return (
    <div style={styles.overlay}>
      <div
        style={{
          ...styles.modal,
          borderColor: color,
        }}
      >
        <h2
          style={{
            ...styles.title,
            color: color,
          }}
        >
          Player {winner} Wins!
        </h2>
        <p style={styles.subtitle}>
          Congratulations! All cities have been captured.
        </p>
        <button
          style={styles.button}
          onClick={onOk}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = '#34d058'
            e.target.style.transform = 'scale(1.05)'
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = '#28a745'
            e.target.style.transform = 'scale(1)'
          }}
        >
          OK
        </button>
      </div>
    </div>
  )
}

export default VictoryModal
