import * as React from 'react'
import { cn } from '@/lib/utils'

interface RadioGroupContextValue {
  value: string
  onValueChange: (value: string) => void
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null)

export interface RadioGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value?: string
  modelValue?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onChange?: (value: string) => void
}

/** 对应 Vue RadioGroup.vue：provide('radioGroupValue') → Context，v-model → value + onValueChange */
const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, value, modelValue, defaultValue = '', onValueChange, onChange, children, ...props }, ref) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue)
    const isControlled = value !== undefined || modelValue !== undefined
    const currentValue = value ?? modelValue ?? internalValue

    const handleValueChange = React.useCallback((next: string) => {
      if (!isControlled) setInternalValue(next)
      onValueChange?.(next)
      onChange?.(next)
    }, [isControlled, onValueChange, onChange])

    const context = React.useMemo(
      () => ({ value: currentValue, onValueChange: handleValueChange }),
      [currentValue, handleValueChange]
    )

    return (
      <RadioGroupContext.Provider value={context}>
        <div
          ref={ref}
          role="radiogroup"
          className={cn(className)}
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    )
  }
)
RadioGroup.displayName = 'RadioGroup'

export interface RadioGroupItemProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  value: string
}

const RadioGroupItem = React.forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ className, value, children, ...props }, ref) => {
    const group = React.useContext(RadioGroupContext)
    const checked = group?.value === value

    return (
      <div className="inline-flex flex-col">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            ref={ref}
            type="radio"
            value={value}
            checked={checked}
            className={cn('h-4 w-4', className)}
            onChange={() => group?.onValueChange(value)}
            {...props}
          />
          {children}
        </label>
      </div>
    )
  }
)
RadioGroupItem.displayName = 'RadioGroupItem'

export { RadioGroup, RadioGroupItem, RadioGroupContext }
