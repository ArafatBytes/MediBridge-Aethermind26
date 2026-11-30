import { ArrowRight, BookOpenText, Focus, Hand } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { useSettings } from '@/state/settings'
import { LanguageSwitch, MotionPicker, SettingSwitch, TextSizeControl, ThemePicker } from './controls'

/** The most-used settings, one tap away from every screen (AX-18). */
export function QuickPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation()
  const { simpleMode, dyslexia, focusMode, update } = useSettings()

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('shell.accessibilityTitle')}
      description={t('shell.accessibilityHint')}
    >
      <div className="space-y-6">
        <TextSizeControl />
        <div className="space-y-2">
          <p className="font-semibold">{t('settings.theme.label')}</p>
          <ThemePicker showHints={false} />
        </div>
        <div className="divide-y divide-line-soft border-y border-line-soft">
          <SettingSwitch
            icon={<Hand />}
            label={t('settings.simple.label')}
            hint={t('settings.simple.hint')}
            checked={simpleMode}
            onCheckedChange={(checked) => update({ simpleMode: checked })}
          />
          <SettingSwitch
            icon={<BookOpenText />}
            label={t('settings.dyslexia.label')}
            hint={t('settings.dyslexia.hint')}
            checked={dyslexia}
            onCheckedChange={(checked) => update({ dyslexia: checked })}
          />
          <SettingSwitch
            icon={<Focus />}
            label={t('shell.focusMode')}
            hint={t('shell.focusModeHint')}
            checked={focusMode}
            onCheckedChange={(checked) => {
              update({ focusMode: checked })
              if (checked) onOpenChange(false)
            }}
          />
        </div>
        <MotionPicker />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-semibold">{t('settings.language.label')}</span>
          <LanguageSwitch />
        </div>
        <Button asChild variant="secondary" className="w-full">
          <Link to="/settings/accessibility" onClick={() => onOpenChange(false)}>
            {t('shell.accessibilityAll')}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </Sheet>
  )
}
