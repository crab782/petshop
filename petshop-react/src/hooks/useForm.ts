import { useCallback, useRef, useState } from 'react'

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

/**
 * 对应 Vue useForm：reactive(formData) → useState，ref → useState/useRef。
 * 使用 formDataRef 与 submittingRef 保证同步读取，避免同一次事件内的闭包陈旧值与重复提交。
 */
export function useForm<T extends Record<string, any>>(initialData: T): UseFormReturn<T> {
  const [formData, setFormData] = useState<T>({ ...initialData })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [isValid, setIsValid] = useState<boolean>(true)

  const formDataRef = useRef<T>(formData)
  formDataRef.current = formData
  const submittingRef = useRef<boolean>(false)

  const setFieldValue = useCallback((field: keyof T, value: any): void => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }))
    setErrors((prev) => {
      if (!prev[field as string]) return prev
      const nextErrors = { ...prev }
      delete nextErrors[field as string]
      return nextErrors
    })
  }, [])

  const setFieldError = useCallback((field: keyof T, error: string): void => {
    setErrors((prev) => ({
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
    let valid = true
    const nextErrors: Record<string, string> = {}

    for (const field in rules) {
      const rule = rules[field]
      const value = formDataRef.current[field]
      const error = rule(value)

      if (error) {
        nextErrors[field] = error
        valid = false
      }
    }

    setErrors(nextErrors)
    setIsValid(valid)
    return valid
  }, [])

  const handleSubmit = useCallback(async (submitFn: (data: T) => Promise<void>): Promise<void> => {
    if (submittingRef.current) return

    submittingRef.current = true
    setIsSubmitting(true)

    try {
      await submitFn({ ...formDataRef.current })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }, [])

  const reset = useCallback((newInitialData?: Partial<T>): void => {
    const data = newInitialData
      ? { ...initialData, ...newInitialData }
      : { ...initialData }
    formDataRef.current = data
    setFormData(data)
    setErrors({})
    setIsValid(true)
    submittingRef.current = false
    setIsSubmitting(false)
  }, [initialData])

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
