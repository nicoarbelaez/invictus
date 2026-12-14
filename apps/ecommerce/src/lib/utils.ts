import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Our @utility type-* classes (global.css) set the font size, so tailwind-merge must treat them as
// font-size: otherwise a component default like `text-sm` survives and wins over them.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        { type: ['hero', 'page', 'section', 'product', 'label', 'label-sm', 'label-lg', 'price'] },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
