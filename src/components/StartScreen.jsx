const styles = {
  container: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
  },
  title: {
    fontSize: '72px',
    fontWeight: 'bold',
    color: '#e94560',
    textShadow: '0 0 20px rgba(233, 69, 96, 0.5)',
    marginBottom: '60px',
    fontFamily: 'Arial, sans-serif',
    letterSpacing: '4px',
  },
  button: {
    padding: '20px 60px',
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: '#e94560',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(233, 69, 96, 0.4)',
  },
}

function StartScreen({ onStart }) {
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>BLURGTOPIA</h1>
      <button
        style={styles.button}
        onClick={onStart}
        onMouseOver={(e) => {
          e.target.style.backgroundColor = '#ff6b6b'
          e.target.style.transform = 'scale(1.05)'
        }}
        onMouseOut={(e) => {
          e.target.style.backgroundColor = '#e94560'
          e.target.style.transform = 'scale(1)'
        }}
      >
        Start
      </button>
    </div>
  )
}

export default StartScreen
