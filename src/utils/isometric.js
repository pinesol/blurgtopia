// Isometric projection utilities
// Using a 2:1 isometric projection (standard diamond isometric)

const TILE_WIDTH = 64
const TILE_HEIGHT = 32

// Convert grid coordinates to screen coordinates (isometric)
export function gridToScreen(gridX, gridY) {
  const screenX = (gridX - gridY) * (TILE_WIDTH / 2)
  const screenY = (gridX + gridY) * (TILE_HEIGHT / 2)
  return { x: screenX, y: screenY }
}

// Convert screen coordinates to grid coordinates
export function screenToGrid(screenX, screenY) {
  const gridX = (screenX / (TILE_WIDTH / 2) + screenY / (TILE_HEIGHT / 2)) / 2
  const gridY = (screenY / (TILE_HEIGHT / 2) - screenX / (TILE_WIDTH / 2)) / 2
  return { x: Math.floor(gridX), y: Math.floor(gridY) }
}

// Get the depth/z-order for rendering (tiles further down and right render on top)
export function getDepth(gridX, gridY, layerOffset = 0) {
  return gridX + gridY + layerOffset
}

export { TILE_WIDTH, TILE_HEIGHT }
