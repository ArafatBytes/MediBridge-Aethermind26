import { useSession, type ViewerId } from '@/data/session'
import type { Person } from '@/data/types'
import { parseISODate } from '@/lib/format'
import { useSettings, type Settings } from '@/state/settings'

/** Where each persona's app starts (FEATURES, "Who it is for"; plan §5.10). */
export const PERSONA_HOME: Record<ViewerId, string> = {
  rima: '/home',
  abba: '/home',
  shahed: '/bridge-pack',
  nabila: '/blood',
}

/** What a persona is called on their own phone: "Abba" is Rima's word for her father, not his name. */
export const selfName = (person: Person) => (person.id === 'abba' ? person.name : person.shortName)

export function ageInYears(birthISO: string, now: Date) {
  const birth = parseISODate(birthISO)
  const hadBirthday =
    now.getMonth() > birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() >= birth.getDate())
  return now.getFullYear() - birth.getFullYear() - (hadBirthday ? 0 : 1)
}

/* ------------------------------------------------------------------ */
/* Presets: Abba's phone runs in Simple Mode with read-aloud (SUP-04, AX-05, AX-06). */

type Preset = Pick<Settings, 'simpleMode' | 'readAloud'>

const BEFORE_KEY = 'medibridge-persona-before'
const RESET_KEY = 'medibridge-demo-reset'

function readBefore(): Preset | null {
  try {
    return JSON.parse(localStorage.getItem(BEFORE_KEY) ?? 'null') as Preset | null
  } catch {
    return null
  }
}

// What the two settings were before the visit to Abba's phone. Kept in localStorage, beside the
// settings it restores, so a reload, or a new tab that starts as Rima, puts them back.
let before = readBefore()

/**
 * Entering Abba's view turns Simple Mode and read-aloud on, once; leaving puts
 * back what was there before. A setting the visitor switched off themselves in
 * between stays off. Says what it did, for the confirmation.
 */
export function syncPresets(viewerId: ViewerId): 'on' | 'back' | null {
  const { simpleMode, readAloud, update } = useSettings.getState()
  if (viewerId === 'abba' && !before) {
    before = { simpleMode, readAloud }
    update({ simpleMode: true, readAloud: true })
  } else if (viewerId !== 'abba' && before) {
    update({ simpleMode: simpleMode && before.simpleMode, readAloud: readAloud && before.readAloud })
    before = null
  } else {
    return null
  }
  try {
    if (before) localStorage.setItem(BEFORE_KEY, JSON.stringify(before))
    else localStorage.removeItem(BEFORE_KEY)
  } catch {
    /* the presets still hold until the page reloads */
  }
  return before ? 'on' : 'back'
}

/** Sign in as another persona and apply their presets. */
export function switchPersona(id: ViewerId) {
  useSession.getState().setViewer(id)
  return syncPresets(id)
}

/** "Reset demo" (plan §5.10): back to Rima, then a reload, which clears everything kept in memory. */
export function resetDemo() {
  switchPersona('rima')
  try {
    sessionStorage.setItem(RESET_KEY, '1')
  } catch {
    /* the reset still happens, only its confirmation is lost */
  }
  window.location.assign('/home')
}

/** True once, on the first page after a reset, so that page can confirm it. */
export function takeResetNotice() {
  try {
    const flagged = sessionStorage.getItem(RESET_KEY) === '1'
    sessionStorage.removeItem(RESET_KEY)
    return flagged
  } catch {
    return false
  }
}
