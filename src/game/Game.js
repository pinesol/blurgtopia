import Phaser from 'phaser'
import MainScene from './scenes/MainScene.js'
import { setCallbacks } from './callbacks.js'

let gameInstance = null

export function createGame(containerId, callbacks = {}) {
  // Set callbacks BEFORE creating game to avoid race condition
  setCallbacks(callbacks)
  if (gameInstance) {
    gameInstance.destroy(true)
    gameInstance = null
  }

  const config = {
    type: Phaser.AUTO,
    parent: containerId,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1a1a2e',
    scene: MainScene,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
  }

  gameInstance = new Phaser.Game(config)
  return gameInstance
}

export function destroyGame() {
  if (gameInstance) {
    gameInstance.destroy(true)
    gameInstance = null
  }
}

export function getGame() {
  return gameInstance
}
