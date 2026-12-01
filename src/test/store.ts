import { useAppStore, type AppState } from '@/app/store'

/** Estado inicial do store, guardado para cada teste começar do zero. */
const initialState: AppState = useAppStore.getState()

export function resetStore(overrides: Partial<AppState> = {}) {
  useAppStore.setState({ ...initialState, ...overrides }, true)
}
