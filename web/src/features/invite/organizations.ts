import type { Localized } from '@/data/types'

export interface Organization extends Localized {
  id: string
}

export type OrganizationKind = 'ngo' | 'donor' | 'service'

// Fictional partners shared by the sponsorship picker and the network diagram.
export const organizationGroups: { kind: OrganizationKind; label: Localized; members: Organization[] }[] = [
  {
    kind: 'ngo',
    label: { bn: 'এনজিও', en: 'Community NGOs' },
    members: [
      { id: 'shaluk', bn: 'শালুক কমিউনিটি ট্রাস্ট', en: 'Shaluk Community Trust' },
      { id: 'doyelpara', bn: 'দোয়েলপাড়া কল্যাণ সমিতি', en: 'Doyelpara Welfare Society' },
      { id: 'nabapath', bn: 'নবপথ কমিউনিটি ফাউন্ডেশন', en: 'Nabapath Community Foundation' },
      { id: 'bakultala', bn: 'বকুলতলা প্রতিবেশী সংঘ', en: 'Bakultala Neighbours' },
      { id: 'nodipar', bn: 'নদীপাড় সেবাসংঘ', en: 'Nodipar Care Collective' },
      { id: 'shirish', bn: 'শিরীষ জনকল্যাণ সংঘ', en: 'Shirish Community Circle' },
    ],
  },
  {
    kind: 'donor',
    label: { bn: 'রক্তদাতা দল', en: 'Donor groups' },
    members: [
      { id: 'palash', bn: 'পলাশ রক্তদাতা চক্র', en: 'Palash Donor Circle' },
      { id: 'shapla', bn: 'শাপলা ক্যাম্পাস রক্তদাতা দল', en: 'Shapla Campus Donors' },
      { id: 'kadam', bn: 'কদম তরুণ রক্তদাতা দল', en: 'Kadam Youth Donors' },
      { id: 'titas', bn: 'তিতাস পাড়া রক্তদাতা দল', en: 'Titas Neighbourhood Donors' },
      { id: 'sonalu', bn: 'সোনালু রক্তবন্ধু', en: 'Sonalu Donor Friends' },
      { id: 'meghla', bn: 'মেঘলা রক্তদাতা ক্লাব', en: 'Meghla Donor Club' },
      { id: 'bela', bn: 'বেলা শিক্ষার্থী রক্তদাতা দল', en: 'Bela Student Donors' },
    ],
  },
  {
    kind: 'service',
    label: { bn: 'সমাজসেবী দল', en: 'Social service teams' },
    members: [
      { id: 'shiuli', bn: 'শিউলি স্বেচ্ছাসেবী দল', en: 'Shiuli Volunteer Team' },
      { id: 'bhor', bn: 'ভোর কমিউনিটি কিচেন', en: 'Bhor Community Kitchen' },
      { id: 'dhanmala', bn: 'ধানমালা যুব সেবা দল', en: 'Dhanmala Youth Service' },
      { id: 'banshbari', bn: 'বাঁশবাড়ি পাড়া সহায়তা দল', en: 'Banshbari Neighbourhood Aid' },
      { id: 'rongdhonu', bn: 'রংধনু সেবা দল', en: 'Rongdhonu Care Team' },
      { id: 'chhatim', bn: 'ছাতিম পরিবার সহায়তা দল', en: 'Chhatim Family Support' },
    ],
  },
]

export const organizations = organizationGroups.flatMap((group) => group.members)
export const findOrganization = (id?: string) => organizations.find((organization) => organization.id === id)
