// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/meeting/booking.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElDatePicker, ElDescriptions, ElDescriptionsItem, ElEmpty, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElSelect, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getMeetingRoomList,
  getAvailableTimeSlots,
  createMeeting,
  type MeetingRoom,
  type TimeSlot
} from '@/api/admin/oa/meeting'
import { Search, RefreshCw, Calendar, Clock, User, Check } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import './booking.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Booking = BookingPage
export default function BookingPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const meetingRoomList = ref<MeetingRoom[]>([])
const selectedRoomId = ref<number | null>(null)
const selectedDate = ref('')
const availableTimeSlots = ref<TimeSlot[]>([])
const selectedTimeSlot = ref<TimeSlot | null>(null)

const formData = ref({
  theme: '',
  type: 'internal',
  content: '',
  startTime: '',
  endTime: '',
  participantIds: [] as number[],
  participantNames: [] as string[]
})

const formRef = ref()

const typeOptions = [
  { value: 'internal', label: '内部会议' },
  { value: 'external', label: '外部会议' },
  { value: 'training', label: '培训会议' },
  { value: 'interview', label: '面试' },
  { value: 'video', label: '视频会议' },
  { value: 'other', label: '其他' }
]

const searchQuery = ref('')
const filterCapacity = ref('')
const filterFacilities = ref<string[]>([])

const facilityOptions = [
  '投影仪',
  '白板',
  '视频会议设备',
  '音响系统',
  '无线麦克风',
  '空调'
]

const rules = {
  theme: [{ required: true, message: '请输入会议主题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择会议类型', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const filteredRooms = computed(() => {
  let result = meetingRoomList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(room =>
      room.name.toLowerCase().includes(query) ||
      room.location.toLowerCase().includes(query)
    )
  }
  
  if (filterCapacity.value) {
    const capacity = parseInt(filterCapacity.value)
    result = result.filter(room => room.capacity >= capacity)
  }
  
  if (filterFacilities.value.length > 0) {
    result = result.filter(room =>
      filterFacilities.value.every(f => room.facilities?.includes(f))
    )
  }
  
  return result
})

const selectedRoomInfo = computed(() => {
  return meetingRoomList.value.find(room => room.id === selectedRoomId.value)
})

const loadMeetingRooms = async () => {
  loading.value = true
  try {
    const response = await getMeetingRoomList({
      page: 1,
      pageSize: 100,
      status: 'available'
    })
    meetingRoomList.value = response.data || []
  } catch (error) {
    ElMessage.error('加载会议室列表失败')
    console.error('Error loading meeting rooms:', error)
  } finally {
    loading.value = false
  }
}

const loadAvailableTimeSlots = async () => {
  if (!selectedRoomId.value || !selectedDate.value) return
  
  try {
    const response = await getAvailableTimeSlots(selectedRoomId.value, selectedDate.value)
    availableTimeSlots.value = response || []
  } catch (error) {
    ElMessage.error('加载可用时间段失败')
    console.error('Error loading time slots:', error)
  }
}

const handleSearch = () => {
  // 筛选已在 filteredRooms 中处理
}

const handleReset = () => {
  searchQuery.value = ''
  filterCapacity.value = ''
  filterFacilities.value = []
}

const handleRoomSelect = (roomId: number) => {
  selectedRoomId.value = roomId
  if (selectedDate.value) {
    loadAvailableTimeSlots()
  }
}

const handleDateChange = () => {
  if (selectedRoomId.value) {
    loadAvailableTimeSlots()
  }
}

const handleTimeSlotSelect = (slot: TimeSlot) => {
  selectedTimeSlot.value = slot
  formData.value.startTime = slot.startTime
  formData.value.endTime = slot.endTime
}

const handleAddParticipant = () => {
  formData.value.participantIds.push(0)
  formData.value.participantNames.push('')
}

const handleRemoveParticipant = (index: number) => {
  formData.value.participantIds.splice(index, 1)
  formData.value.participantNames.splice(index, 1)
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    if (!selectedRoomId.value) {
      ElMessage.warning('请选择会议室')
      return
    }
    
    if (!formData.value.startTime || !formData.value.endTime) {
      ElMessage.warning('请选择会议时间')
      return
    }
    
    submitting.value = true
    try {
      await createMeeting({
        roomId: selectedRoomId.value,
        theme: formData.value.theme,
        type: formData.value.type,
        content: formData.value.content,
        startTime: formData.value.startTime,
        endTime: formData.value.endTime,
        participantIds: formData.value.participantIds.filter(id => id > 0)
      })
      ElMessage.success('会议创建成功')
      router.push('/admin/oa/meeting')
    } catch (error) {
      ElMessage.error('创建会议失败')
      console.error('Error creating meeting:', error)
    } finally {
      submitting.value = false
    }
  })
}

const handleCancel = () => {
  router.push('/admin/oa/meeting')
}

const formatTime = (timeString: string) => {
  if (!timeString) return ''
  const date = new Date(timeString)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const isTimeSlotSelected = (slot: TimeSlot) => {
  return selectedTimeSlot.value?.startTime === slot.startTime &&
         selectedTimeSlot.value?.endTime === slot.endTime
}

onMounted(() => {
  const today = new Date().toISOString().split('T')[0]
  selectedDate.value = today
  loadMeetingRooms()
})

    return { __jsx: () => (
<div className={"vs-q2153s meeting-booking"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa' }}>OA 管理</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa/meeting' }}>会议管理</ElBreadcrumbItem>
<ElBreadcrumbItem >预订会议室</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"form-card"} shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><h2 >预订会议室</h2>
<ElButton onClick={handleCancel}> 返回列表 </ElButton></div></>)}><ElForm className={"booking-form"} ref={__bindRef(formRef)} model={formData.value} rules={rules} label-width={"120px"}><ElFormItem label={"会议主题"} prop={"theme"}><ElInput modelValue={formData.value?.theme} onUpdate={(v) => { formData.value.theme = v }} placeholder={"请输入会议主题"} clearable={true} style={["width: 400px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"会议类型"} prop={"type"}><ElSelect modelValue={formData.value?.type} onUpdate={(v) => { formData.value.type = v }} placeholder={"请选择会议类型"} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(typeOptions)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"会议内容"} prop={"content"}><ElInput modelValue={formData.value?.content} onUpdate={(v) => { formData.value.content = v }} type={"textarea"} rows={4} placeholder={"请输入会议内容（可选）"} style={["width: 600px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"选择会议室"} required={true}><div className={"room-selector"}>{(filteredRooms.value)?.map((room) => (<ElCard key={room.id} shadow={"hover"} onClick={(e) => { handleRoomSelect(room.id) }} className={cn("", ['room-card', { selected: selectedRoomId.value === room.id }])}><div className={"room-info"}><div className={"room-header"}><h4 >{room.name}</h4>
{selectedRoomId.value === room.id ? (<ElTag type={"success"} size={"small"}> 已选择 </ElTag>) : null}</div>
<div className={"room-detail"}><span ><ElIcon ><Calendar  /></ElIcon>
 
{room.code}</span>
<span ><ElIcon ><Clock  /></ElIcon>
 
{room.location}</span></div>
<div className={"room-detail"}><span ><ElIcon ><User  /></ElIcon>
 容纳：
{room.capacity}
人</span></div>
{room.facilities && room.facilities.length > 0 ? (<div className={"room-facilities"}>{(room.facilities.slice(0, 3))?.map((facility, index) => (<ElTag className={"facility-tag"} key={index} size={"small"}>{facility}</ElTag>))}
{room.facilities.length > 3 ? (<ElTag className={"facility-tag"} size={"small"}> +
{room.facilities.length - 3}</ElTag>) : null}</div>) : null}</div></ElCard>))}</div></ElFormItem>
<ElFormItem label={"会议日期"} required={true}><ElDatePicker modelValue={selectedDate.value} onUpdate={(v) => { selectedDate.value = v }} type={"date"} placeholder={"选择日期"} disabledDate={(date: Date) => date.getTime() < Date.now() - 86400000} onChange={handleDateChange} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
{selectedRoomId.value && selectedDate.value ? (<ElFormItem label={"会议时间"} required={true}><div className={"time-slots"} loading={loading.value}>{availableTimeSlots.value?.length === 0 ? (<ElEmpty description={"暂无可用时间段"} />) : null}
{(availableTimeSlots.value)?.map((slot, index) => (<div key={index} onClick={(e) => { handleTimeSlotSelect(slot) }} className={cn("", ['time-slot', { selected: isTimeSlotSelected(slot) }])}><div className={"time-text"}>{formatTime(slot.startTime)}
 - 
{formatTime(slot.endTime)}</div>
{isTimeSlotSelected(slot) ? (<ElIcon className={"check-icon"}><Check  /></ElIcon>) : null}</div>))}</div></ElFormItem>) : null}
<ElFormItem label={"参会人员"}><div className={"participants-list"}>{(formData.value?.participantNames)?.map((name, index) => (<div className={"participant-item"} key={index}><ElInput modelValue={formData.value?.participantNames[index]} onUpdate={(v) => { formData.value.participantNames[index] = v }} placeholder={"请输入参会人员姓名"} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElButton type={"danger"} size={"small"} onClick={(e) => { handleRemoveParticipant(index) }}> 移除 </ElButton></div>))}
<ElButton type={"primary"} plain={true} onClick={handleAddParticipant}> 添加参会人员 </ElButton></div></ElFormItem>
<ElFormItem ><div className={"form-actions"}><ElButton type={"primary"} onClick={handleSubmit} loading={submitting.value}> 提交预订 </ElButton>
<ElButton onClick={handleCancel}> 取消 </ElButton></div></ElFormItem></ElForm></ElCard>
{selectedRoomInfo.value ? (<ElCard className={"info-card"} shadow={"hover"} vSlotHeader={() => (<><h3 >会议室详情</h3></>)}><ElDescriptions column={1} border={true}><ElDescriptionsItem label={"会议室名称"}>{selectedRoomInfo.value?.name}</ElDescriptionsItem>
<ElDescriptionsItem label={"会议室编号"}>{selectedRoomInfo.value?.code}</ElDescriptionsItem>
<ElDescriptionsItem label={"位置"}>{selectedRoomInfo.value?.location}</ElDescriptionsItem>
<ElDescriptionsItem label={"容纳人数"}>{selectedRoomInfo.value?.capacity}
人</ElDescriptionsItem>
<ElDescriptionsItem label={"设施"}><div className={"facilities-detail"}>{(selectedRoomInfo.value?.facilities)?.map((facility, index) => (<ElTag key={index} size={"small"}>{facility}</ElTag>))}</div></ElDescriptionsItem>
<ElDescriptionsItem label={"描述"}>{selectedRoomInfo.value?.description || '暂无描述'}</ElDescriptionsItem></ElDescriptions></ElCard>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}
