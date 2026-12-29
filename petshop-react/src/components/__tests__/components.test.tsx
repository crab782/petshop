// @vitest-environment jsdom
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { Input } from '../ui/Input'
import { RadioGroup, RadioGroupItem } from '../ui/RadioGroup'
import { Progress } from '../ui/Progress'
import { DatePicker } from '../ui/DatePicker'
import { Button as BusinessButton } from '../Button'
import { AdminCard } from '../StatCard'
import { Icon } from '../Icon'
import { MobileLoading } from '../mobile/MobileLoading'
import { MobileTabBar } from '../mobile/MobileTabBar'
import { StatCard as ChartStatCard } from '../charts/StatCard'

describe('Vue 公共组件 → React 函数组件转换校验', () => {
  it('Button：转换 Props、loading 与 click emit', () => {
    const onClick = vi.fn()
    render(
      <Button variant="outline" size="sm" loading onClick={onClick}>
        提交
      </Button>
    )
    const button = screen.getByRole('button', { name: /提交/ }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    expect(button.className).toContain('bg-background')
    expect(button.className).toContain('h-9')
    expect(button.querySelector('svg.animate-spin')).not.toBeNull()
  })

  it('BusinessButton：映射 type/size/round/fullWidth 并阻止 loading 时点击', () => {
    const onClick = vi.fn()
    render(
      <BusinessButton type="secondary" size="large" round fullWidth loading onClick={onClick}>
        保存
      </BusinessButton>
    )
    const button = screen.getByRole('button')
    expect(button.className).toContain('bg-orange-500')
    expect(button.className).toContain('rounded-full')
    expect(button.className).toContain('w-full')
    expect(button.className).toContain('h-11')
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('Badge：保留 Vue success/warning 语义色变体', () => {
    const { rerender } = render(<Badge variant="success">成功</Badge>)
    expect(screen.getByText('成功').className).toContain('bg-green-500')
    rerender(<Badge variant="warning">警告</Badge>)
    expect(screen.getByText('警告').className).toContain('bg-yellow-500')
  })

  it('Input：v-model → value + onChange', () => {
    const onChange = vi.fn()
    render(<Input value="hello" onChange={onChange} />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    expect(input.value).toBe('hello')
    fireEvent.change(input, { target: { value: 'world' } })
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('RadioGroup：provide/inject → Context，双向绑定 → value + onValueChange', () => {
    const onChange = vi.fn()
    render(
      <RadioGroup value="a" onValueChange={onChange}>
        <RadioGroupItem value="a">选项 A</RadioGroupItem>
        <RadioGroupItem value="b">选项 B</RadioGroupItem>
      </RadioGroup>
    )
    const radios = screen.getAllByRole('radio') as HTMLInputElement[]
    expect(radios[0].checked).toBe(true)
    expect(radios[1].checked).toBe(false)
    fireEvent.click(radios[1])
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('Progress：对齐 Vue size/variant/showValue 与百分比计算', () => {
    render(<Progress value={25} max={100} size="lg" variant="success" showValue />)
    const bar = screen.getByRole('progressbar')
    expect(bar.getAttribute('aria-valuenow')).toBe('25')
    expect(bar.className).toContain('h-4')
    expect(bar.firstElementChild?.className).toContain('bg-green-500')
    expect(bar.firstElementChild?.getAttribute('style')).toContain('translateX(-75%)')
    expect(screen.getByText('25%')).toBeTruthy()
  })

  it('DatePicker：v-model → value + onChange，支持清空', () => {
    const onChange = vi.fn()
    render(<DatePicker value={new Date(2024, 5, 20)} onChange={onChange} />)
    expect(screen.getByText('2024-06-20')).toBeTruthy()
    fireEvent.click(screen.getByRole('button'))
    fireEvent.click(screen.getByText('Clear'))
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('AdminCard：button-click emit → onButtonClick', () => {
    const onButtonClick = vi.fn()
    render(<AdminCard title="订单总数" value="128" buttonText="查看详情" onButtonClick={onButtonClick} />)
    fireEvent.click(screen.getByText('查看详情'))
    expect(onButtonClick).toHaveBeenCalledTimes(1)
  })

  it('Icon：未知名称回退 AlertTriangle', () => {
    const { container } = render(<Icon name="unknown-icon" />)
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('MobileLoading：三态与具名插槽 ReactNode 化', () => {
    const { rerender } = render(<MobileLoading loading text="请稍候" />)
    expect(screen.getByText('请稍候')).toBeTruthy()
    rerender(<MobileLoading loading={false} empty emptyText="空列表" />)
    expect(screen.getByText('空列表')).toBeTruthy()
    rerender(<MobileLoading loading={false}><span>内容</span></MobileLoading>)
    expect(screen.getByText('内容')).toBeTruthy()
  })

  it('MobileTabBar：router.push 与 change 回调保留', () => {
    const onChange = vi.fn()
    render(
      <MemoryRouter initialEntries={['/user/home']}>
        <MobileTabBar
          items={[
            { key: 'home', label: '首页', icon: '🏠', path: '/user/home' },
            { key: 'orders', label: '订单', icon: '📦', path: '/user/orders', badge: 3 },
          ]}
          onChange={onChange}
        />
      </MemoryRouter>
    )
    expect(screen.getByText('3')).toBeTruthy()
    fireEvent.click(screen.getByText('订单'))
    expect(onChange).toHaveBeenCalledWith(1, expect.objectContaining({ key: 'orders' }))
  })

  it('ChartStatCard：formatter、趋势与 click emit', () => {
    const onClick = vi.fn()
    render(
      <ChartStatCard
        title="营收"
        value={12345}
        trendDirection="up"
        trendPercentage={12.5}
        clickable
        onClick={onClick}
      />
    )
    expect(screen.getByText('1.2万')).toBeTruthy()
    expect(screen.getByText('+12.5%')).toBeTruthy()
    fireEvent.click(screen.getByText('营收'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
