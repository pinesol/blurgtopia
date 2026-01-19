import { useState } from 'react'

const styles = {
  button: {
    padding: '15px 30px',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: '#dc3545',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 10px rgba(220, 53, 69, 0.3)',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#1a1a2e',
    padding: '30px 40px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
    border: '1px solid #3a3a5c',
  },
  modalText: {
    color: '#fff',
    fontSize: '20px',
    marginBottom: '25px',
  },
  buttonGroup: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'center',
  },
  resumeButton: {
    padding: '12px 25px',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: '#28a745',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  endButton: {
    padding: '12px 25px',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: '#dc3545',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
}

function EndGameButton({ onConfirm }) {
  const [showModal, setShowModal] = useState(false)

  const handleClick = () => {
    setShowModal(true)
  }

  const handleResume = () => {
    setShowModal(false)
  }

  const handleEndGame = () => {
    setShowModal(false)
    onConfirm()
  }

  return (
    <>
      <button
        style={styles.button}
        onClick={handleClick}
        onMouseOver={(e) => {
          e.target.style.backgroundColor = '#e65c6c'
          e.target.style.transform = 'scale(1.05)'
        }}
        onMouseOut={(e) => {
          e.target.style.backgroundColor = '#dc3545'
          e.target.style.transform = 'scale(1)'
        }}
      >
        End Game
      </button>

      {showModal && (
        <div style={styles.modalOverlay} onClick={handleResume}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <p style={styles.modalText}>Do you really want to end the game?</p>
            <div style={styles.buttonGroup}>
              <button
                style={styles.resumeButton}
                onClick={handleResume}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = '#34d058'
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = '#28a745'
                }}
              >
                Resume
              </button>
              <button
                style={styles.endButton}
                onClick={handleEndGame}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = '#e65c6c'
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = '#dc3545'
                }}
              >
                End Game
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default EndGameButton
