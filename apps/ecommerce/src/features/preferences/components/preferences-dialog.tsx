import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { availablePreferences, type PreferenceId } from '../domain/preferences'
import { setPreference, usePreference } from '../store/preferences.store'

function PreferenceRow({
  id,
  label,
  description,
}: {
  id: PreferenceId
  label: string
  description: string
}) {
  const checked = usePreference(id)
  const inputId = `preference-${id}`
  return (
    <FieldLabel htmlFor={inputId}>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>{label}</FieldTitle>
          <FieldDescription>{description}</FieldDescription>
        </FieldContent>
        <Switch id={inputId} checked={checked} onCheckedChange={(v) => setPreference(id, v)} />
      </Field>
    </FieldLabel>
  )
}

export function PreferencesDialog({ effects }: { effects: readonly string[] }) {
  const items = availablePreferences({ effects })
  if (items.length === 0) return null
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" className="h-auto p-0 text-xs">
          Preferencias
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Preferencias</DialogTitle>
          <DialogDescription>
            Ajusta cómo se ve y se comporta el sitio. Se guarda en este navegador.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          {items.map((p) => (
            <PreferenceRow
              key={p.id}
              id={p.id as PreferenceId}
              label={p.label}
              description={p.description}
            />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
