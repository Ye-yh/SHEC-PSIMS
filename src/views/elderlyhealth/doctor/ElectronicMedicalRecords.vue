<template>
  <div class="electronic-medical-records">
    <TheHeader />
    
    <div class="main-container">
      <HealthSidebar :active-menu="'electronic-medical-records'" />
      
      <div class="content-area">
        <div class="page-title">电子病历</div>
        
        <div class="records-container">
          <div class="left-panel">
            <PatientManagement 
              :patients="patients"
              :doctorId="currentDoctorId"
              @add-patient="addPatient"
              @search-patient="searchPatient"
              @delete-patient="deletePatient"
              @view-record="viewMedicalRecords"
              @delete-record="deleteMedicalRecords"
              @update-patients="updatePatients"
            />
          </div>
          
          <div class="right-panel">
            <div v-if="currentView === 'form'">
              <MedicalRecordForm
                :record="currentRecord"
                :mode="formMode"
                @save="saveMedicalRecord"
                @update="updateMedicalRecord"
                @cancel="cancelEdit"
              />
            </div>
            <div v-else-if="currentView === 'detail' && currentRecord">
              <MedicalRecordDetail
                :record="currentRecord"
                @edit="editRecord"
                @delete="deleteRecord"
                @cancel="handleCancelDetail"
                @back-to-list="showRecordList"
              />
            </div>
            <div v-else-if="currentView === 'list' && medicalRecordsList.length > 0">
              <MedicalRecordList
                :records="medicalRecordsList"
                @view-detail="viewRecordDetail"
                @create-new="createNewRecordForCurrentPatient"
              />
            </div>
            <div v-else>
              <div class="empty-state">
                <p>请选择患者查看电子病历信息或点击"新建电子病历"创建新病历</p>
                <button class="btn-create" @click="createNewMedicalRecord">新建电子病历</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, onMounted } from 'vue'
import TheHeader from '@/components/layout/TheHeader.vue'
import HealthSidebar from '@/components/elderlyhealth/HealthSidebar.vue'
import PatientManagement from '@/components/elderlyhealth/PatientManagement.vue'
import MedicalRecordForm from '@/components/elderlyhealth/MedicalRecordForm.vue'
import MedicalRecordDetail from '@/components/elderlyhealth/MedicalRecordDetail.vue'
import MedicalRecordList from '@/components/elderlyhealth/MedicalRecordList.vue'
import type { MedicalRecordFormData } from '@/types/medical-record'
import type { Patient } from '@/types/patient-management'
import axios from 'axios'

export default defineComponent({
  name: 'ElectronicMedicalRecords',
  components: {
    TheHeader,
    HealthSidebar,
    PatientManagement,
    MedicalRecordForm,
    MedicalRecordDetail,
    MedicalRecordList
  },
  setup() {
    // 患者列表
    const patients = ref<Patient[]>([]);
    // 当前医生ID
    const currentDoctorId = ref(3); // 假设当前医生的ID为3
    // 当前选中的患者ID
    const currentPatientId = ref<number | null>(null);
    // 电子病历列表
    const medicalRecordsList = ref<MedicalRecordFormData[]>([]);
    
    // 当前视图: form(表单) 或 detail(详情) 或 list(列表) 或 empty(空状态)
    const currentView = ref<'form' | 'detail' | 'list' | 'empty'>('empty');
    // 表单模式: create(新建) 或 edit(编辑)
    const formMode = ref<'create' | 'edit'>('create');
    // 当前电子病历数据
    const currentRecord = ref<MedicalRecordFormData | null>(null);
    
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
      console.log('添加患者:', patient);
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
        // 删除患者的所有电子病历
        await deleteMedicalRecords(patientId);
        // 删除患者
        await axios.delete(`http://localhost:8080/patient-management?doctorId=${currentDoctorId.value}&patientId=${patientId}`);
        
        // 更新本地患者列表
        patients.value = patients.value.filter(p => p.patientId !== patientId);
        
        // 如果正在查看被删除患者的电子病历，则清空
        if (currentRecord.value && currentRecord.value.patientId === patientId.toString()) {
          currentRecord.value = null;
          currentView.value = 'empty';
        }
      } catch (error) {
        console.error('删除患者失败:', error);
      }
    }
    
    // 查看患者电子病历
    const viewMedicalRecords = async (patientId: number) => {
      currentPatientId.value = patientId; // 保存当前患者ID
      
      try {
        const response = await axios.get(`http://localhost:8080/medical-records/${patientId}`);
        console.log('API响应:', response.data);
        
        if (response.data.code === 200 && response.data.data && response.data.data.length > 0) {
          // 保存电子病历列表
          medicalRecordsList.value = response.data.data;
          // 病历记录显示列表
          currentView.value = 'list';
        } else {
          console.warn('该患者没有电子病历记录');
          // 如果找不到病历，允许创建新病历
          if (confirm('未找到电子病历，是否创建新病历？')) {
            createNewRecordForPatient(patientId);
          }
        }
      } catch (error) {
        console.error('获取电子病历失败:', error);
        alert('获取电子病历失败，请稍后再试');
      }
    };

    // 为指定患者创建新病历
    const createNewRecordForPatient = (patientId: number) => {
      // 在患者列表中查找患者信息
      const patient = patients.value.find(p => p.patientId === patientId);
      currentRecord.value = {
        recordId: '',
        patientId: patientId.toString(),
        name: patient ? patient.name : '',
        gender: '',
        age: '',
        diagnosis: '',
        treatmentPlan: '',
        createTime: new Date().toLocaleString(),
        updateTime: new Date().toLocaleString()
      };
  
      formMode.value = 'create';
      currentView.value = 'form';
    };

    // 为当前患者创建新病历
    const createNewRecordForCurrentPatient = () => {
      if (currentPatientId.value) {
        createNewRecordForPatient(currentPatientId.value);
      }
    }
    
    // 查看病历详情
    const viewRecordDetail = (record: MedicalRecordFormData) => {
      currentRecord.value = record;
      currentView.value = 'detail';
    }
    
    // 显示病历列表
    const showRecordList = () => {
      currentView.value = 'list';
    }
    
    // 删除患者所有电子病历
    const deleteMedicalRecords = async (patientId: number) => {
      if (!confirm(`确定要删除患者ID为${patientId}的所有电子病历吗？`)) {
        return;
      }
      
      try {
        await axios.delete(`http://localhost:8080/medical-records/${patientId}`);
        console.log('删除患者所有电子病历成功');
        // 更新UI状态
        if (currentRecord.value && currentRecord.value.patientId === patientId.toString()) {
          currentRecord.value = null;
          currentView.value = 'empty';
        }
      } catch (error) {
        console.error('删除患者所有电子病历失败:', error);
      }
    };
    
    // 删除特定电子病历
    const deleteRecord = async (record: MedicalRecordFormData) => {
      const patientId = record.patientId;
      const recordId = record.recordId;
      
      if (!recordId || !patientId) {
        alert('无效的病历ID或患者ID');
        return;
      }
      
      if (!confirm(`确定要删除病历ID为${recordId}的电子病历吗？`)) {
        return;
      }
      
      try {
        await axios.delete(`http://localhost:8080/medical-records/${patientId}/${recordId}`);
        console.log('删除该电子病历成功');
        
        // 更新UI状态
        if (currentRecord.value && currentRecord.value.recordId === recordId) {
          if (medicalRecordsList.value.length > 0) {
            showRecordList();
          } else {
            currentRecord.value = null;
            currentView.value = 'empty';
          }
        }
        
        // 刷新病历列表
        if (currentPatientId.value) {
          await viewMedicalRecords(currentPatientId.value);
        }
      } catch (error) {
        console.error('删除该电子病历失败:', error);
        alert('删除失败，请稍后再试');
      }
    };

    // 编辑病历
    const editRecord = (record: MedicalRecordFormData) => {
      currentRecord.value = { ...record };
      formMode.value = 'edit';
      currentView.value = 'form';
    }

    // 新建病历
    const createNewMedicalRecord = () => {
      currentRecord.value = {
        recordId: '',
        patientId: '',
        name: '',
        gender: '',
        age: '',
        diagnosis: '',
        treatmentPlan: '',
        createTime: new Date().toLocaleString(),
        updateTime: new Date().toLocaleString()
      };
      formMode.value = 'create';
      currentView.value = 'form';
    }
    
    // 保存电子病历
    const saveMedicalRecord = async (record: MedicalRecordFormData) => {
      try {
        const processedData = { ...record };
        
        // 转换ID类型
        if (typeof processedData.recordId === 'string' && processedData.recordId.trim() !== '') {
          processedData.recordId = Number(processedData.recordId);
        }
        if (typeof processedData.patientId === 'string' && processedData.patientId.trim() !== '') {
          processedData.patientId = Number(processedData.patientId);
        }
        
        // “新增”API
        const response = await axios.post('http://localhost:8080/medical-records', processedData);
        
        // 更新本地数据
        if (response.data.code === 200) {
          alert('创建成功');
          currentRecord.value = processedData;
          currentView.value = 'detail';
          
          // 刷新病历列表
          if (currentPatientId.value) {
            await viewMedicalRecords(currentPatientId.value);
          }
        } else {
          alert('创建失败');
        }
      } catch (error) {
        console.error('保存电子病历失败:', error);
        alert('创建失败，请稍后再试');
      }
    }
    
    // 更新电子病历
    const updateMedicalRecord = async (record: MedicalRecordFormData) => {
      try {
        const processedData = { ...record };
        const patientId = Number(processedData.patientId);
        const recordId = Number(processedData.recordId);
        
        if (isNaN(patientId) || isNaN(recordId)) {
          alert('无效的患者ID或病历ID');
          return;
        }
        
        // “修改”API
        const response = await axios.put(
          `http://localhost:8080/medical-records/${patientId}/${recordId}`,
          processedData
        );
        
        // 更新本地数据
        if (response.data.code === 200) {
          alert('更新成功');
          currentRecord.value = processedData;
          currentView.value = 'detail';
          
          // 刷新病历列表
          if (currentPatientId.value) {
            await viewMedicalRecords(currentPatientId.value);
          }
        } else {
          alert('更新失败');
        }
      } catch (error) {
        console.error('更新电子病历失败:', error);
        alert('更新失败，请稍后再试');
      }
    }
    
    // 取消编辑
    const cancelEdit = () => {
      if (formMode.value === 'create') {
        currentRecord.value = null;
        currentView.value = 'empty';
      } else {
        currentView.value = 'detail';
      }
    }

    // 处理详情页取消
    const handleCancelDetail = () => {
      currentRecord.value = null;
      currentView.value = 'empty';
    }
    
    return {
      patients,
      currentDoctorId,
      currentView,
      formMode,
      currentRecord,
      medicalRecordsList,
      updatePatients,
      addPatient,
      searchPatient,
      deletePatient,
      viewMedicalRecords,
      deleteMedicalRecords,
      deleteRecord,
      editRecord,
      createNewMedicalRecord,
      saveMedicalRecord,
      updateMedicalRecord,
      cancelEdit,
      handleCancelDetail,
      viewRecordDetail,
      showRecordList,
      createNewRecordForCurrentPatient
    }
  }
})
</script>

<style scoped>
.electronic-medical-records {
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
</style>