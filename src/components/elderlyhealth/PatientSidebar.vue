<template>
  <aside class="patient-sidebar">
    <div class="sidebar-title">我的健康</div>
    <div class="sidebar-menu">
      <router-link to="/patient/health-records" class="menu-item" :class="{ active: activeMenu === 'health-records' }">
        健康档案
      </router-link>
      <router-link to="/patient/electronic-medical-records" class="menu-item" :class="{ active: activeMenu === 'electronic-medical-records' }">
        电子病历
      </router-link>
      <router-link to="/patient/medical-advice" class="menu-item" :class="{ active: activeMenu === 'medical-advice' }">
        医嘱信息
      </router-link>
      <router-link to="/patient/emergency-contacts" class="menu-item" :class="{ active: activeMenu === 'emergency-contacts' }">
        紧急联系人
      </router-link>
    </div>
  </aside>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'PatientSidebar',
  props: {
    activeMenu: {
      type: String,
      default: 'health-records'
    }
  }
})
</script>

<style scoped>
.patient-sidebar {
  width: 230px;
  height: 100%;
  position: fixed;
  top: 73px;
  left: 0;
  z-index: 90;
  background-color: #e8f4fc;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.sidebar-title {
  font-size: 18px;
  font-weight: 600;
  color: #096dd9;
  padding: 20px;
  background-color: #d9edf7;
  border-bottom: 1px solid #c4e1f2;
}

.sidebar-menu {
  padding: 15px 0;
}

.menu-item {
  display: block;
  padding: 12px 20px;
  color: #262626;
  text-decoration: none;
  transition: all 0.3s;
  font-size: 15px;
  position: relative;
}

.menu-item:before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background-color: transparent;
  transition: background-color 0.3s;
}

.menu-item:hover {
  background-color: #d0e8ff;
  color: #096dd9;
}

.menu-item:hover:before {
  background-color: #69c0ff;
}

.menu-item.active {
  background-color: #bae7ff;
  color: #096dd9;
  font-weight: 500;
}

.menu-item.active:before {
  background-color: #1890ff;
}

.menu-item i {
  margin-right: 10px;
  font-size: 16px;
}

@media (max-width: 992px) {
  .patient-sidebar {
    width: 200px;
  }
  
  .sidebar-title {
    padding: 15px;
    font-size: 16px;
  }
  
  .menu-item {
    padding: 10px 15px;
    font-size: 14px;
  }
}

@media (max-width: 768px) {
  .patient-sidebar {
    width: 180px;
  }
  
  .menu-item {
    padding: 8px 12px;
  }
}
</style>