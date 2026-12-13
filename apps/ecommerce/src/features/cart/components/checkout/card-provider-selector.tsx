import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { CARD_PROVIDERS } from '@/features/cart/config/checkout.config'
import type { CardProvider } from '@/features/cart/types/checkout.types'

interface CardProviderSelectorProps {
  value: CardProvider
  onValueChange: (v: CardProvider) => void
  uid: string
}

export function CardProviderSelector({ value, onValueChange, uid }: CardProviderSelectorProps) {
  const labelId = `${uid}-card-label`
  return (
    <div className="border-gold/40 flex flex-col gap-3 border-l pl-4">
      <p id={labelId} className="text-[13px] font-medium">
        Pasarela preferida
      </p>
      <RadioGroup
        value={value}
        onValueChange={(v) => onValueChange(v as CardProvider)}
        aria-labelledby={labelId}
        className="flex flex-wrap gap-2"
      >
        {CARD_PROVIDERS.map((provider) => {
          const id = `${uid}-card-${provider.value}`
          return (
            <Label
              key={provider.value}
              htmlFor={id}
              className="bg-surface border-input has-data-[state=checked]:border-foreground flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-normal transition-colors has-focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--ring)]"
            >
              <RadioGroupItem value={provider.value} id={id} />
              {provider.label}
            </Label>
          )
        })}
      </RadioGroup>
    </div>
  )
}
