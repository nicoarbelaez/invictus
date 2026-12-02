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
      className="bg-surface border-input has-data-[state=checked]:border-foreground has-focus-visible:ring-ring/50 relative flex w-full cursor-pointer items-start gap-3 rounded-lg border p-4 font-normal transition-colors has-focus-visible:ring-3"
    >
      <RadioGroupItem value={value} id={id} className="mt-0.5" />
      <span className="grid gap-1">
        <span className="text-[15px] leading-tight font-medium">{label}</span>
        <span className="text-muted-foreground text-[13px] leading-relaxed">{description}</span>
      </span>
    </Label>
  )
}
