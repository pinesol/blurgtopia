import { useEffect, useRef, useState, useCallback } from 'react'
import { createGame, destroyGame } from '../game/Game.js'
import gameState from '../state/GameState.js'
import turnManager from '../game/systems/TurnManager.js'
import EndTurnButton from './EndTurnButton.jsx'
import EndGameButton from './EndGameButton.jsx'
import CityMenu from './CityMenu.jsx'
import VictoryModal from './VictoryModal.jsx'
import { PLAYERS } from '../game/config/unitTypes.js'

const styles = {
  container: {
    width: '100vw',
    height: '100vh',
    position: 'relative',
  },
  gameContainer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 1,
  },
  uiOverlay: {
    position: 'absolute',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: '20px',
    zIndex: 100,
  },
  turnIndicator: {
    position: 'absolute',
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '10px 30px',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '18px',
    fontWeight: 'bold',
    zIndex: 100,
    pointerEvents: 'none',
  },
  playerA: {
    color: '#4169e1',
  },
  playerB: {
    color: '#dc143c',
  },
}

function GameUI({ onEndGame }) {
  const gameContainerRef = useRef(null)
  const [currentPlayer, setCurrentPlayer] = useState(gameState.currentPlayer)
  const [turnNumber, setTurnNumber] = useState(gameState.turnNumber)
  const [selectedCity, setSelectedCity] = useState(null)
  const [gameOver, setGameOver] = useState(false)
  const [winner, setWinner] = useState(null)

  const handleCitySelected = useCallback((city) => {
    setSelectedCity(city)
  }, [])

  const handleCityMenuClose = useCallback(() => {
    setSelectedCity(null)
    gameState.clearSelection()
  }, [])

  const handleEndTurn = useCallback(() => {
    turnManager.endTurn()
    setCurrentPlayer(gameState.currentPlayer)
    setTurnNumber(gameState.turnNumber)

    if (gameState.gameOver) {
      setGameOver(true)
      setWinner(gameState.winner)
    }
  }, [])

  const handleVictoryOk = useCallback(() => {
    onEndGame()
  }, [onEndGame])

  useEffect(() => {
    if (gameContainerRef.current) {
      createGame(gameContainerRef.current, {
        onCitySelected: handleCitySelected,
      })
    }

    const unsubscribe = gameState.subscribe((state) => {
      setCurrentPlayer(state.currentPlayer)
      setTurnNumber(state.turnNumber)
      if (state.gameOver) {
        setGameOver(true)
        setWinner(state.winner)
      }
    })

    return () => {
      unsubscribe()
      destroyGame()
    }
  }, [handleCitySelected])

  const playerStyle = currentPlayer === PLAYERS.A ? styles.playerA : styles.playerB

  return (
    <div style={styles.container}>
      <div ref={gameContainerRef} style={styles.gameContainer} />

      <div style={styles.turnIndicator}>
        Turn {turnNumber} - <span style={playerStyle}>Player {currentPlayer}</span>
      </div>

      <div style={styles.uiOverlay}>
        <EndGameButton onConfirm={onEndGame} />
        <EndTurnButton onClick={handleEndTurn} currentPlayer={currentPlayer} />
      </div>

      {selectedCity && (
        <CityMenu
          city={selectedCity}
          onClose={handleCityMenuClose}
        />
      )}

      {gameOver && (
        <VictoryModal
          winner={winner}
          onOk={handleVictoryOk}
        />
      )}
    </div>
  )
}

export default GameUI
