import { Label } from '@/components/ui/label'
import { RadioGroupItem } from '@/components/ui/radio-group'

interface PaymentMethodCardProps {
  id: string
  value: string
  label: string
  description: string
}

export function PaymentMethodCard({ id, value, label, description }: PaymentMethodCardProps) {
  return (
    <Label
      htmlFor={id}
      className="bg-surface border-input has-data-[state=checked]:border-foreground relative flex w-full cursor-pointer items-start gap-3 rounded-lg border p-4 font-normal transition-colors has-focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--ring)]"
    >
      <RadioGroupItem value={value} id={id} className="mt-0.5" />
      <span className="grid gap-1">
        <span className="text-[15px] leading-tight font-medium">{label}</span>
        <span className="text-muted-foreground text-[13px] leading-relaxed">{description}</span>
      </span>
    </Label>
  )
}
