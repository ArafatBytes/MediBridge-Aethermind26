import { Hand, RotateCcw, RotateCw } from 'lucide-react'
import { useContext } from 'react'
import { useLocalized } from '@/i18n/useLocalized'
import { DirectDoel } from './perches'

export function DoelControls() {
  const direct = useContext(DirectDoel)
  const L = useLocalized()
  return (
    <div className="doel-controls">
      <button
        type="button"
        aria-label={L({ en: 'Turn Doel left', bn: 'দোয়েলকে বাঁ দিকে ঘোরান' })}
        onClick={() => direct('left')}
      >
        <RotateCcw aria-hidden />
      </button>
      <button type="button" onClick={() => direct('wave')}>
        <Hand aria-hidden />
        {L({ en: 'Wave to Doel', bn: 'দোয়েলকে হাত নাড়ুন' })}
      </button>
      <button
        type="button"
        aria-label={L({ en: 'Turn Doel right', bn: 'দোয়েলকে ডান দিকে ঘোরান' })}
        onClick={() => direct('right')}
      >
        <RotateCw aria-hidden />
      </button>
    </div>
  )
}
