import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Sprout, ChevronRight, Clock3, Save, Plus, ArrowLeft } from 'lucide-react'
import { advanceTime } from '../engine/advanceTime'
import { confirmAction, prepareAction } from '../engine/performAction'
import { getAgeAtTime, getBirthTimeMinutesForAge, createCharacter } from '../systems/character/character'
import { createAgingSystem } from '../systems/character/agingSystem'
import { getDateTimeFromMinutes, getDeviceLocalCalendarOriginIso } from '../systems/time/calendar'
import { neutralTestAction } from '../systems/actions/testAction'
import { createAutosaveController } from '../storage/autosave'
import { createWorld, listWorlds, loadWorld, saveWorld, type WorldSummary } from '../storage/worldStore'
import type { LifeStage } from '../types/character'
import type { PreparedAction } from '../types/action'
import type { NeutralTestActionContext } from '../systems/actions/testAction'
import type { World } from '../types/world'

const LIFE_STAGES: { id: LifeStage; label: string; age: number }[] = [
  { id: 'newborn', label: 'Recém-nascido', age: 0 },
  { id: 'early-childhood', label: 'Primeira infância', age: 2 },
  { id: 'child', label: 'Infância', age: 6 },
  { id: 'adolescent', label: 'Adolescência', age: 12 },
  { id: 'young-adult', label: 'Adulto jovem', age: 18 },
  { id: 'adult', label: 'Adulto', age: 30 },
  { id: 'middle-age', label: 'Meia-idade', age: 45 },
  { id: 'senior', label: 'Idoso', age: 65 },
]

const DEFAULT_SETTINGS = {
  interruptionSensitivity: 'critical-and-important' as const,
  difficultyPreset: 'normal' as const,
}

function createId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'world-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
}

function formatWorldDate(world: World): string {
  if (!world.calendarOriginIso) return 'Calendário indisponível'
  const date = getDateTimeFromMinutes(world.currentTimeMinutes, world.calendarOriginIso)
  const value = new Date(Date.UTC(date.year, date.month - 1, date.day, date.hour, date.minute))
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(value)
}

function formatAge(world: World): string {
  const character = world.playerCharacter
  if (!character || !world.calendarOriginIso) return 'Idade indisponível'
  const age = getAgeAtTime(character.birthTimeMinutes, world.currentTimeMinutes, world.calendarOriginIso)
  return age.years + ' anos, ' + age.months + ' meses e ' + age.days + ' dias'
}

export function StartScreen() {
  const [worlds, setWorlds] = useState<WorldSummary[]>([])
  const [activeWorld, setActiveWorld] = useState<World | null>(null)
  const [characterName, setCharacterName] = useState('')
  const [lifeStage, setLifeStage] = useState<LifeStage>('young-adult')
  const [creating, setCreating] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [preparedAction, setPreparedAction] = useState<PreparedAction<NeutralTestActionContext> | null>(null)
  const worldRef = useRef<World | null>(null)
  const activeWorldId = activeWorld?.id

  useEffect(() => {
    worldRef.current = activeWorld
  }, [activeWorld])

  async function refreshWorlds() {
    if (typeof indexedDB === 'undefined') {
      setWorlds([])
      setMessage('O armazenamento local não está disponível neste navegador.')
      return
    }
    try {
      setWorlds(await listWorlds())
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível carregar os mundos.')
    }
  }

  useEffect(() => {
    if (typeof indexedDB === 'undefined') return
    void listWorlds().then(setWorlds).catch((error: unknown) => {
      setMessage(error instanceof Error ? error.message : 'Não foi possível carregar os mundos.')
    })
  }, [])

  useEffect(() => {
    if (!activeWorldId) return
    const controller = createAutosaveController({
      getWorld: () => worldRef.current,
      onError: () => setMessage('Não foi possível salvar automaticamente. Tente salvar manualmente.'),
    })
    controller.start()
    return () => controller.stop()
  }, [activeWorldId])

  async function handleCreateWorld(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = characterName.trim()
    if (!name) {
      setMessage('Digite o nome do personagem.')
      return
    }
    setLoading(true)
    setMessage('')
    try {
      const id = createId()
      const calendarOriginIso = getDeviceLocalCalendarOriginIso()
      const selectedStage = LIFE_STAGES.find((stage) => stage.id === lifeStage)
      if (!selectedStage) throw new Error('Fase de vida inválida.')
      const playerCharacter = createCharacter({
        id: 'character-' + id,
        name,
        birthTimeMinutes: getBirthTimeMinutesForAge(selectedStage.age, calendarOriginIso),
        mode: 'random',
        seed: id,
      })
      const world = await createWorld({
        id,
        settings: DEFAULT_SETTINGS,
        calendarOriginIso,
        playerCharacter,
      })
      setActiveWorld(world)
      setCreating(false)
      setCharacterName('')
      await refreshWorlds()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível criar o mundo.')
    } finally {
      setLoading(false)
    }
  }

  async function handleOpenWorld(id: string) {
    setLoading(true)
    setMessage('')
    try {
      const world = await loadWorld(id)
      if (!world) throw new Error('Este mundo não foi encontrado.')
      setActiveWorld(world)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível abrir o mundo.')
      await refreshWorlds()
    } finally {
      setLoading(false)
    }
  }

  async function commitWorld(nextWorld: World) {
    worldRef.current = nextWorld
    setActiveWorld(nextWorld)
    try {
      await saveWorld(nextWorld)
      setMessage('Progresso salvo.')
      await refreshWorlds()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Falha ao salvar o mundo.')
    }
  }

  async function handleAdvance(minutes: number) {
    if (!activeWorld) return
    try {
      const systems = activeWorld.playerCharacter && activeWorld.calendarOriginIso
        ? [createAgingSystem(activeWorld.playerCharacter, activeWorld.calendarOriginIso)]
        : []
      const result = advanceTime(activeWorld, { type: 'duration', durationMinutes: minutes }, { systems })
      await commitWorld(result.world)
      const events = [...result.interruptions, ...result.summary].map((signal) => signal.message).join(' ')
      setActionMessage(events || ('O tempo avançou. ' + Math.floor(result.advancedMinutes / 60) + ' horas se passaram.'))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível avançar o tempo.')
    }
  }

  function handlePrepareTestAction() {
    if (!activeWorld) return
    try {
      const prepared = prepareAction(activeWorld, neutralTestAction, { description: 'uma atividade simples' })
      setPreparedAction(prepared)
      setActionMessage('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível preparar a ação.')
    }
  }

  async function handleConfirmTestAction() {
    if (!activeWorld || !preparedAction) return
    try {
      const systems = activeWorld.playerCharacter && activeWorld.calendarOriginIso
        ? [createAgingSystem(activeWorld.playerCharacter, activeWorld.calendarOriginIso)]
        : []
      const result = confirmAction(activeWorld, preparedAction, neutralTestAction, {
        seed: activeWorld.currentTimeMinutes,
        systems,
      })
      setPreparedAction(null)
      await commitWorld(result.world)
      const events = [...result.interruptions, ...result.summary].map((signal) => signal.message).join(' ')
      setActionMessage([result.narrative, events].filter(Boolean).join(' '))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível executar a ação.')
    }
  }

  async function handleManualSave() {
    if (!activeWorld) return
    try {
      await saveWorld(activeWorld)
      setMessage('Mundo salvo com sucesso.')
      await refreshWorlds()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Falha ao salvar o mundo.')
    }
  }

  if (activeWorld) {
    const character = activeWorld.playerCharacter
    return (
      <main className="game-screen">
        <header className="game-header">
          <button className="icon-button" type="button" onClick={() => { setActiveWorld(null); setActionMessage(''); void refreshWorlds() }} aria-label="Voltar aos mundos">
            <ArrowLeft size={20} />
          </button>
          <div>
            <p className="eyebrow">SEU MUNDO</p>
            <h1>ORIGINS</h1>
          </div>
          <button className="icon-button" type="button" onClick={() => void handleManualSave()} aria-label="Salvar mundo">
            <Save size={19} />
          </button>
        </header>

        <section className="world-clock">
          <Clock3 size={18} aria-hidden="true" />
          <p>{formatWorldDate(activeWorld)}</p>
        </section>

        <section className="character-panel">
          <p className="eyebrow">PERSONAGEM</p>
          <h2>{character?.name ?? 'Personagem indisponível'}</h2>
          <p>{formatAge(activeWorld)}</p>
        </section>

        <section className="game-section">
          <h3>Passagem do tempo</h3>
          <p className="muted">Escolha quanto tempo deseja avançar.</p>
          <div className="advance-actions">
            <button type="button" onClick={() => void handleAdvance(60)}>1 hora</button>
            <button type="button" onClick={() => void handleAdvance(1440)}>1 dia</button>
            <button type="button" onClick={() => void handleAdvance(10080)}>1 semana</button>
          </div>
        </section>

        <section className="game-section">
          <h3>Ações</h3>
          <p className="muted">Experimente o sistema básico de ações com duração.</p>
          {!preparedAction ? (
            <button className="primary-button" type="button" onClick={handlePrepareTestAction}>Preparar ação de teste</button>
          ) : (
            <div className="action-preview">
              <p>Esta ação levará aproximadamente {preparedAction.estimatedDurationMinutes} minutos.</p>
              <div className="advance-actions">
                <button type="button" onClick={() => setPreparedAction(null)}>Cancelar</button>
                <button className="primary-button" type="button" onClick={() => void handleConfirmTestAction()}>Confirmar ação</button>
              </div>
            </div>
          )}
          {actionMessage && <p className="feedback" role="status">{actionMessage}</p>}
        </section>

        <p className="save-status" role="status">{message || 'O mundo é salvo automaticamente a cada 5 minutos.'}</p>
      </main>
    )
  }

  return (
    <main className="start start--home">
      <Sprout className="start__mark" size={28} strokeWidth={1.5} aria-hidden="true" />
      <h1 className="start__title">ORIGINS</h1>
      <p className="start__lead">Viva uma vida inteira, desde o nascimento.</p>

      {!creating ? (
        <>
          <div className="home-heading">
            <h2>Seus mundos</h2>
            <button className="primary-button create-button" type="button" onClick={() => { setCreating(true); setMessage('') }}>
              <Plus size={18} /> Novo mundo
            </button>
          </div>
          {worlds.length === 0 ? (
            <p className="empty-state">Sua história começa com a criação de um mundo.</p>
          ) : (
            <div className="world-list">
              {worlds.map((world) => (
                <button className="world-card" type="button" key={world.id} disabled={loading || !world.readable} onClick={() => void handleOpenWorld(world.id)}>
                  <span>
                    <strong>{world.characterName ?? 'Mundo sem personagem'}</strong>
                    <small>{world.readable ? 'Continuar sua história' : 'Save ilegível — não será restaurado'}</small>
                  </span>
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <form className="creation-form" onSubmit={(event) => void handleCreateWorld(event)}>
          <button className="text-button" type="button" onClick={() => setCreating(false)}><ArrowLeft size={16} /> Voltar</button>
          <h2>Começar uma nova vida</h2>
          <label htmlFor="character-name">Nome do personagem</label>
          <input id="character-name" value={characterName} onChange={(event) => setCharacterName(event.target.value)} maxLength={40} autoComplete="off" required />
          <label htmlFor="life-stage">Fase de vida inicial</label>
          <select id="life-stage" value={lifeStage} onChange={(event) => setLifeStage(event.target.value as LifeStage)}>
            {LIFE_STAGES.map((stage) => <option key={stage.id} value={stage.id}>{stage.label} — {stage.age} {stage.age === 1 ? 'ano' : 'anos'}</option>)}
          </select>
          <p className="muted creation-note">O mundo começará na data e hora atuais do aparelho. A idade inicial define automaticamente a data de nascimento.</p>
          <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Criando…' : 'Criar mundo'}</button>
        </form>
      )}

      {message && <p className="feedback" role="status">{message}</p>}
      {loading && <p className="muted">Carregando…</p>}
    </main>
  )
}
