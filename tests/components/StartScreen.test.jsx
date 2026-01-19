import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import StartScreen from '../../src/components/StartScreen.jsx'

describe('StartScreen', () => {
  it('should render title', () => {
    render(<StartScreen onStart={() => {}} />)
    expect(screen.getByText('BLURGTOPIA')).toBeDefined()
  })

  it('should render start button', () => {
    render(<StartScreen onStart={() => {}} />)
    expect(screen.getByText('Start')).toBeDefined()
  })

  it('should call onStart when button is clicked', () => {
    const onStart = vi.fn()
    render(<StartScreen onStart={onStart} />)

    fireEvent.click(screen.getByText('Start'))

    expect(onStart).toHaveBeenCalled()
  })
})
