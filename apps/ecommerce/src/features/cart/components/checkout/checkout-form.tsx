'use client'

import React from 'react'
import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup } from '@/components/ui/radio-group'
import { useCartStore } from '@/features/cart/store'
import { useCheckoutForm } from '@/features/cart/hooks/use-checkout-form'
import { FORM_SECTIONS, PAYMENT_METHODS } from '@/features/cart/config/checkout.config'
import { PaymentMethodCard } from './payment-method-card'
import { CardProviderSelector } from './card-provider-selector'
import type { FieldConfig, PaymentMethod } from '@/features/cart/types/checkout.types'

function FormSection({
  title,
  id,
  children,
}: {
  title: string
  id: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5">
      <h2
        id={id}
        className="md:font-heading font-sans text-xl font-medium md:text-2xl md:font-medium"
      >
        {title}
      </h2>
      {children}
    </section>
  )
}

export function CheckoutForm({ siteName }: { siteName: string }) {
  const items = useCartStore((state) => state.items)
  const {
    field,
    errors,
    errorId,
    uid,
    paymentMethod,
    setPaymentMethod,
    cardProvider,
    setCardProvider,
    handleSubmit,
  } = useCheckoutForm(items, siteName)

  const renderField = (f: FieldConfig) => {
    const binding = field(f.key)
    return (
      <div key={f.key} className="flex flex-col gap-2">
        <Label htmlFor={binding.id} className="text-sm font-medium">
          {f.label}
          {f.required && <span className="sr-only"> (obligatorio)</span>}
        </Label>
        <Input
          type={f.type}
          placeholder={f.placeholder}
          required={f.required}
          autoComplete={AUTOCOMPLETE[f.key]}
          className="bg-surface h-12 px-3.5 text-base md:text-[15px]"
          {...binding}
        />
        {errors[f.key] && (
          <p id={errorId(f.key)} className="text-destructive text-[13px]">
            {errors[f.key]}
          </p>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">
      {FORM_SECTIONS.map((section, s) => (
        <FormSection key={section.title} title={section.title} id={`${uid}-section-${s}`}>
          {section.rows.map((row, i) =>
            row.length === 1 ? (
              renderField(row[0])
            ) : (
              <div key={i} className="grid gap-5 sm:grid-cols-2">
                {row.map(renderField)}
              </div>
            )
          )}
        </FormSection>
      ))}

      <FormSection title="Método de pago" id={`${uid}-section-payment`}>
        <RadioGroup
          value={paymentMethod}
          onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
          aria-labelledby={`${uid}-section-payment`}
          className="gap-3"
        >
          {PAYMENT_METHODS.map((method) => (
            <PaymentMethodCard
              key={method.value}
              id={`${uid}-pay-${method.value}`}
              value={method.value}
              label={method.label}
              description={method.description}
            />
          ))}
        </RadioGroup>

        {paymentMethod === 'card' && (
          <CardProviderSelector value={cardProvider} onValueChange={setCardProvider} uid={uid} />
        )}
      </FormSection>

      <div className="border-border flex flex-col gap-4 border-t pt-8">
        <Button type="submit" size="lg" className="w-full">
          <MessageCircle aria-hidden="true" />
          Finalizar pedido por WhatsApp
        </Button>
        <p className="text-muted-foreground text-center text-[13px] leading-relaxed">
          Se abrirá WhatsApp con tu pedido listo para enviar. Confirmamos disponibilidad, envío y
          pago antes de cobrar.
        </p>
      </div>
    </form>
  )
}

const AUTOCOMPLETE: Partial<Record<FieldConfig['key'], string>> = {
  email: 'email',
  fullName: 'name',
  phone: 'tel',
  address: 'street-address',
  city: 'address-level2',
  department: 'address-level1',
}
