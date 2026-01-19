// Shared callbacks store - avoids race conditions between Game.js and MainScene.js
const callbacks = {
  onCitySelected: null,
}

export function setCallbacks(newCallbacks) {
  Object.assign(callbacks, newCallbacks)
}

export function getCallbacks() {
  return callbacks
}

export default callbacks
