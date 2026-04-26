// HIS 系统路由配置
const HISRoutes = {
  path: '/merchant/his',
  name: 'merchant-his',
  redirect: '/merchant/his',
  meta: { title: 'HIS 系统' },
  children: [
    {
      path: '',
      name: 'his-home',
      component: () => import('@/views/merchant/his/index.vue'),
      meta: { title: 'HIS 系统首页', icon: 'Odometer' },
    },
    {
      path: 'medical-record',
      name: 'his-medical-record',
      redirect: '/merchant/his/medical-record',
      meta: { title: '病历管理' },
      children: [
        {
          path: '',
          name: 'his-medical-record-home',
          component: () => import('@/views/merchant/his/medical-record/index.vue'),
          meta: { title: '病历列表', icon: 'Notebook' },
        },
        {
          path: 'edit/:id?',
          name: 'his-medical-record-edit',
          component: () => import('@/views/merchant/his/medical-record/edit.vue'),
          meta: { title: '病历编辑', icon: 'Edit' },
        },
        {
          path: 'detail/:id',
          name: 'his-medical-record-detail',
          component: () => import('@/views/merchant/his/medical-record/detail.vue'),
          meta: { title: '病历详情', icon: 'Document' },
        },
      ],
    },
    {
      path: 'treatment',
      name: 'his-treatment',
      redirect: '/merchant/his/treatment',
      meta: { title: '诊疗管理' },
      children: [
        {
          path: '',
          name: 'his-treatment-home',
          component: () => import('@/views/merchant/his/treatment/index.vue'),
          meta: { title: '诊疗列表', icon: 'FirstAidKit' },
        },
        {
          path: 'edit/:id?',
          name: 'his-treatment-edit',
          component: () => import('@/views/merchant/his/treatment/edit.vue'),
          meta: { title: '诊疗编辑', icon: 'Edit' },
        },
        {
          path: 'detail/:id',
          name: 'his-treatment-detail',
          component: () => import('@/views/merchant/his/treatment/detail.vue'),
          meta: { title: '诊疗详情', icon: 'Document' },
        },
      ],
    },
    {
      path: 'examination',
      name: 'his-examination',
      redirect: '/merchant/his/examination',
      meta: { title: '检查检验' },
      children: [
        {
          path: '',
          name: 'his-examination-home',
          component: () => import('@/views/merchant/his/examination/index.vue'),
          meta: { title: '检查列表', icon: 'DocumentChecked' },
        },
        {
          path: 'edit/:id?',
          name: 'his-examination-edit',
          component: () => import('@/views/merchant/his/examination/edit.vue'),
          meta: { title: '检查编辑', icon: 'Edit' },
        },
        {
          path: 'detail/:id',
          name: 'his-examination-detail',
          component: () => import('@/views/merchant/his/examination/detail.vue'),
          meta: { title: '检查详情', icon: 'Document' },
        },
      ],
    },
    {
      path: 'operating-room',
      name: 'his-operating-room',
      redirect: '/merchant/his/operating-room',
      meta: { title: '手术室管理' },
      children: [
        {
          path: '',
          name: 'his-operating-room-home',
          component: () => import('@/views/merchant/his/operating-room/index.vue'),
          meta: { title: '手术室列表', icon: 'OfficeBuilding' },
        },
        {
          path: 'schedule/:id?',
          name: 'his-operating-room-schedule',
          component: () => import('@/views/merchant/his/operating-room/schedule.vue'),
          meta: { title: '手术排班', icon: 'Calendar' },
        },
        {
          path: 'detail/:id',
          name: 'his-operating-room-detail',
          component: () => import('@/views/merchant/his/operating-room/detail.vue'),
          meta: { title: '手术室详情', icon: 'Document' },
        },
      ],
    },
    {
      path: 'medicine',
      name: 'his-medicine',
      redirect: '/merchant/his/medicine',
      meta: { title: '药品管理' },
      children: [
        {
          path: '',
          name: 'his-medicine-home',
          component: () => import('@/views/merchant/his/medicine/index.vue'),
          meta: { title: '药品列表', icon: 'Goods' },
        },
        {
          path: 'edit/:id?',
          name: 'his-medicine-edit',
          component: () => import('@/views/merchant/his/medicine/edit.vue'),
          meta: { title: '药品编辑', icon: 'Edit' },
        },
        {
          path: 'stock',
          name: 'his-medicine-stock',
          component: () => import('@/views/merchant/his/medicine/stock.vue'),
          meta: { title: '药品库存', icon: 'Warehouse' },
        },
        {
          path: 'prescription/:id?',
          name: 'his-medicine-prescription',
          component: () => import('@/views/merchant/his/medicine/prescription.vue'),
          meta: { title: '处方管理', icon: 'Document' },
        },
      ],
    },
    {
      path: 'hospitalization',
      name: 'his-hospitalization',
      redirect: '/merchant/his/hospitalization',
      meta: { title: '住院管理' },
      children: [
        {
          path: '',
          name: 'his-hospitalization-home',
          component: () => import('@/views/merchant/his/hospitalization/index.vue'),
          meta: { title: '住院列表', icon: 'Bed' },
        },
        {
          path: 'admit/:id?',
          name: 'his-hospitalization-admit',
          component: () => import('@/views/merchant/his/hospitalization/admit.vue'),
          meta: { title: '住院登记', icon: 'CirclePlus' },
        },
        {
          path: 'detail/:id',
          name: 'his-hospitalization-detail',
          component: () => import('@/views/merchant/his/hospitalization/detail.vue'),
          meta: { title: '住院详情', icon: 'Document' },
        },
      ],
    },
  ],
}

export default HISRoutes
