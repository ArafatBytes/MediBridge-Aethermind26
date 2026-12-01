import { accessBn, accessEn } from '@/features/accessibility/strings'
import { addBn, addEn } from '@/features/add/strings'
import { bloodBn, bloodEn } from '@/features/blood/strings'
import { packBn, packEn } from '@/features/bridgepack/strings'
import { personaBn, personaEn } from '@/features/persona/strings'
import { tourBn, tourEn } from '@/features/tour/strings'
import i18n from '.'

/**
 * The newer screens' words, added to i18next when the app shell (or the shared
 * Bridge Pack page) loads, so the landing page does not download them
 * (plan §5.9: initial JavaScript under about 200 KB gzipped).
 * Import this file for its side effect before using any of these keys.
 */
const featuresBn = { access: accessBn, add: addBn, blood: bloodBn, pack: packBn, persona: personaBn, tour: tourBn }
export type FeatureStrings = typeof featuresBn
const featuresEn: FeatureStrings = { access: accessEn, add: addEn, blood: bloodEn, pack: packEn, persona: personaEn, tour: tourEn }

i18n.addResourceBundle('bn', 'translation', featuresBn, true, true)
i18n.addResourceBundle('en', 'translation', featuresEn, true, true)
