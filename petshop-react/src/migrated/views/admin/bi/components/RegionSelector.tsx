// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/components/RegionSelector.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, watch, computed } from '@/migration/compat'
import { ChevronDown, Check, MapPin } from '@/migration/compat/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { withDefaults, defineProps, defineEmits, defineExpose } from '@/migration/compat'
const RegionSelectorPage: any = undefined
const disabled: any = undefined
const placeholder: any = undefined
const clearable: any = undefined



export const RegionSelector = RegionSelectorPage
export default React.forwardRef(function RegionSelectorPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
interface RegionOption {
  value: string
  label: string
  level: 'province' | 'city' | 'district'
  code?: string
  children?: RegionOption[]
}

interface Props {
  modelValue?: string[]
  regionLevel?: 'province' | 'city' | 'district' | 'all'
  placeholder?: string
  clearable?: boolean
  showAllLevels?: boolean
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  regionLevel: 'all',
  placeholder: '请选择区域',
  clearable: true,
  showAllLevels: true,
  disabled: false,
  loading: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  change: [value: string[], selectedOptions: RegionOption[]]
  drillDown: [region: RegionOption]
}>()

const isOpen = ref(false)
const selectedPath = ref<RegionOption[]>([])
const currentLevel = ref(0)
const currentOptions = ref<RegionOption[]>([])

const regionOptions = ref<RegionOption[]>([
  {
    value: '110000',
    label: '北京市',
    level: 'province',
    code: '110000',
    children: [
      {
        value: '110100',
        label: '北京城区',
        level: 'city',
        code: '110100',
        children: [
          { value: '110101', label: '东城区', level: 'district', code: '110101' },
          { value: '110102', label: '西城区', level: 'district', code: '110102' },
          { value: '110105', label: '朝阳区', level: 'district', code: '110105' },
          { value: '110106', label: '丰台区', level: 'district', code: '110106' },
          { value: '110107', label: '石景山区', level: 'district', code: '110107' },
          { value: '110108', label: '海淀区', level: 'district', code: '110108' }
        ]
      }
    ]
  },
  {
    value: '310000',
    label: '上海市',
    level: 'province',
    code: '310000',
    children: [
      {
        value: '310100',
        label: '上海城区',
        level: 'city',
        code: '310100',
        children: [
          { value: '310101', label: '黄浦区', level: 'district', code: '310101' },
          { value: '310104', label: '徐汇区', level: 'district', code: '310104' },
          { value: '310105', label: '长宁区', level: 'district', code: '310105' },
          { value: '310106', label: '静安区', level: 'district', code: '310106' },
          { value: '310107', label: '普陀区', level: 'district', code: '310107' },
          { value: '310109', label: '虹口区', level: 'district', code: '310109' }
        ]
      }
    ]
  },
  {
    value: '440000',
    label: '广东省',
    level: 'province',
    code: '440000',
    children: [
      {
        value: '440100',
        label: '广州市',
        level: 'city',
        code: '440100',
        children: [
          { value: '440103', label: '荔湾区', level: 'district', code: '440103' },
          { value: '440104', label: '越秀区', level: 'district', code: '440104' },
          { value: '440105', label: '海珠区', level: 'district', code: '440105' },
          { value: '440106', label: '天河区', level: 'district', code: '440106' },
          { value: '440111', label: '白云区', level: 'district', code: '440111' },
          { value: '440112', label: '黄埔区', level: 'district', code: '440112' }
        ]
      },
      {
        value: '440300',
        label: '深圳市',
        level: 'city',
        code: '440300',
        children: [
          { value: '440303', label: '罗湖区', level: 'district', code: '440303' },
          { value: '440304', label: '福田区', level: 'district', code: '440304' },
          { value: '440305', label: '南山区', level: 'district', code: '440305' },
          { value: '440306', label: '宝安区', level: 'district', code: '440306' },
          { value: '440307', label: '龙岗区', level: 'district', code: '440307' },
          { value: '440308', label: '盐田区', level: 'district', code: '440308' }
        ]
      }
    ]
  },
  {
    value: '330000',
    label: '浙江省',
    level: 'province',
    code: '330000',
    children: [
      {
        value: '330100',
        label: '杭州市',
        level: 'city',
        code: '330100',
        children: [
          { value: '330102', label: '上城区', level: 'district', code: '330102' },
          { value: '330105', label: '拱墅区', level: 'district', code: '330105' },
          { value: '330106', label: '西湖区', level: 'district', code: '330106' },
          { value: '330108', label: '滨江区', level: 'district', code: '330108' },
          { value: '330109', label: '萧山区', level: 'district', code: '330109' },
          { value: '330110', label: '余杭区', level: 'district', code: '330110' }
        ]
      }
    ]
  },
  {
    value: '320000',
    label: '江苏省',
    level: 'province',
    code: '320000',
    children: [
      {
        value: '320100',
        label: '南京市',
        level: 'city',
        code: '320100',
        children: [
          { value: '320102', label: '玄武区', level: 'district', code: '320102' },
          { value: '320104', label: '秦淮区', level: 'district', code: '320104' },
          { value: '320105', label: '建邺区', level: 'district', code: '320105' },
          { value: '320106', label: '鼓楼区', level: 'district', code: '320106' },
          { value: '320111', label: '浦口区', level: 'district', code: '320111' },
          { value: '320112', label: '六合区', level: 'district', code: '320112' }
        ]
      },
      {
        value: '320500',
        label: '苏州市',
        level: 'city',
        code: '320500',
        children: [
          { value: '320505', label: '虎丘区', level: 'district', code: '320505' },
          { value: '320506', label: '吴中区', level: 'district', code: '320506' },
          { value: '320507', label: '相城区', level: 'district', code: '320507' },
          { value: '320508', label: '姑苏区', level: 'district', code: '320508' },
          { value: '320509', label: '吴江区', level: 'district', code: '320509' }
        ]
      }
    ]
  }
])

const displayText = computed(() => {
  if (selectedPath.value.length === 0) return ''
  if (props.showAllLevels) {
    return selectedPath.value.map(item => item.label).join(' / ')
  }
  return selectedPath.value[selectedPath.value.length - 1]?.label || ''
})

const toggleDropdown = () => {
  if (props.disabled) return
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    currentLevel.value = 0
    currentOptions.value = regionOptions.value
  }
}

const selectOption = (option: RegionOption) => {
  selectedPath.value = [...selectedPath.value.slice(0, currentLevel.value), option]
  
  if (option.children && option.children.length > 0) {
    currentLevel.value++
    currentOptions.value = option.children
    emit('drillDown', option)
  } else {
    const values = selectedPath.value.map(item => item.value)
    emit('update:modelValue', values)
    emit('change', values, selectedPath.value)
    isOpen.value = false
  }
}

const goBack = () => {
  if (currentLevel.value > 0) {
    currentLevel.value--
    if (currentLevel.value === 0) {
      currentOptions.value = regionOptions.value
    } else {
      currentOptions.value = selectedPath.value[currentLevel.value - 1]?.children || []
    }
  }
}

const clearSelection = () => {
  selectedPath.value = []
  currentLevel.value = 0
  currentOptions.value = regionOptions.value
  emit('update:modelValue', [])
  isOpen.value = false
}

const getLevelBadgeVariant = (level: string) => {
  switch (level) {
    case 'province': return 'default'
    case 'city': return 'success'
    case 'district': return 'secondary'
    default: return 'secondary'
  }
}

const getLevelLabel = (level: string) => {
  switch (level) {
    case 'province': return '省'
    case 'city': return '市'
    case 'district': return '区'
    default: return ''
  }
}

watch(() => props.modelValue, (newVal) => {
  if (newVal && newVal.length > 0) {
    let options = regionOptions.value
    const path: RegionOption[] = []
    for (const value of newVal) {
      const found = options.find(opt => opt.value === value)
      if (found) {
        path.push(found)
        options = found.children || []
      }
    }
    selectedPath.value = path
  } else {
    selectedPath.value = []
  }
}, { immediate: true })

defineExpose({ get clearSelection() { return clearSelection }, getSelectedOptions: () => selectedPath.value })

    return { __jsx: () => (
<div className={"vs-d8ux38 relative w-full"} clickOutside={() => isOpen.value = false}><button className={"flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} type={"button"} disabled={disabled} onClick={toggleDropdown}><span className={cn("", displayText.value ? 'text-foreground' : 'text-muted-foreground')}>{displayText.value ? (<span className={"flex items-center gap-2"}><MapPin className={"w-4 h-4 text-muted-foreground"} />
 
{displayText.value}</span>) : (<span >{placeholder}</span>)}
null</span>
<div className={"flex items-center gap-2"}>{clearable && displayText.value ? (<button className={"text-muted-foreground hover:text-foreground"} type={"button"} onClick={(e) => { e.stopPropagation(); return (clearSelection)(e) }}> × </button>) : null}
<ChevronDown className={"h-4 w-4 opacity-50"} /></div></button>
{isOpen.value ? (<div className={"absolute z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md"}>{currentLevel.value > 0 ? (<div className={"border-b p-2"}><button className={"flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"} type={"button"} onClick={goBack}> ← 返回上一级 </button></div>) : null}
<div className={"max-h-60 overflow-auto p-1"}>{(currentOptions.value)?.map((option) => (<button className={"flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground"} key={option.value} type={"button"} onClick={(e) => { selectOption(option) }}><span >{option.label}</span>
<Badge className={"ml-2"} variant={getLevelBadgeVariant(option.level)}>{getLevelLabel(option.level)}</Badge></button>))}</div></div>) : null}</div>
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})
