import { createContext } from 'react'

export type DoelPose = 'idle' | 'welcome' | 'listening' | 'speaking' | 'happy' | 'concerned'
export type DoelProp = 'chart' | 'donor' | 'none'
export type PerchKind = 'page' | 'navigation' | 'tour' | 'dialog'

export interface Perch {
  element: HTMLElement
  kind: PerchKind
  pose: DoelPose
  repeat: boolean
  revision: number
  language?: 'en' | 'bn'
}
export const RegisterPerch = createContext<(perch: Perch) => () => void>(() => () => {})

export type DoelCommand = 'wave' | 'left' | 'right' | 'front'
export const DirectDoel = createContext<(command: DoelCommand) => void>(() => {})
