import { useState, useCallback } from 'react'

interface UseFormReturn<T> {
  formData: T
  errors: Record<string, string>
  isSubmitting: boolean
  isValid: boolean
  setFieldValue: (field: keyof T, value: any) => void
  setFieldError: (field: keyof T, error: string) => void
  clearErrors: () => void
  validate: (rules: Record<keyof T, (value: any) => string | null>) => boolean
  handleSubmit: (submitFn: (data: T) => Promise<void>) => Promise<void>
  reset: (initialData?: Partial<T>) => void
}

export function useForm<T extends Record<string, any>>(initialData: T): UseFormReturn<T> {
  const [formData, setFormData] = useState<T>({ ...initialData })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [isValid, setIsValid] = useState<boolean>(true)

  const setFieldValue = useCallback((field: keyof T, value: any): void => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    if (errors[field as string]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field as string]
        return newErrors
      })
    }
  }, [errors])

  const setFieldError = useCallback((field: keyof T, error: string): void => {
    setErrors(prev => ({
      ...prev,
      [field]: error
    }))
    setIsValid(false)
  }, [])

  const clearErrors = useCallback((): void => {
    setErrors({})
    setIsValid(true)
  }, [])

  const validate = useCallback((rules: Record<keyof T, (value: any) => string | null>): boolean => {
    clearErrors()
    let valid = true

    Object.keys(rules).forEach(field => {
      const rule = rules[field as keyof T]
      const value = formData[field as keyof T]
      const error = rule(value)

      if (error) {
        setErrors(prev => ({
          ...prev,
          [field]: error
        }))
        valid = false
      }
    })

    setIsValid(valid)
    return valid
  }, [formData, clearErrors])

  const handleSubmit = useCallback(async (submitFn: (data: T) => Promise<void>): Promise<void> => {
    if (isSubmitting) return

    setIsSubmitting(true)

    try {
      await submitFn({ ...formData })
    } finally {
      setIsSubmitting(false)
    }
  }, [formData, isSubmitting])

  const reset = useCallback((newInitialData?: Partial<T>): void => {
    const data = newInitialData ? { ...initialData, ...newInitialData } : initialData
    setFormData(data)
    clearErrors()
    setIsSubmitting(false)
  }, [initialData, clearErrors])

  return {
    formData,
    errors,
    isSubmitting,
    isValid,
    setFieldValue,
    setFieldError,
    clearErrors,
    validate,
    handleSubmit,
    reset
  }
}
