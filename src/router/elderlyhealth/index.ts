import type { RouteRecordRaw } from 'vue-router'

const healthRoutes: Array<RouteRecordRaw> = [
  //医生端路由
  {
    path: '/health-records',
    name: 'HealthRecords',
    component: () => import('@/views/elderlyhealth/doctor/HealthRecords.vue'),
    meta: {
      title: '健康档案管理',
      requiresAuth: true,
      role: 'doctor' // 添加角色
    }
  },
  {
    path: '/electronic-medical-records',
    name: 'ElectronicMedicalRecords',
    component: () => import('@/views/elderlyhealth/doctor/ElectronicMedicalRecords.vue'),
    meta: {
      title: '电子病历',
      requiresAuth: true,
      role: 'doctor'
    }
  },
  {
    path: '/medical-advice',
    name: 'MedicalAdvice',
    component: () => import('@/views/elderlyhealth/doctor/MedicalAdvice.vue'),
    meta: {
      title: '医嘱信息',
      requiresAuth: true,
      role: 'doctor' 
    }
  },
  {
    path: '/emergency-contacts',
    name: 'EmergencyContacts',
    component: () => import('@/views/elderlyhealth/doctor/EmergencyContacts.vue'),
    meta: {
      title: '紧急联系人',
      requiresAuth: true,
      role: 'doctor'
    }
  },

  // 病人端路由
  {
    path: '/patient/health-records',
    name: 'PatientHealthRecords',
    component: () => import('@/views/elderlyhealth/patient/PatientHealthRecords.vue'),
    meta: {
      title: '我的健康档案',
      requiresAuth: true,
      role: 'patient'
    }
  },
  {
    path: '/patient/electronic-medical-records',
    name: 'PatientElectronicMedicalRecords',
    component: () => import('@/views/elderlyhealth/patient/PatientElectronicMedicalRecords.vue'),
    meta: {
      title: '我的电子病历',
      requiresAuth: true,
      role: 'patient'
    }
  },
  {
    path: '/patient/medical-advice',
    name: 'PatientMedicalAdvice',
    component: () => import('@/views/elderlyhealth/patient/PatientMedicalAdvice.vue'),
    meta: {
      title: '我的电子病历',
      requiresAuth: true,
      role: 'patient'
    }
  },
  {
    path: '/patient/emergency-contacts',
    name: 'PatientEmergencyContacts',
    component: () => import('@/views/elderlyhealth/patient/PatientEmergencyContacts.vue'),
    meta: {
      title: '我的紧急联系人',
      requiresAuth: true,
      role: 'patient'
    }
  }

]

export default healthRoutes