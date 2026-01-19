import Phaser from 'phaser'
import { gridToScreen, screenToGrid, getDepth, TILE_WIDTH, TILE_HEIGHT } from '../../utils/isometric.js'
import { PLAYER_COLORS, UNIT_STATS } from '../config/unitTypes.js'
import gameState from '../../state/GameState.js'
import mapManager from '../systems/MapManager.js'
import { getCallbacks } from '../callbacks.js'

class MainScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainScene' })
    this.callbacks = {}
    this.tileSprites = []
    this.citySprites = []
    this.unitSprites = []
    this.highlightSprites = []
    this.isDragging = false
    this.dragStartX = 0
    this.dragStartY = 0
    this.cameraStartX = 0
    this.cameraStartY = 0
  }

  create() {
    // Get callbacks from shared module
    this.callbacks = getCallbacks()

    // Initialize the map
    mapManager.generateMap()

    // Set up camera
    this.cameras.main.setZoom(1)
    this.centerCamera()

    // Create tile graphics
    this.createTiles()

    // Create city sprites
    this.createCities()

    // Create unit sprites (initially empty)
    this.updateUnits()

    // Set up input handlers
    this.setupInput()

    // Subscribe to game state changes
    this.stateUnsubscribe = gameState.subscribe(() => {
      this.updateCities()
      this.updateUnits()
      this.clearHighlights()
    })
  }

  centerCamera() {
    // Center camera on the map
    const centerGrid = gameState.mapSize / 2
    const centerScreen = gridToScreen(centerGrid, centerGrid)
    this.cameras.main.centerOn(centerScreen.x, centerScreen.y)
  }

  createTiles() {
    for (let y = 0; y < gameState.mapSize; y++) {
      for (let x = 0; x < gameState.mapSize; x++) {
        const pos = gridToScreen(x, y)
        const tile = this.add.graphics()

        // Draw diamond-shaped tile
        tile.lineStyle(1, 0x3a3a5c, 0.8)
        tile.fillStyle(0x2a2a4e, 0.6)

        const points = [
          { x: 0, y: -TILE_HEIGHT / 2 },
          { x: TILE_WIDTH / 2, y: 0 },
          { x: 0, y: TILE_HEIGHT / 2 },
          { x: -TILE_WIDTH / 2, y: 0 },
        ]

        tile.beginPath()
        tile.moveTo(points[0].x, points[0].y)
        points.forEach(p => tile.lineTo(p.x, p.y))
        tile.closePath()
        tile.fillPath()
        tile.strokePath()

        tile.setPosition(pos.x, pos.y)
        tile.setDepth(getDepth(x, y, 0))

        // Store grid position for click detection
        tile.gridX = x
        tile.gridY = y

        this.tileSprites.push(tile)
      }
    }
  }

  createCities() {
    gameState.cities.forEach(city => {
      this.createCitySprite(city)
    })
  }

  createCitySprite(city) {
    const pos = gridToScreen(city.x, city.y)
    const graphics = this.add.graphics()

    this.drawCity(graphics, city.getColor())

    graphics.setPosition(pos.x, pos.y - 8)
    graphics.setDepth(getDepth(city.x, city.y, 1))

    city.sprite = graphics
    this.citySprites.push(graphics)
  }

  drawCity(graphics, color) {
    graphics.clear()

    // Draw a simple blocky building
    const width = 30
    const height = 24

    // Building base (front face)
    graphics.fillStyle(color, 1)
    graphics.fillRect(-width / 2, -height, width, height)

    // Roof (darker shade)
    graphics.fillStyle(Phaser.Display.Color.IntegerToColor(color).darken(30).color, 1)
    graphics.fillRect(-width / 2, -height - 6, width, 6)

    // Window
    graphics.fillStyle(0xffffcc, 0.8)
    graphics.fillRect(-5, -height + 6, 10, 8)
  }

  updateCities() {
    gameState.cities.forEach(city => {
      if (city.sprite) {
        this.drawCity(city.sprite, city.getColor())
      }
    })
  }

  createUnitSprite(unit) {
    const pos = gridToScreen(unit.x, unit.y)
    const graphics = this.add.graphics()

    this.drawUnit(graphics, unit)

    graphics.setPosition(pos.x, pos.y - 4)
    graphics.setDepth(getDepth(unit.x, unit.y, 2))

    unit.sprite = graphics
    this.unitSprites.push(graphics)
  }

  drawUnit(graphics, unit) {
    graphics.clear()

    const color = unit.getColor()
    const stats = UNIT_STATS[unit.type]

    // Base shape depends on unit type
    graphics.fillStyle(color, 1)

    switch (unit.type) {
      case 'infantry':
        // Small square
        graphics.fillRect(-8, -16, 16, 16)
        break
      case 'cavalry':
        // Diamond shape
        graphics.beginPath()
        graphics.moveTo(0, -20)
        graphics.lineTo(10, -10)
        graphics.lineTo(0, 0)
        graphics.lineTo(-10, -10)
        graphics.closePath()
        graphics.fillPath()
        break
      case 'tank':
        // Rounded rectangle (larger)
        graphics.fillRoundedRect(-12, -18, 24, 18, 4)
        break
    }

    // Health bar
    const healthPercent = unit.currentHitPoints / unit.maxHitPoints
    graphics.fillStyle(0x333333, 1)
    graphics.fillRect(-12, 4, 24, 4)
    graphics.fillStyle(healthPercent > 0.5 ? 0x00ff00 : healthPercent > 0.25 ? 0xffff00 : 0xff0000, 1)
    graphics.fillRect(-12, 4, 24 * healthPercent, 4)

    // Action indicator (dim if already acted)
    if (unit.hasActed) {
      graphics.fillStyle(0x000000, 0.4)
      graphics.fillRect(-15, -22, 30, 30)
    }
  }

  updateUnits() {
    // Remove old unit sprites
    this.unitSprites.forEach(sprite => sprite.destroy())
    this.unitSprites = []

    // Create new unit sprites
    gameState.units.forEach(unit => {
      this.createUnitSprite(unit)
    })
  }

  setupInput() {
    this.input.on('pointerdown', (pointer) => {
      this.isDragging = false
      this.dragStartX = pointer.x
      this.dragStartY = pointer.y
      this.cameraStartX = this.cameras.main.scrollX
      this.cameraStartY = this.cameras.main.scrollY
    })

    this.input.on('pointermove', (pointer) => {
      if (pointer.isDown) {
        const dx = pointer.x - this.dragStartX
        const dy = pointer.y - this.dragStartY

        // Only start dragging if moved more than 5 pixels
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
          this.isDragging = true
          this.cameras.main.scrollX = this.cameraStartX - dx
          this.cameras.main.scrollY = this.cameraStartY - dy
        }
      }
    })

    this.input.on('pointerup', (pointer) => {
      if (!this.isDragging) {
        this.handleClick(pointer)
      }
      this.isDragging = false
    })
  }

  handleClick(pointer) {
    const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y)
    const gridPos = screenToGrid(worldPoint.x, worldPoint.y)

    console.log('Click at grid:', gridPos.x, gridPos.y)
    console.log('Current player:', gameState.currentPlayer)

    if (!gameState.isValidPosition(gridPos.x, gridPos.y)) {
      console.log('Invalid position')
      gameState.clearSelection()
      this.clearHighlights()
      return
    }

    const clickedUnit = gameState.getUnitAt(gridPos.x, gridPos.y)
    const clickedCity = gameState.getCityAt(gridPos.x, gridPos.y)
    const callbacks = getCallbacks()
    console.log('Clicked city:', clickedCity, 'owner:', clickedCity?.owner)
    console.log('Callbacks:', callbacks)

    // If we have a selected unit, try to perform an action
    if (gameState.selectedUnit) {
      const unit = gameState.selectedUnit

      // Check if clicking on an enemy unit (attack)
      if (clickedUnit && clickedUnit.owner !== unit.owner) {
        if (unit.canAttack(gridPos.x, gridPos.y)) {
          unit.attack(clickedUnit)
          gameState.clearSelection()
          this.clearHighlights()
          return
        }
      }

      // Check if clicking on a valid move target
      if (unit.canMoveTo(gridPos.x, gridPos.y)) {
        unit.moveTo(gridPos.x, gridPos.y)
        gameState.clearSelection()
        this.clearHighlights()
        return
      }
    }

    // If clicking on own unit, select it
    if (clickedUnit && clickedUnit.owner === gameState.currentPlayer && clickedUnit.canAct()) {
      gameState.setSelectedUnit(clickedUnit)
      this.showUnitActions(clickedUnit)
      return
    }

    // If clicking on own city, select it (for production)
    if (clickedCity && clickedCity.owner === gameState.currentPlayer && !gameState.getUnitAt(clickedCity.x, clickedCity.y)) {
      console.log('City selection triggered!')
      gameState.setSelectedCity(clickedCity)
      if (callbacks.onCitySelected) {
        console.log('Calling onCitySelected callback')
        callbacks.onCitySelected(clickedCity)
      }
      return
    }

    // Clear selection
    gameState.clearSelection()
    this.clearHighlights()
  }

  showUnitActions(unit) {
    this.clearHighlights()

    // Show valid moves (green highlights)
    const moves = unit.getValidMoves()
    moves.forEach(move => {
      this.createHighlight(move.x, move.y, 0x00ff00, 0.3)
    })

    // Show valid attacks (red highlights)
    const attacks = unit.getValidAttacks()
    attacks.forEach(attack => {
      this.createHighlight(attack.x, attack.y, 0xff0000, 0.4)
    })

    // Highlight selected unit (yellow)
    this.createHighlight(unit.x, unit.y, 0xffff00, 0.4)
  }

  createHighlight(gridX, gridY, color, alpha) {
    const pos = gridToScreen(gridX, gridY)
    const graphics = this.add.graphics()

    graphics.fillStyle(color, alpha)

    const points = [
      { x: 0, y: -TILE_HEIGHT / 2 },
      { x: TILE_WIDTH / 2, y: 0 },
      { x: 0, y: TILE_HEIGHT / 2 },
      { x: -TILE_WIDTH / 2, y: 0 },
    ]

    graphics.beginPath()
    graphics.moveTo(points[0].x, points[0].y)
    points.forEach(p => graphics.lineTo(p.x, p.y))
    graphics.closePath()
    graphics.fillPath()

    graphics.setPosition(pos.x, pos.y)
    graphics.setDepth(getDepth(gridX, gridY, 0.5))

    this.highlightSprites.push(graphics)
  }

  clearHighlights() {
    this.highlightSprites.forEach(sprite => sprite.destroy())
    this.highlightSprites = []
  }

  shutdown() {
    if (this.stateUnsubscribe) {
      this.stateUnsubscribe()
    }
  }
}

export default MainScene
