<template>
  <div class="health-records">
    <TheHeader />
    
    <div class="main-container">
      <HealthSidebar :active-menu="'health-records'" />
      
      <div class="content-area">
        <div class="page-title">健康档案</div>
        
        <div class="records-container">
          <div class="left-panel">
            <PatientManagement 
              :patients="patients"
              :doctorId="currentDoctorId"
              @add-patient="addPatient"
              @search-patient="searchPatient"
              @delete-patient="deletePatient"
              @view-record="viewHealthRecord"
              @delete-record="deleteHealthRecord"
              @update-patients="updatePatients"
            />
          </div>
          
          <div class="right-panel">
            <div v-if="currentView === 'form'">
              <HealthRecordForm
                :record="currentRecord"
                :mode="formMode"
                @save="saveRecord"
                @update="updateRecord"
                @cancel="cancelEdit"
              />
            </div>
            <div v-else-if="currentView === 'detail' && currentRecord">
              <HealthRecordDetail
                :record="currentRecord"
                @edit="editRecord"
                @delete="deleteRecord"
                @cancel="handleCancelDetail"
                @back-to-list="showRecordList"
              />
            </div>
            <div v-else-if="currentView === 'list' && healthRecordsList.length > 0">
              <HealthRecordList
                :records="healthRecordsList"
                @view-detail="viewRecordDetail"
                @create-new="createNewRecordForCurrentPatient"
              />
            </div>
            <div v-else>
              <div class="empty-state">
                <p>请选择患者查看健康档案信息或点击"新建健康档案"创建新健康档案</p>
                <button class="btn-create" @click="createNewRecord">新建健康档案</button>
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
import HealthRecordForm from '@/components/elderlyhealth/HealthRecordForm.vue'
import HealthRecordDetail from '@/components/elderlyhealth/HealthRecordDetail.vue'
import HealthRecordList from '@/components/elderlyhealth/HealthRecordList.vue' 
import type { HealthRecordFormData } from '@/types/health-record.ts'
import type { Patient } from '@/types/patient-management.ts'
import axios from 'axios'

export default defineComponent({
  name: 'HealthRecords',
  components: {
    TheHeader,
    HealthSidebar,
    PatientManagement,
    HealthRecordForm,
    HealthRecordDetail,
    HealthRecordList
  },
  setup() {
    // 当前视图模式: form(表单) 或 detail(详情) 或 list（列表）或 empty(空状态)
    const currentView = ref<'form' | 'detail' | 'list' | 'empty'>('empty')
    // 表单模式：create(新建) 或 edit(编辑)
    const formMode = ref<'create' | 'edit'>('create')
    // 当前健康档案数据
    const currentRecord = ref<HealthRecordFormData | null>(null)
    
    const patients = ref<Patient[]>([]);// 定义 patients并指定其类型
    const currentDoctorId = ref(3); // 假设当前医生的 ID 为 3，实际应从登录信息中获取
    const currentPatientId = ref<number | null>(null); // 当前选中的患者ID
    const healthRecordsList = ref<HealthRecordFormData[]>([]); // 存储所有档案记录

    // 更新病人列表
    const updatePatients = (newPatients: Patient[]) => {
      patients.value = newPatients;
    };

    // 加载患者列表
    const fetchPatients = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/patient-management/patients?doctorId=${currentDoctorId.value}`
        );
        patients.value = response.data.data || []; // 确保访问正确的字段
      } catch (error) {
        console.error('加载患者列表失败:', error);
      }
    };

    // 在创建时加载患者
    onMounted(fetchPatients);
    
    // 添加患者
    const addPatient = (patient: { patientId: number; name: string }) => {
      console.log('添加患者:', patient);
      // 检查是否已存在相同ID的患者
      const existingIndex = patients.value.findIndex(p => p.patientId === patient.patientId);
      if (existingIndex === -1) {
        // 不存在则添加
        patients.value.push({
          patientId: patient.patientId,
          name: patient.name
        });
      } else {
        // 已存在则更新
        patients.value[existingIndex] = patient;
      }
      alert(`成功添加/更新患者: ${patient.name} (ID: ${patient.patientId})`);
    };
    
    // 搜索患者
    const searchPatient = (patients: { value: any }) => {
      patients.value = patients;
    };
    
    // 删除患者
    const deletePatient = (patientId: number) => {
      // 先删除所有相关健康档案
      deleteAllHealthRecords(patientId);
      // 然后删除患者
      patients.value = patients.value.filter(patient => patient.patientId !== patientId);
      // 如果正在查看被删除患者的健康档案，则清空
      if (currentRecord.value && currentRecord.value.patientId === patientId.toString()) {
        currentRecord.value = null;
        currentView.value = 'empty';
      }
    }
    // 删除患者所有健康档案
    const deleteAllHealthRecords = async (patientId: number) => {
      try {
        await axios.delete(`http://localhost:8080/health-records/${patientId}`);
        console.log(`已删除患者 ${patientId} 的所有健康档案`);
      } catch (error) {
        console.error(`删除患者 ${patientId} 的健康档案失败:`, error);
      }
    }
    
    // 查看患者健康档案
    const viewHealthRecord = async (patientId: number) => {
      currentPatientId.value = patientId; // 保存当前患者ID
      try {
        const response = await axios.get(`http://localhost:8080/health-records/${patientId}`);
        console.log('API响应:', response.data);
    
        // 检查响应结构和数据
        if (response.data.code === 200 && response.data.data && response.data.data.length > 0) {
          // 映射所有记录
          healthRecordsList.value = response.data.data.map((recordData: any) => ({
            healthRecordId: recordData.healthRecordId?.toString() || '',
            patientId: recordData.patientId?.toString() || '',
            name: recordData.name || '',
            gender: recordData.gender || '',
            age: recordData.age?.toString() || '',
            birthDate: recordData.birthDate || '',
            idNumber: recordData.idNumber || '',
            contactNumber: recordData.contactNumber || '',
            address: recordData.address || '',
            familyMedicalHistory: recordData.familyMedicalHistory || '',
            allergyHistory: recordData.allergyHistory || '',
            pastMedicalHistory: recordData.pastMedicalHistory || '',
            height: recordData.height?.toString() || '',
            weight: recordData.weight?.toString() || '',
            bloodPressure: recordData.bloodPressure || '',
            heartRate: recordData.heartRate?.toString() || '',
            admissionDate: recordData.admissionDate || '',
            dischargeDate: recordData.dischargeDate || '',
            status: recordData.status || '',
            createDate: recordData.createDate || '',
            updateDate: recordData.updateDate || ''
          }));
      
          // 默认显示最新记录
          currentRecord.value = healthRecordsList.value[0];
          // 显示档案列表视图
          currentView.value = 'list';
        } else {
          console.warn('API返回数据为空');
          
          // 如果找不到档案，允许创建新档案
          if (confirm('未找到健康档案，是否创建新档案？')) {
            createNewRecordForPatient(patientId);
          }
        }
      } catch (error) {
        console.error('查看健康档案失败:', error);
        alert('获取健康档案失败，请稍后再试');
      }
    };

    // 为指定患者创建新档案
    const createNewRecordForPatient = (patientId: number) => {
      // 在患者列表中查找患者信息
      const patient = patients.value.find(p => p.patientId === patientId);
      currentRecord.value = {
        healthRecordId: '',
        patientId: patientId.toString(),
        name: patient ? patient.name : '',
        gender: '',
        age: '',
        birthDate: '',
        idNumber: '',
        contactNumber: '',
        address: '',
        familyMedicalHistory: '',
        allergyHistory: '',
        pastMedicalHistory: '',
        height: '',
        weight: '',
        bloodPressure: '',
        heartRate: '',
        admissionDate: '',
        dischargeDate: '',
        status: '',
        createDate: new Date().toLocaleString(),
        updateDate: new Date().toLocaleString()
      };
  
      formMode.value = 'create';
      currentView.value = 'form';
    };

    // 为当前患者创建新档案
    const createNewRecordForCurrentPatient = () => {
      if (currentPatientId.value) {
        createNewRecordForPatient(currentPatientId.value);
      }
    }
    
    // 查看档案详情
    const viewRecordDetail = (record: HealthRecordFormData) => {
      currentRecord.value = record;
      currentView.value = 'detail';
    }
    
    // 显示档案列表
    const showRecordList = () => {
      currentView.value = 'list';
    }
    
    // 删除患者健康档案
    const deleteHealthRecord = async (patientId: number) => {
      // 确认删除
      if (!confirm(`确定要删除患者ID为${patientId}的健康档案吗？`)) {
        return
      }
      try {
        await axios.delete(`http://localhost:8080/health-records/${patientId}`);
        console.log('删除患者健康档案')
        // 如果当前显示的是被删除患者的健康档案，则清空
        if (currentRecord.value && currentRecord.value.patientId === patientId) {
          currentRecord.value = null
          currentView.value = 'empty'
        }
      } catch (error) {
        console.error('删除健康档案失败:', error);
      }
    };
    
    // 删除特定健康档案
    const deleteRecord = async (record: HealthRecordFormData): Promise<void> => {
      const healthRecordId = record.healthRecordId;
      if (!healthRecordId) {
        alert('无效的档案ID');
        return;
      }
      // 确认删除
      if (!confirm(`确定要删除档案ID为${healthRecordId}的健康档案吗？`)) {
        return;
      }
      try {
        await axios.delete(`http://localhost:8080/health-records/${currentPatientId.value}/${healthRecordId}`);
        // 更新UI状态
        if (currentRecord.value && currentRecord.value.healthRecordId === healthRecordId) {
          // 如果删除的是当前查看的记录
          if (healthRecordsList.value.length > 1) {
            // 如果还有其它记录，显示列表
            currentView.value = 'list';
          } else {
            // 如果没有其它记录，清空显示
            currentRecord.value = null;
            currentView.value = 'empty';
          }
        }
        // 刷新记录列表
        if (currentPatientId.value) {
          await viewHealthRecord(currentPatientId.value);
        }
        alert('删除成功');
      } catch (error) {
        console.error('删除健康档案失败:', error);
        alert('删除失败，请稍后再试');
      }
    }


    // 编辑档案
    const editRecord = (record: HealthRecordFormData): void => {
      currentRecord.value = { ...record }
      formMode.value = 'edit'
      currentView.value = 'form'
    }

    // 创建新健康档案
    const createNewRecord = (): void => {
      currentRecord.value = {
        healthRecordId: '',
        patientId: '',
        name: '',
        gender: '',
        age: '',
        birthDate: '',
        idNumber: '',
        contactNumber: '',
        address: '',
        familyMedicalHistory: '',
        allergyHistory: '',
        pastMedicalHistory: '',
        height: '',
        weight: '',
        bloodPressure: '',
        heartRate: '',
        admissionDate: '',
        dischargeDate: '',
        status: '',
        createDate: new Date().toLocaleString(),
        updateDate: new Date().toLocaleString()
      }
      formMode.value = 'create'
      currentView.value = 'form'
    }

    // 保存健康档案
    const saveRecord = (record: HealthRecordFormData): void => {
      console.log('保存健康档案:', record)
      currentRecord.value = { ...record }
      currentView.value = 'detail'
      // 保存后刷新列表
      if (currentPatientId.value) {
        viewHealthRecord(currentPatientId.value);
      }
    }
    
    // 更新健康档案
    const updateRecord = (record: HealthRecordFormData): void => {
      console.log('更新健康档案:', record)
      record.updateDate = new Date().toLocaleString()
      currentRecord.value = { ...record }
      currentView.value = 'detail'
      // 更新后刷新列表
      if (currentPatientId.value) {
        viewHealthRecord(currentPatientId.value);
      }
    }

    // 取消编辑
    const cancelEdit = (): void => {
      if (formMode.value === 'create') {
        currentRecord.value = null
        currentView.value = 'empty'
      } else {
        currentView.value = 'detail'
      }
    }
    
    // 处理详情页取消
    const handleCancelDetail = (): void => {
      currentRecord.value = null
      currentView.value = 'empty'
    }
    
    return {
      patients,
      currentDoctorId,
      currentView,
      formMode,
      currentRecord,
      healthRecordsList,
      updatePatients,
      addPatient,
      searchPatient,
      deletePatient,
      viewHealthRecord,
      deleteHealthRecord,
      deleteRecord,
      editRecord,
      createNewRecord,
      saveRecord,
      updateRecord,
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
.health-records {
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