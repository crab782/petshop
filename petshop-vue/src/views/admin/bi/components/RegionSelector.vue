<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { ElCascader, ElTag, ElSpace } from 'element-plus'
import type { CascaderOption, CascaderValue } from 'element-plus'

interface RegionOption extends CascaderOption {
  value: string
  label: string
  level: 'province' | 'city' | 'district'
  code?: string
  children?: RegionOption[]
}

interface Props {
  modelValue?: CascaderValue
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
  'update:modelValue': [value: CascaderValue]
  change: [value: CascaderValue, selectedOptions: RegionOption[]]
  drillDown: [region: RegionOption]
}>()

const selectedValue = ref<CascaderValue>(props.modelValue)

const regionOptions = ref<RegionOption[]>([
  {
    value: 'china',
    label: '中国',
    level: 'province',
    children: [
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
    ]
  }
])

const getLevelOptions = (level: string): RegionOption[] => {
  if (level === 'province') {
    return regionOptions.value[0]?.children || []
  }
  return []
}

const cascaderProps = computed(() => {
  const props: any = {
    value: 'value',
    label: 'label',
    children: 'children',
    emitPath: true,
    checkStrictly: false
  }
  
  if (props.regionLevel !== 'all') {
    props.emitPath = false
  }
  
  return props
})

const handleChange = (value: CascaderValue) => {
  emit('update:modelValue', value)
  
  const selectedOptions = cascaderRef.value?.getCheckedNodes()[0]?.pathNodes || []
  emit('change', value, selectedOptions as RegionOption[])
  
  const lastNode = selectedOptions[selectedOptions.length - 1] as RegionOption
  if (lastNode?.children && lastNode.children.length > 0) {
    emit('drillDown', lastNode)
  }
}

const clearSelection = () => {
  selectedValue.value = []
  emit('update:modelValue', [])
}

defineExpose({
  clearSelection,
  getSelectedOptions: () => cascaderRef.value?.getCheckedNodes()
})
</script>

<template>
  <div class="region-selector">
    <ElCascader
      ref="cascaderRef"
      v-model="selectedValue"
      :options="regionOptions"
      :props="cascaderProps"
      :placeholder="placeholder"
      :clearable="clearable"
      :show-all-levels="showAllLevels"
      :disabled="disabled"
      :loading="loading"
      :collapse-tags="false"
      :collapse-tags-tooltip="true"
      @change="handleChange"
      class="region-cascader"
    >
      <template #default="{ data }">
        <div class="region-option">
          <span>{{ data.label }}</span>
          <ElTag
            v-if="data.level"
            size="small"
            :type="data.level === 'province' ? 'primary' : data.level === 'city' ? 'success' : 'info'"
            effect="plain"
            class="ml-2"
          >
            {{ data.level === 'province' ? '省' : data.level === 'city' ? '市' : '区' }}
          </ElTag>
        </div>
      </template>
    </ElCascader>
  </div>
</template>

<style scoped>
.region-selector {
  width: 100%;
}

.region-cascader {
  width: 100%;
}

.region-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.ml-2 {
  margin-left: 8px;
}
</style>
