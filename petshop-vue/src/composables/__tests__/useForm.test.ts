import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useForm } from '../useForm'

describe('useForm', () => {
  describe('初始状态', () => {
    it('应该正确初始化表单数据', () => {
      const initialData = { name: 'test', age: 25 }
      const { formData, errors, isSubmitting, isValid } = useForm(initialData)

      expect(formData.name).toBe('test')
      expect(formData.age).toBe(25)
      expect(errors.value).toEqual({})
      expect(isSubmitting.value).toBe(false)
      expect(isValid.value).toBe(true)
    })

    it('应该创建表单数据的副本（不修改原始数据）', () => {
      const initialData = { name: 'original' }
      const { formData } = useForm(initialData)

      formData.name = 'modified'

      expect(initialData.name).toBe('original')
      expect(formData.name).toBe('modified')
    })

    it('应该支持空对象作为初始数据', () => {
      const { formData, isValid } = useForm({})

      expect(formData).toEqual({})
      expect(isValid.value).toBe(true)
    })
  })

  describe('setFieldValue', () => {
    it('应该设置指定字段的值', () => {
      const { formData, setFieldValue } = useForm({ name: '', age: 0 })

      setFieldValue('name', 'John')
      setFieldValue('age', 30)

      expect(formData.name).toBe('John')
      expect(formData.age).toBe(30)
    })

    it('设置字段值时应该清除该字段的错误', () => {
      const { errors, setFieldValue } = useForm({ name: '', email: '' })

      errors.value = { name: 'Name is required', email: 'Email is required' }

      setFieldValue('name', 'John')

      expect(errors.value.name).toBeUndefined()
      expect(errors.value.email).toBe('Email is required')
    })

    it('设置嵌套字段值', () => {
      const { formData, setFieldValue } = useForm({ user: { name: '' } })

      setFieldValue('user' as any, { name: 'Jane' })

      expect((formData as any).user.name).toBe('Jane')
    })
  })

  describe('setFieldError', () => {
    it('应该设置指定字段的错误信息', () => {
      const { errors, setFieldError } = useForm({ name: '', email: '' })

      setFieldError('name', 'Name is required')

      expect(errors.value.name).toBe('Name is required')
    })

    it('设置字段错误时应该使表单无效', () => {
      const { isValid, setFieldError } = useForm({ name: '' })

      setFieldError('name', 'Required')

      expect(isValid.value).toBe(false)
    })

    it('应该覆盖该字段之前的错误信息', () => {
      const { errors, setFieldError } = useForm({ name: '' })

      setFieldError('name', 'First error')
      setFieldError('name', 'Second error')

      expect(errors.value.name).toBe('Second error')
    })

    it('应该保留其他字段的错误信息', () => {
      const { errors, setFieldError } = useForm({ name: '', email: '' })

      errors.value = { email: 'Email error' }
      setFieldError('name', 'Name error')

      expect(errors.value.email).toBe('Email error')
      expect(errors.value.name).toBe('Name error')
    })
  })

  describe('clearErrors', () => {
    it('应该清除所有错误', () => {
      const { errors, clearErrors } = useForm({ name: '', email: '' })

      errors.value = { name: 'Name error', email: 'Email error' }
      clearErrors()

      expect(errors.value).toEqual({})
    })

    it('清除错误后应该使表单有效', () => {
      const { isValid, clearErrors } = useForm({ name: '' })

      isValid.value = false
      clearErrors()

      expect(isValid.value).toBe(true)
    })
  })

  describe('validate', () => {
    it('应该根据规则验证表单', () => {
      const { validate, errors, isValid } = useForm({ name: '', age: 0 })

      const rules = {
        name: (value: string) => (value ? null : 'Name is required'),
        age: (value: number) => (value > 0 ? null : 'Age must be positive')
      }

      const result = validate(rules)

      expect(result).toBe(false)
      expect(errors.value.name).toBe('Name is required')
      expect(errors.value.age).toBe('Age must be positive')
      expect(isValid.value).toBe(false)
    })

    it('当所有字段都有效时应该返回 true', () => {
      const { validate, errors, isValid } = useForm({ name: 'John', age: 25 })

      const rules = {
        name: (value: string) => (value ? null : 'Name is required'),
        age: (value: number) => (value > 0 ? null : 'Age must be positive')
      }

      const result = validate(rules)

      expect(result).toBe(true)
      expect(errors.value).toEqual({})
      expect(isValid.value).toBe(true)
    })

    it('验证前应该先清除之前的错误', () => {
      const { errors, validate } = useForm({ name: '', email: '' })

      errors.value = { email: 'Previous error' }

      const rules = {
        name: (_: string) => 'Name error',
        email: (_: string) => null
      }

      validate(rules)

      expect(errors.value.email).toBeUndefined()
      expect(errors.value.name).toBe('Name error')
    })

    it('应该支持自定义验证函数', () => {
      const { validate } = useForm({ email: '' })

      const rules = {
        email: (value: string) => {
          if (!value) return 'Email is required'
          if (!value.includes('@')) return 'Invalid email format'
          return null
        }
      }

      expect(validate(rules)).toBe(false)
      expect(validate(rules)).toBe(false)

      const { validate: validateWithValue } = useForm({ email: 'test@example.com' })
      expect(validateWithValue(rules)).toBe(true)
    })
  })

  describe('handleSubmit', () => {
    it('应该调用提交函数并传递表单数据', async () => {
      const { handleSubmit, formData } = useForm({ name: 'John', age: 30 })
      const submitFn = vi.fn().mockResolvedValue(undefined)

      await handleSubmit(submitFn)

      expect(submitFn).toHaveBeenCalledWith({ name: 'John', age: 30 })
    })

    it('应该在提交期间设置 isSubmitting 为 true', async () => {
      let resolveFn: () => void
      const { handleSubmit, isSubmitting } = useForm({ name: 'John' })
      const submitFn = vi.fn().mockImplementation(() => {
        return new Promise((resolve) => {
          resolveFn = resolve
        })
      })

      const promise = handleSubmit(submitFn)
      expect(isSubmitting.value).toBe(true)

      resolveFn!()
      await promise
      expect(isSubmitting.value).toBe(false)
    })

    it('重复提交时应该忽略', async () => {
      const { handleSubmit, isSubmitting } = useForm({ name: 'John' })
      const submitFn = vi.fn().mockResolvedValue(undefined)

      const promise1 = handleSubmit(submitFn)
      const promise2 = handleSubmit(submitFn)

      await promise1
      await promise2

      expect(submitFn).toHaveBeenCalledTimes(1)
    })

    it('提交完成后应该重置 isSubmitting', async () => {
      const { handleSubmit, isSubmitting } = useForm({ name: 'John' })
      const submitFn = vi.fn().mockImplementation(async () => {
        await Promise.resolve()
      })

      await handleSubmit(submitFn)

      expect(isSubmitting.value).toBe(false)
    })

    it('提交错误时应该重置 isSubmitting', async () => {
      const { handleSubmit, isSubmitting } = useForm({ name: 'John' })
      const submitFn = vi.fn().mockRejectedValue(new Error('Submit error'))

      await expect(handleSubmit(submitFn)).rejects.toThrow('Submit error')

      expect(isSubmitting.value).toBe(false)
    })
  })

  describe('reset', () => {
    it('应该重置表单数据到初始值', () => {
      const { formData, errors, isSubmitting, reset } = useForm({ name: 'initial', age: 20 })

      formData.name = 'changed'
      formData.age = 30
      errors.value = { name: 'error' }
      isSubmitting.value = true

      reset()

      expect(formData.name).toBe('initial')
      expect(formData.age).toBe(20)
      expect(errors.value).toEqual({})
      expect(isSubmitting.value).toBe(false)
    })

    it('应该支持部分更新初始数据', () => {
      const { formData, reset } = useForm({ name: 'initial', age: 20 })

      reset({ name: 'new initial' })

      expect(formData.name).toBe('new initial')
      expect(formData.age).toBe(20)
    })

    it('应该清除所有错误', () => {
      const { errors, reset } = useForm({ name: '' })

      errors.value = { name: 'error' }
      reset()

      expect(errors.value).toEqual({})
    })

    it('应该重置 isSubmitting', () => {
      const { isSubmitting, reset } = useForm({ name: '' })

      isSubmitting.value = true
      reset()

      expect(isSubmitting.value).toBe(false)
    })

    it('重置后表单应该有效', () => {
      const { isValid, reset } = useForm({ name: '' })

      isValid.value = false
      reset()

      expect(isValid.value).toBe(true)
    })
  })

  describe('边界情况', () => {
    it('空表单的验证', () => {
      const { validate } = useForm({})

      const result = validate({})

      expect(result).toBe(true)
    })

    it('表单数据变更应该反映到 formData', () => {
      const { formData } = useForm({ items: [] as number[] })

      formData.items = [1, 2, 3]

      expect(formData.items).toEqual([1, 2, 3])
    })

    it('多字段表单的部分验证', () => {
      const { validate, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        address: ''
      })

      const rules = {
        name: (v: string) => (v ? null : 'Required'),
        email: (_: string) => null,
        phone: (_: string) => null,
        address: (_: string) => null
      }

      validate(rules)

      expect(Object.keys(errors.value)).toEqual(['name'])
    })
  })
})
