import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from './session'
import { dataSource } from './source'
import type { DoseSlotId, HealthRecord } from './types'

/** Who is signed in on this device: Rima by default, or the persona being viewed (plan §5.10). */
export const useViewerId = () => useSession((s) => s.viewerId)

export const useFamily = () => {
  const viewerId = useViewerId()
  return useQuery({ queryKey: ['family', viewerId], queryFn: () => dataSource.getFamily() })
}

export const usePeople = () => useQuery({ queryKey: ['people'], queryFn: () => dataSource.getPeople() })

export const usePerson = (id: string) =>
  useQuery({ queryKey: ['person', id], queryFn: () => dataSource.getPerson(id) })

export const useRecords = (personId: string) =>
  useQuery({ queryKey: ['records', personId], queryFn: () => dataSource.getRecords(personId) })

export const useRecord = (id: string) => useQuery({ queryKey: ['record', id], queryFn: () => dataSource.getRecord(id) })

export const useDoseSlots = (personId: string) =>
  useQuery({ queryKey: ['dose-slots', personId], queryFn: () => dataSource.getDoseSlots(personId) })

export const useDoseEvents = (personId: string) =>
  useQuery({ queryKey: ['dose-events', personId], queryFn: () => dataSource.getDoseEvents(personId) })

export const useVaccinesDue = (personId: string) =>
  useQuery({ queryKey: ['vaccines-due', personId], queryFn: () => dataSource.getVaccinesDue(personId) })

export const useDonors = () => useQuery({ queryKey: ['donors'], queryFn: () => dataSource.getDonors() })

export const useHospitals = () => useQuery({ queryKey: ['hospitals'], queryFn: () => dataSource.getHospitals() })

/** Add or remove a record; every screen showing records refreshes (TL-01–03). */
export function useRecordActions() {
  const queryClient = useQueryClient()
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['records'] }),
      queryClient.invalidateQueries({ queryKey: ['record'] }),
    ])
  return {
    add: async (record: HealthRecord, ledFrom?: string) => {
      await dataSource.addRecord(record, ledFrom)
      await refresh()
    },
    remove: async (id: string) => {
      await dataSource.removeRecord(id)
      await refresh()
    },
  }
}

/** Tick or untick a dose; the carer's screens refresh too (MED-04, FC-02). */
export function useDoseActions() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['dose-events'] })
  return {
    tick: async (personId: string, date: string, slot: DoseSlotId, takenAt: string) => {
      await dataSource.tickDose(personId, date, slot, takenAt)
      await refresh()
    },
    untick: async (personId: string, date: string, slot: DoseSlotId) => {
      await dataSource.untickDose(personId, date, slot)
      await refresh()
    },
  }
}
