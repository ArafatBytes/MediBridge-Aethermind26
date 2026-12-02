import { useEffect } from 'react'
import { create } from 'zustand'
import { emptyBook, memberKey, type InviteBook } from './rules'

const KEY = 'medibridge-invitations-v1'
const useCache = create<{ book: InviteBook | null; failed: boolean }>(() => ({ book: null, failed: false }))
let memory: InviteBook | undefined

// HTTPS and localhost support cross-tab Web Locks. Older or insecure browsers
// use tab storage so independent tabs cannot overwrite one another's awards.
const locks = navigator.locks
function availableStorage(): Storage | null {
  try {
    const storage = locks ? localStorage : sessionStorage
    storage.getItem(KEY)
    return storage
  } catch {
    return null
  }
}
const storage = availableStorage()

function readBook(): InviteBook {
  if (storage) {
    const stored = storage.getItem(KEY)
    return stored ? (JSON.parse(stored) as InviteBook) : emptyBook()
  }
  return structuredClone(memory ?? emptyBook())
}

export function existingAccountKey(email?: string) {
  const book = readBook()
  const key = memberKey(book, email)
  return book.members[key] ? key : null
}

/** Reserve a slot or credit a week in one exclusive read/modify/write operation. */
export async function updateBook<T>(change: (book: InviteBook) => T): Promise<T> {
  function commit() {
    const book = readBook()
    const result = change(book)
    storage?.setItem(KEY, JSON.stringify(book))
    memory = book
    useCache.setState({ book, failed: false })
    return result
  }
  return locks && storage ? locks.request(KEY, commit) : commit()
}

export function refreshBook() {
  try {
    useCache.setState({ book: readBook(), failed: false })
  } catch {
    useCache.setState({ failed: true })
  }
}

export function useInviteBook() {
  const cache = useCache()
  useEffect(() => {
    refreshBook()
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === KEY) refreshBook()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', refreshBook)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', refreshBook)
    }
  }, [])
  return cache
}
