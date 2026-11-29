import { StartScreen } from '../components/StartScreen'
import { StorageDiagnostic } from '../components/StorageDiagnostic'

export default function App() {
  const isStorageDiagnostic = new URLSearchParams(window.location.search).get('storage-test') === '1'

  return isStorageDiagnostic ? <StorageDiagnostic /> : <StartScreen />
}
