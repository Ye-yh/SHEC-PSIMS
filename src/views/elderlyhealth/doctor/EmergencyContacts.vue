<!-- filepath: e:\vuework\SHEC-PSIMS\SHEC-PSIMS\src\views\elderlyhealth\EmergencyContacts.vue -->
<template>
  <div class="emergency-contacts">
    <TheHeader />
    
    <div class="main-container">
      <HealthSidebar :active-menu="'emergency-contacts'" />
      
      <div class="content-area">
        <div class="page-title">紧急联系人</div>
        
        <div class="container">
          <div class="left-section">
            <PatientManagement 
              :patients="patients"
              :doctorId="currentDoctorId"
              @add-patient="addPatient"
              @search-patient="searchPatient"
              @delete-patient="deletePatient"
              @view-record="viewEmergencyContacts"
              @delete-record="handleDeleteRecord"
              @update-patients="updatePatients"
            />
          </div>
          
          <div class="right-section">
            <!-- 显示联系人列表 -->
            <div v-if="currentView === 'list'">
              <div class="contact-list-header">
                <h3>紧急联系人 (患者ID: {{ currentPatientId }})</h3>
              </div>
              
              <div v-if="currentContacts.length > 0" class="contact-list">
                <div v-for="contact in currentContacts" :key="contact.contactId" class="contact-item">
                  <div class="contact-info">
                    <p><strong>{{ contact.contactName }}</strong> ({{ contact.relation }})</p>
                    <p>电话: {{ contact.contactPhone }}</p>
                  </div>
                </div>
              </div>
              
              <div v-else class="empty-state">
                <p>该患者暂无紧急联系人</p>
              </div>
            </div>
            
            <!-- 初始状态 -->
            <div v-if="currentView === 'empty'" class="empty-state">
              <p>请选择患者查看紧急联系人信息</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import TheHeader from '@/components/layout/TheHeader.vue'
import HealthSidebar from '@/components/elderlyhealth/HealthSidebar.vue'
import PatientManagement from '@/components/elderlyhealth/PatientManagement.vue'
import type { EmergencyContact } from '@/types/emergency-contact.ts'
import type { Patient } from '@/types/patient-management.ts'
import axios from 'axios'

export default defineComponent({
  name: 'EmergencyContacts',
  components: {
    TheHeader,
    HealthSidebar,
    PatientManagement
  },
  setup() {
    // 空处理函数
    const handleDeleteRecord = () => {
      alert('医生无权删除紧急联系人记录');
    };

    // 患者列表
    const patients = ref<Patient[]>([]);
    // 当前医生ID
    const currentDoctorId = ref(3);
    // 当前选中的患者ID
    const currentPatientId = ref<number | null>(null);
    
    // 当前紧急联系人信息
    const currentContacts = ref<EmergencyContact[]>([])

    // 视图状态
    const currentView = ref<'empty' | 'list'>('empty');

    // 更新患者列表
    const updatePatients = (newPatients: Patient[]) => {
      patients.value = newPatients;
    };
    
    // 加载患者列表
    const fetchPatients = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/patient-management/patients?doctorId=${currentDoctorId.value}`
        );
        patients.value = response.data.data || [];
      } catch (error) {
        console.error('加载患者列表失败:', error);
      }
    };
    
    // 在组件创建时加载患者
    onMounted(fetchPatients);
    
    // 添加患者
    const addPatient = async (patient: { patientId: number; name: string }) => {
      try {
        const response = await axios.post('http://localhost:8080/patient-management', {
          patientId: patient.patientId,
          name: patient.name,
          doctorId: currentDoctorId.value
        });

        // 更新本地患者列表
        const existingIndex = patients.value.findIndex(p => p.patientId === patient.patientId);
        if (existingIndex === -1) {
          patients.value.push({
            patientId: patient.patientId,
            name: patient.name
          });
        } else {
          patients.value[existingIndex].name = patient.name;
        }
        
        alert(`成功添加/更新患者: ${patient.name} (ID: ${patient.patientId})`);
      } catch (error) {
        console.error('添加患者失败:', error);
        alert('添加失败，请稍后再试');
      }
    };
    
    // 搜索患者
    const searchPatient = (patients: { value: any }) => {
      patients.value = patients;
    };
    
    // 删除患者
    const deletePatient = async (patientId: number) => {
      if (!confirm(`确定要删除ID为${patientId}的患者吗？`)) {
        return;
      }
      try {
        // 删除患者
        await axios.delete(`http://localhost:8080/patient-management?doctorId=${currentDoctorId.value}&patientId=${patientId}`);
        
        // 更新本地患者列表
        patients.value = patients.value.filter(p => p.patientId !== patientId);
        
        // 如果正在查看被删除患者的紧急联系人信息，则清空
        if (currentPatientId.value === patientId) {
          currentContacts.value = [];
          currentView.value = 'empty';
        }
      } catch (error) {
        console.error('删除患者失败:', error);
      }
    }
    
    // 查看患者紧急联系人信息
    const viewEmergencyContacts = async (patientId: number) => {
      currentPatientId.value = patientId;
      
      try {
        const response = await axios.get(`http://localhost:8080/emergency-contacts/${patientId}`);
        console.log('API响应:', response.data);
        
        if (response.data.code === 200 && response.data.data) {
          // 关键修复：确保currentContacts是数组
          currentContacts.value = Array.isArray(response.data.data) 
            ? response.data.data 
            : [response.data.data];
            
          currentView.value = 'list';
        } else {
          console.log('API返回无紧急联系人或发生错误');
          currentContacts.value = [];
          currentView.value = 'list';
        }
      } catch (error) {
        console.error('获取紧急联系人失败:', error);
        alert('获取信息失败，请稍后再试');
        currentContacts.value = [];
        currentView.value = 'empty';
      }
    };
    
    return {
      patients,
      currentDoctorId,
      currentView,
      currentContacts,
      currentPatientId,
      handleDeleteRecord,
      updatePatients,
      addPatient,
      searchPatient,
      deletePatient,
      viewEmergencyContacts
    }
  }
})
</script>

<style scoped>
.emergency-contacts {
  width: 100%;
  min-height: 100vh;
  background-color: #f9f9f9;
}

.main-container {
  display: flex;
  padding-top: 73px; /* 顶部导航高度 */
}

.content-area {
  flex-grow: 1;
  margin-left: 230px; /* 侧边栏宽度 */
  padding: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 500;
  color: #333;
  margin-bottom: 20px;
}

.container {
  display: flex;
  gap: 20px;
}

.left-section {
  width: 600px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.right-section {
  flex-grow: 1;
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

/* 联系人列表样式 */
.contact-list-header {
  margin-bottom: 20px;
}

.contact-list-header h3 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.contact-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.contact-item {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 15px;
  border: 1px solid #eee;
}

.contact-info p {
  margin: 5px 0;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

@media (max-width: 1200px) {
  .container {
    flex-direction: column;
  }
  
  .left-section {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .content-area {
    margin-left: 0;
    padding: 10px;
  }
}

/*通过 CSS 隐藏"删档"按钮*/
:deep(.delete-record-btn) {
  display: none !important;
}
</style>