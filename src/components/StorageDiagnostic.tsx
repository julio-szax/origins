import { useState } from 'react'

const DATABASE_NAME = 'origins-storage-diagnostic'
const DATABASE_VERSION = 1
const STORE_NAME = 'checks'
const RECORD_KEY = 'latest-check'

interface DiagnosticRecord {
  key: string
  token: string
  createdAt: string
}

function openDiagnosticDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('Este navegador não disponibiliza IndexedDB.'))
      return
    }

    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: 'key' })
      }
    }
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close()
      resolve(request.result)
    }
    request.onerror = () => reject(request.error ?? new Error('Não foi possível abrir o banco de teste.'))
    request.onblocked = () => reject(new Error('A abertura do banco foi bloqueada por outra sessão.'))
  })
}

async function writeDiagnosticRecord(): Promise<DiagnosticRecord> {
  const database = await openDiagnosticDatabase()
  try {
    const record: DiagnosticRecord = {
      key: RECORD_KEY,
      token: `ORIGINS-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
    }
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put(record)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error ?? new Error('A gravação foi cancelada.'))
      transaction.onerror = () => reject(transaction.error ?? new Error('Falha ao gravar o registro.'))
    })
    return record
  } finally {
    database.close()
  }
}

async function readDiagnosticRecord(): Promise<DiagnosticRecord | undefined> {
  const database = await openDiagnosticDatabase()
  try {
    return await new Promise<DiagnosticRecord | undefined>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly')
      const request = transaction.objectStore(STORE_NAME).get(RECORD_KEY)
      request.onsuccess = () => resolve(request.result as DiagnosticRecord | undefined)
      request.onerror = () => reject(request.error ?? new Error('Não foi possível ler o registro.'))
      transaction.onabort = () => reject(transaction.error ?? new Error('A leitura foi cancelada.'))
    })
  } finally {
    database.close()
  }
}

export function StorageDiagnostic() {
  const [status, setStatus] = useState('Ainda não foi executado nenhum teste nesta abertura do aplicativo.')
  const [busy, setBusy] = useState(false)

  async function run(operation: () => Promise<void>) {
    setBusy(true)
    try {
      await operation()
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="start storage-test">
      <p className="storage-test__eyebrow">DIAGNÓSTICO TÉCNICO</p>
      <h1 className="start__title">ORIGINS</h1>
      <h2 className="storage-test__heading">Teste de armazenamento no iPhone</h2>
      <p>Este teste usa um banco separado dos mundos do jogo. Ele não cria, altera ou apaga nenhum save do ORIGINS.</p>

      <section className="storage-test__steps" aria-label="Instruções">
        <p><strong>1.</strong> Toque em “Gravar teste” para salvar uma marca no IndexedDB deste navegador.</p>
        <p><strong>2.</strong> Feche completamente o ORIGINS. Não basta apenas trocar de aplicativo.</p>
        <p><strong>3.</strong> Abra novamente o ORIGINS pelo mesmo link e volte a esta página de teste.</p>
        <p><strong>4.</strong> Toque em “Verificar persistência”. O aplicativo tentará recuperar a marca gravada antes de ser fechado.</p>
      </section>

      <div className="storage-test__actions">
        <button type="button" disabled={busy} onClick={() => void run(async () => {
          const record = await writeDiagnosticRecord()
          setStatus(`Gravação concluída. Marca: ${record.token}. Agora feche completamente o aplicativo e abra novamente antes de verificar.`)
        })}>Gravar teste</button>
        <button type="button" disabled={busy} onClick={() => void run(async () => {
          const record = await readDiagnosticRecord()
          if (!record) {
            setStatus('Nenhuma marca foi encontrada. Faça primeiro a gravação e repita o teste após reabrir o aplicativo.')
            return
          }
          if (!record.token.startsWith('ORIGINS-') || !Number.isFinite(Date.parse(record.createdAt))) {
            setStatus('Um registro foi encontrado, mas seu conteúdo está inválido.')
            return
          }
          setStatus(`SUCESSO: a marca sobreviveu ao fechamento e à reabertura. Gravada em ${new Date(record.createdAt).toLocaleString('pt-BR')}.`)
        })}>Verificar persistência</button>
      </div>

      <p className="storage-test__status" role="status" aria-live="polite">{busy ? 'Executando…' : status}</p>
      <p className="storage-test__note">Ao terminar, envie o resultado exibido aqui. Esta página não altera os saves reais do jogo.</p>
    </main>
  )
}
