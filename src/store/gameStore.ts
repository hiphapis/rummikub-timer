'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type GameStatus = 'idle' | 'ready' | 'running' | 'paused' | 'expired' | 'ended'

interface UndoSnapshot {
  currentTurnIndex: number
  turnStartedAt: number | null
  status: GameStatus
}

interface GameState {
  // 게임 설정
  selectedPlayerIds: number[]
  pendingTurnOrder: number[]   // 게임 시작 전 사용자가 지정한 순서
  turnOrder: number[]          // 실제 진행 중인 순서
  turnDuration: number

  // 진행 상태
  status: GameStatus
  currentTurnIndex: number
  turnStartedAt: number | null
  pausedElapsedMs: number | null

  // Undo (게임 상태와 명확히 분리)
  undoSnapshot: UndoSnapshot | null

  // 액션
  togglePlayer: (id: number) => void
  moveTurnOrder: (fromIndex: number, toIndex: number) => void
  shufflePendingOrder: () => void
  startGame: () => void
  beginTurn: () => void
  nextTurn: () => void
  undoTurn: () => void
  pauseGame: () => void
  resumeGame: () => void
  expireTimer: () => void
  endGame: () => void
  resetGame: () => void
  startNextGameWithWinner: (winnerId: number) => void
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      selectedPlayerIds: [],
      pendingTurnOrder: [],
      turnOrder: [],
      turnDuration: 60,
      status: 'idle',
      currentTurnIndex: 0,
      turnStartedAt: null,
      pausedElapsedMs: null,
      undoSnapshot: null,

      togglePlayer: (id) =>
        set((state) => {
          const selected = state.selectedPlayerIds
          if (selected.includes(id)) {
            // 제거: selectedPlayerIds와 pendingTurnOrder 모두에서 빠짐
            return {
              ...state,
              selectedPlayerIds: selected.filter((p) => p !== id),
              pendingTurnOrder: state.pendingTurnOrder.filter((p) => p !== id),
            }
          }
          if (selected.length >= 4) return state
          // 추가: pendingTurnOrder 맨 뒤에 append
          return {
            ...state,
            selectedPlayerIds: [...selected, id],
            pendingTurnOrder: [...state.pendingTurnOrder, id],
          }
        }),

      moveTurnOrder: (fromIndex, toIndex) =>
        set((state) => {
          const order = [...state.pendingTurnOrder]
          const [moved] = order.splice(fromIndex, 1)
          order.splice(toIndex, 0, moved)
          return { ...state, pendingTurnOrder: order }
        }),

      shufflePendingOrder: () =>
        set((state) => ({
          ...state,
          pendingTurnOrder: shuffle(state.pendingTurnOrder),
        })),

      startGame: () =>
        set((state) => ({
          ...state,
          turnOrder: state.pendingTurnOrder,
          status: 'ready',
          currentTurnIndex: 0,
          turnStartedAt: null,
          undoSnapshot: null,
        })),

      beginTurn: () =>
        set((state) => ({
          ...state,
          status: 'running',
          turnStartedAt: Date.now(),
        })),

      nextTurn: () =>
        set((state) => {
          const snapshot: UndoSnapshot = {
            currentTurnIndex: state.currentTurnIndex,
            turnStartedAt: state.turnStartedAt,
            status: state.status,
          }
          const nextIndex = (state.currentTurnIndex + 1) % state.turnOrder.length
          return {
            ...state,
            undoSnapshot: snapshot,
            currentTurnIndex: nextIndex,
            turnStartedAt: Date.now(),
            status: 'running',
          }
        }),

      undoTurn: () =>
        set((state) => {
          if (!state.undoSnapshot) return state
          return {
            ...state,
            currentTurnIndex: state.undoSnapshot.currentTurnIndex,
            turnStartedAt: state.undoSnapshot.turnStartedAt,
            status: state.undoSnapshot.status,
            undoSnapshot: null,
          }
        }),

      pauseGame: () =>
        set((state) => ({
          ...state,
          status: 'paused',
          pausedElapsedMs: state.turnStartedAt ? Date.now() - state.turnStartedAt : 0,
        })),

      resumeGame: () =>
        set((state) => ({
          ...state,
          status: 'running',
          turnStartedAt: Date.now() - (state.pausedElapsedMs ?? 0),
          pausedElapsedMs: null,
        })),

      expireTimer: () =>
        set((state) => ({ ...state, status: 'expired' })),

      endGame: () =>
        set((state) => ({ ...state, status: 'ended' })),

      resetGame: () =>
        set({
          selectedPlayerIds: [],
          pendingTurnOrder: [],
          turnOrder: [],
          turnDuration: 60,
          status: 'idle',
          currentTurnIndex: 0,
          turnStartedAt: null,
          pausedElapsedMs: null,
          undoSnapshot: null,
        }),

      startNextGameWithWinner: (winnerId) =>
        set((state) => {
          const base = state.turnOrder.length > 0 ? state.turnOrder : state.selectedPlayerIds
          const winnerFirst = [
            winnerId,
            ...base.filter((id) => id !== winnerId),
          ]
          return {
            ...state,
            pendingTurnOrder: winnerFirst,
            turnOrder: winnerFirst,
            status: 'ready',
            currentTurnIndex: 0,
            turnStartedAt: null,
            undoSnapshot: null,
          }
        }),
    }),
    {
      name: 'lumicube-game-state',
    }
  )
)
