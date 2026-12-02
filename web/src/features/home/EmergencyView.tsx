import { BadgeCheck, Hospital, Info, Phone, QrCode, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/layout/PageHeader'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { useHospitals } from '@/data/hooks'
import type { Localized, Medicine, Person } from '@/data/types'
import { useLocalized } from '@/i18n/useLocalized'

// Chip's fixed line height is made for one line; these may wrap at large text sizes.
const WRAP = 'leading-[1.7]'

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className="mt-1.5">{children}</dd>
    </div>
  )
}

function ChipList({ items, empty }: { items: ReactNode[]; empty: string }) {
  if (items.length === 0) return <span className="text-muted">{empty}</span>
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}

interface EmergencyViewProps {
  viewer: Person
  /** Whose emergency facts these are: the viewer, or the person they look after. */
  subject: Person
  /** The medicines the person takes now. */
  medicines: Medicine[]
  /** Whom to call for this person (EC-02). */
  contact?: Person
  contactRelation?: Localized
  /** Simulated call to the contact; left out when the contact is the viewer. */
  onCall?: () => void
}

/**
 * One job on the screen: call for help. Under it, what a first responder needs
 * to know (EC-02). The 999 button is a toast, never a real `tel:` link, so
 * nobody trying the prototype dials the emergency services by accident.
 */
export function EmergencyView({ viewer, subject, medicines, contact, contactRelation, onCall }: EmergencyViewProps) {
  const { t } = useTranslation()
  const L = useLocalized()
  const hospitals = useHospitals()
  const own = viewer.id === subject.id
  const of = L(subject.forms.possessive)
  // The mock lists each hospital's area as "Dhap, Rangpur": the nearest is the one in the person's city.
  const hospital = hospitals.data?.find((h) => h.area.en.includes(subject.city.en))

  return (
    <>
      <PageHeader
        companion="concerned"
        eyebrow={L(subject.name)}
        title={
          <>
            {t('persona.em.title')} <em className="lp-italic">{t('persona.em.titleEm')}</em>
          </>
        }
        sub={t('persona.em.sub')}
      />

      <button
        type="button"
        onClick={() => toast({ title: t('persona.em.call999Toast'), tone: 'neutral' })}
        className="flex w-full items-center gap-4 rounded-[28px] bg-danger p-5 text-start text-on-brand shadow-3 transition-transform duration-200 ease-out-soft active:scale-[0.98] sm:gap-5 sm:p-6"
      >
        <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-on-brand/15 sm:size-20">
          <Phone className="size-8 sm:size-10" />
        </span>
        <span className="min-w-0">
          <span className="tabular block text-[calc(2rem*var(--lp-damp))] font-semibold leading-tight">{t('persona.em.call999')}</span>
          <span className="mt-1 block leading-snug">{t('persona.em.call999Note')}</span>
        </span>
      </button>

      {hospitals.isPending ? (
        <Skeleton className="h-24 rounded-lg" />
      ) : hospital ? (
        <Card className="flex flex-wrap items-center gap-x-4 gap-y-3 p-5">
          <span className="grid size-14 shrink-0 place-items-center rounded-[18px] bg-danger-soft text-danger">
            <Hospital className="size-7" aria-hidden />
          </span>
          <div className="min-w-0 flex-[1_1_12rem]">
            <p className="text-sm font-semibold text-muted">
              {own ? t('persona.em.nearMine') : t('persona.em.nearTheirs', { of })}
            </p>
            <p className="text-[1.25rem] font-semibold leading-snug">{L(hospital.name)}</p>
            <p className="text-muted">{L(hospital.area)}</p>
          </div>
        </Card>
      ) : null}

      <section aria-labelledby="emergency-facts">
        <Card className="p-5 sm:p-6">
          <h2 id="emergency-facts" className="lp-display lp-h3">
            {own ? t('persona.em.factsMine') : t('persona.em.factsTheirs', { of })}
          </h2>
          <dl className="mt-4 divide-y divide-[var(--lp-line)]">
            <Fact label={t('persona.em.blood')}>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span lang="en" className="lp-display text-[calc(2.4rem*var(--lp-damp))] leading-none text-danger">
                  {subject.bloodGroup}
                </span>
                {subject.bloodGroupVerifiedBy ? (
                  <Chip tone="brand" className={WRAP}>
                    <BadgeCheck aria-hidden />
                    {t('persona.em.verified')}
                  </Chip>
                ) : (
                  <Chip className={WRAP}>
                    <Info aria-hidden />
                    {t('persona.em.unverified')}
                  </Chip>
                )}
              </span>
            </Fact>
            <Fact label={t('persona.em.allergies')}>
              <ChipList
                empty={t('persona.em.none')}
                items={subject.allergies.map((a) => (
                  <Chip tone="danger" className={WRAP}>
                    <TriangleAlert aria-hidden />
                    {L(a)}
                  </Chip>
                ))}
              />
            </Fact>
            <Fact label={t('persona.em.conditions')}>
              <ChipList empty={t('persona.em.none')} items={subject.conditions.map((c) => <Chip className={WRAP}>{L(c)}</Chip>)} />
            </Fact>
            <Fact label={t('family.currentMeds')}>
              <ChipList empty={t('persona.em.none')} items={medicines.map((m) => <Chip lang="en">{m.brand}</Chip>)} />
            </Fact>
            <Fact label={t('persona.em.contact')}>
              {contact ? (
                <span className="flex flex-wrap items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-3">
                    <PersonAvatar person={contact} size={44} />
                    <span className="min-w-0 leading-snug">
                      <span className="block font-semibold">{L(contact.name)}</span>
                      <span className="block text-sm text-muted">
                        {contact.id === viewer.id ? t('family.access.self') : contactRelation ? L(contactRelation) : null}
                      </span>
                    </span>
                  </span>
                  {onCall && (
                    <Button variant="secondary" onClick={onCall}>
                      <Phone aria-hidden />
                      {t('home.call', { to: L(contact.forms.objective) })}
                    </Button>
                  )}
                </span>
              ) : (
                <span className="text-muted">{t('persona.em.none')}</span>
              )}
            </Fact>
          </dl>
        </Card>
      </section>

      <p className="flex items-start gap-2 text-sm text-muted">
        <QrCode className="mt-0.5 size-[1.15em] shrink-0" aria-hidden />
        {t('persona.em.cardLater')}
      </p>
    </>
  )
}
