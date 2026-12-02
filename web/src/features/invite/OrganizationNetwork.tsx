import { Droplet } from 'lucide-react'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { formatNumber } from '@/lib/format'
import { ORG_PRO } from './copy'
import { organizationGroups, organizations, type OrganizationKind } from './organizations'

const center = { x: 170, y: 80 }

function pointOnEllipse(index: number, radius: number) {
  const angle = (index / organizations.length - 0.42) * Math.PI * 2
  return {
    x: center.x + Math.cos(angle) * 147 * radius,
    y: center.y + Math.sin(angle) * 65 * radius,
  }
}

const branches = organizationGroups.map((group) => {
  const start = organizations.indexOf(group.members[0])
  const junction = pointOnEllipse(start + (group.members.length - 1) / 2, 0.46)
  const nodes = group.members.map((organization, i) => ({
    organization,
    ...pointOnEllipse(start + i, i % 2 === 0 ? 1 : 0.8),
  }))
  return { ...group, junction, nodes }
})

function OrganizationMark({ kind }: { kind: OrganizationKind }) {
  if (kind === 'ngo') return <rect x="-5" y="-5" width="10" height="10" rx="2" />
  if (kind === 'donor') return <circle r="5" />
  return <path d="M0 -6 6 0 0 6 -6 0Z" />
}

export function OrganizationNetwork({ selected }: { selected: string }) {
  const L = useLocalized()
  const lang = useLang()
  return (
    <figure className="org-network" aria-labelledby="org-network-caption">
      <figcaption id="org-network-caption">
        <strong className="lp-display">{formatNumber(organizations.length, lang)}</strong>
        <span>{L(ORG_PRO.connected)}</span>
      </figcaption>
      <svg className="org-network-plot" viewBox="0 0 340 160" role="img" aria-label={L(ORG_PRO.graph)}>
        {branches.map(({ kind, junction, nodes }) => (
          <g key={kind} data-org-kind={kind}>
            <g className="org-network-edges">
              <line x1={center.x} y1={center.y} x2={junction.x} y2={junction.y} />
              {nodes.map(({ organization, x, y }) => (
                <line key={organization.id} x1={junction.x} y1={junction.y} x2={x} y2={y} />
              ))}
            </g>
            {nodes.map(({ organization, x, y }) => (
              <g key={organization.id} transform={`translate(${x} ${y})`} fill="currentColor">
                <title>{L(organization)}</title>
                {selected === organization.id && <circle className="org-network-selection" r="10" />}
                <OrganizationMark kind={kind} />
              </g>
            ))}
          </g>
        ))}
        <g transform={`translate(${center.x} ${center.y})`} aria-hidden>
          <circle className="org-network-halo" r="23" />
          <circle className="org-network-hub" r="16" />
          <Droplet x="-9" y="-9" size={18} className="org-network-drop" />
        </g>
      </svg>
      <ul className="org-network-key">
        {organizationGroups.map(({ kind, label, members }) => (
          <li key={kind}>
            <svg viewBox="-7 -7 14 14" fill="currentColor" data-org-kind={kind} aria-hidden>
              <OrganizationMark kind={kind} />
            </svg>
            <span>{L(label)} <b>{formatNumber(members.length, lang)}</b></span>
          </li>
        ))}
      </ul>
    </figure>
  )
}
