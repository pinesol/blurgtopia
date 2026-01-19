import { useState, useCallback } from 'react'
import StartScreen from './components/StartScreen.jsx'
import GameUI from './components/GameUI.jsx'

const SCREENS = {
  START: 'start',
  GAME: 'game',
}

function App() {
  const [currentScreen, setCurrentScreen] = useState(SCREENS.START)

  const handleStartGame = useCallback(() => {
    setCurrentScreen(SCREENS.GAME)
  }, [])

  const handleEndGame = useCallback(() => {
    setCurrentScreen(SCREENS.START)
  }, [])

  return (
    <>
      {currentScreen === SCREENS.START && (
        <StartScreen onStart={handleStartGame} />
      )}
      {currentScreen === SCREENS.GAME && (
        <GameUI onEndGame={handleEndGame} />
      )}
    </>
  )
}

export default App
