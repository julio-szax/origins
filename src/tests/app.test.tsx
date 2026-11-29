import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import App from '../app/App'

afterEach(() => {
  cleanup()
  window.history.replaceState({}, '', '/')
})

describe('App', () => {
  it('renderiza sem erros e exibe um título principal', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /Seus mundos/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Novo mundo/i })).toBeTruthy()
  })

  it('abre o diagnóstico isolado quando solicitado pela query string', () => {
    window.history.replaceState({}, '', '/?storage-test=1')
    render(<App />)
    expect(screen.getByRole('heading', { name: /Teste de armazenamento no iPhone/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Gravar teste' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Verificar persistência' })).toBeTruthy()
    expect(screen.getByText(/banco separado dos mundos do jogo/i)).toBeTruthy()
  })
})
