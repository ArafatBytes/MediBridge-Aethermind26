import { useQuery } from '@tanstack/react-query'
import { dataSource } from './source'

export const useFamily = () => useQuery({ queryKey: ['family'], queryFn: () => dataSource.getFamily() })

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
