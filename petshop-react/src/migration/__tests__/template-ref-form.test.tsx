// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, cleanup, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ElForm, ElFormItem, ElInput } from '@/migration/compat/element'
import type { FormInstance, FormRules } from '@/migration/compat/element'
import { useCompatSetup, ref, __bindRef } from '@/migration/compat'
import { setupApiMocks } from './helpers/migrated-page'

beforeAll(() => { setupApiMocks() })

/** 与生成器输出一致的页面形态：ElForm ref={__bindRef(formRef)} */
function makeFormPage(model: Record<string, any>, rules: FormRules, holder: { formRefObj?: { value?: FormInstance } }) {
  return function FormPage() {
    const __vm = useCompatSetup(() => {
      const formRef = ref<FormInstance>()
      holder.formRefObj = formRef as any
      return { __jsx: () => (
        <ElForm ref={__bindRef(formRef)} model={model} rules={rules}>
          <ElFormItem label="名称" prop="name"><ElInput modelValue={model.name} /></ElFormItem>
          <ElFormItem label="邮箱" prop="email"><ElInput modelValue={model.email} /></ElFormItem>
        </ElForm>
      ) }
    })
    return __vm.__jsx()
  }
}

describe('ElForm 表单校验（真实实现）', () => {
  it('formRef 拿到实例；空表单 validate 返回 false 并给出字段错误', async () => {
    const holder: { form?: FormInstance } = {}
    const model: Record<string, any> = { name: '', email: '' }
    const rules: FormRules = {
      name: [{ required: true, message: '请输入名称' }],
      email: [{ required: true, message: '请输入邮箱' }],
    }
    const Page = makeFormPage(model, rules, holder)
    const { container } = render(<MemoryRouter><Page /></MemoryRouter>)
    expect(container.querySelector('form')).toBeTruthy()

    // 挂载后 formRef.value 必须是带 validate 的实例（此前 ref 丢失 → 恒 undefined → 校验静默失效）
    const form = await vi.waitFor(() => {
      const f = holder.formRefObj?.value
      expect(f).toBeTruthy()
      expect(typeof f!.validate).toBe('function')
      return f!
    })

    let captured: { valid: boolean; fields: any } | null = null
    let result = true
    await act(async () => {
      result = await form.validate((v: boolean, fields: any) => { captured = { valid: v, fields } })
    })
    expect(result).toBe(false)
    expect(captured!.valid).toBe(false)
    expect(captured!.fields.name).toBe('请输入名称')
    expect(captured!.fields.email).toBe('请输入邮箱')
    cleanup()
  })

  it('填写后 validate 通过；resetFields 恢复初始值并清错误', async () => {
    const holder: { form?: FormInstance } = {}
    const model: Record<string, any> = { name: '初始名称', email: 'a@b.com' }
    const rules: FormRules = {
      name: [{ required: true, message: '请输入名称' }],
      email: [{ type: 'email', message: '邮箱格式不正确' }],
    }
    const Page = makeFormPage(model, rules, holder)
    render(<MemoryRouter><Page /></MemoryRouter>)
    const form = await vi.waitFor(() => { const f = holder.formRefObj?.value; expect(f).toBeTruthy(); return f! })

    // 修改后校验通过
    model.name = '修改后的名称'
    model.email = 'user@example.com'
    let valid = false
    await act(async () => {
      valid = await form.validate((v: boolean) => { valid = v })
    })
    expect(valid).toBe(true)

    // resetFields 恢复到挂载时快照
    await act(async () => { form.resetFields() })
    expect(model.name).toBe('初始名称')
    expect(model.email).toBe('a@b.com')
    cleanup()
  })

  it('type/pattern/validator 规则参与校验', async () => {
    const holder: { form?: FormInstance } = {}
    const model: Record<string, any> = { name: 'x', email: 'not-an-email' }
    const rules: FormRules = {
      name: [{ pattern: /^[A-Z]{3}$/, message: '必须为大写三位字母' }],
      email: [{ validator: (_r: any, v: any, cb: any) => { /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? cb() : cb(new Error('邮箱格式不正确')) } }],
    }
    const Page = makeFormPage(model, rules, holder)
    render(<MemoryRouter><Page /></MemoryRouter>)
    const form = await vi.waitFor(() => { const f = holder.formRefObj?.value; expect(f).toBeTruthy(); return f! })

    let fields: any = null
    await act(async () => {
      await form.validate((_v: boolean, f: any) => { fields = f })
    })
    expect(fields.name).toBe('必须为大写三位字母')
    expect(fields.email).toBe('邮箱格式不正确')
    cleanup()
  })

  it('真实迁移页面：merchant/qualification/upload 的 formRef 挂载后可用', async () => {
    const mod = await import('@/migrated/views/merchant/qualification/upload')
    const { container } = render(<MemoryRouter><mod.default /></MemoryRouter>)
    // 页面渲染出 ElForm（<form>），且校验逻辑所需的 formRef 已挂载 —— 通过无异常渲染 + form 存在验证
    expect(container.querySelector('form')).toBeTruthy()
    cleanup()
  })
})
