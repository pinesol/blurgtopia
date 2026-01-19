import { PLAYERS } from '../game/config/unitTypes.js'

const styles = {
  button: {
    padding: '15px 30px',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: '#28a745',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 10px rgba(40, 167, 69, 0.3)',
  },
}

function EndTurnButton({ onClick, currentPlayer }) {
  const nextPlayer = currentPlayer === PLAYERS.A ? PLAYERS.B : PLAYERS.A

  return (
    <button
      style={styles.button}
      onClick={onClick}
      onMouseOver={(e) => {
        e.target.style.backgroundColor = '#34d058'
        e.target.style.transform = 'scale(1.05)'
      }}
      onMouseOut={(e) => {
        e.target.style.backgroundColor = '#28a745'
        e.target.style.transform = 'scale(1)'
      }}
    >
      End Turn (Next: Player {nextPlayer})
    </button>
  )
}

export default EndTurnButton
