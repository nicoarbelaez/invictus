'use client'

import { useId, useState } from 'react'
import { FORM_SECTIONS, INITIAL_FORM } from '@/features/cart/config/checkout.config'
import { buildOrderMessage, buildWhatsAppUrl } from '@/features/cart/utils/checkout-utils'
import type { CardProvider, FormState, PaymentMethod } from '@/features/cart/types/checkout.types'
import type { CartItem } from '@/features/cart/store'

export type FieldBinder = (key: keyof FormState) => {
  id: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  'aria-invalid'?: true
  'aria-describedby'?: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

const FIELDS = FORM_SECTIONS.flatMap((section) => section.rows.flat())
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {}
  for (const f of FIELDS) {
    const value = form[f.key].trim()
    if (f.required && !value) errors[f.key] = 'Este campo es obligatorio.'
    else if (f.type === 'email' && value && !EMAIL_PATTERN.test(value))
      errors[f.key] = 'Ingresa un correo válido, por ejemplo nombre@correo.com.'
  }
  return errors
}

export function useCheckoutForm(items: CartItem[], siteName: string) {
  const uid = useId()
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [cardProvider, setCardProvider] = useState<CardProvider>('mercadopago')

  const errorId = (key: keyof FormState) => `${uid}-${key}-error`

  const field: FieldBinder = (key) => ({
    id: `${uid}-${key}`,
    value: form[key],
    onChange: (e) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }))
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
    },
    ...(errors[key] && { 'aria-invalid': true, 'aria-describedby': errorId(key) }),
  })

  // Every payment method closes on WhatsApp (DESIGN.md E4); the card provider is a preference
  // the team answers with a payment link.
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    const firstInvalid = FIELDS.find((f) => nextErrors[f.key])
    if (firstInvalid) {
      document.getElementById(`${uid}-${firstInvalid.key}`)?.focus()
      return
    }
    const message = buildOrderMessage(form, items, paymentMethod, cardProvider, siteName)
    window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer')
  }

  return {
    field,
    errors,
    errorId,
    uid,
    paymentMethod,
    setPaymentMethod,
    cardProvider,
    setCardProvider,
    handleSubmit,
  }
}
