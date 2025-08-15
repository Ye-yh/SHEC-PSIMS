<template>
  <div class="medical-advice">
    <TheHeader />
    
    <div class="main-container">
      <HealthSidebar :active-menu="'medical-advice'" />
      
      <div class="content-area">
        <div class="page-title">医嘱信息</div>
        
        <div class="advice-container">
          <div class="left-panel">
            <PatientManagement 
              :patients="patients"
              :doctorId="currentDoctorId"
              @add-patient="addPatient"
              @search-patient="searchPatient"
              @delete-patient="deletePatient"
              @view-record="viewMedicalAdvice"
              @delete-record="deleteMedicalAdvice"
              @update-patients="updatePatients"
            />
          </div>
          
          <div class="right-panel">
            <div v-if="currentView === 'form'">
              <MedicalAdviceForm 
                :advice="currentAdvice"
                :mode="formMode"
                @save="saveAdvice"
                @update="updateAdvice"
                @cancel="cancelEdit"
              />
            </div>
            <div v-else-if="currentView === 'detail' && currentAdvice">
              <MedicalAdviceDetail 
                :advice="currentAdvice"
                @edit="editAdvice"
                @delete="deleteAdvice"
                @send="sendAdvice"
                @cancel="handleCancelDetail"
                @back-to-list="showAdviceList" 
              />
            </div>
            <div v-else-if="currentView === 'list' && medicalAdviceList.length > 0">
              <MedicalAdviceList
                :advices="medicalAdviceList"
                @view-detail="viewAdviceDetail"
                @create-new="createNewRecordForCurrentPatient"
              />
            </div>
            <div v-else>
              <div class="empty-state">
                <p>请选择患者查看医嘱信息或点击"新建医嘱"创建新医嘱</p>
                <button class="btn-create" @click="createNewAdvice">新建医嘱</button>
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
import MedicalAdviceForm from '@/components/elderlyhealth/MedicalAdviceForm.vue'
import MedicalAdviceDetail from '@/components/elderlyhealth/MedicalAdviceDetail.vue'
import MedicalAdviceList from '@/components/elderlyhealth/MedicalAdviceList.vue'
import type { MedicalAdvice } from '@/types/medical-advice'
import type { Patient } from '@/types/patient-management'
import axios from 'axios'

export default defineComponent({
  name: 'MedicalAdvice',
  components: {
    TheHeader,
    HealthSidebar,
    PatientManagement,
    MedicalAdviceForm,
    MedicalAdviceDetail,
    MedicalAdviceList
  },
  setup() {
    // 患者列表
    const patients = ref<Patient[]>([]);
    // 当前医生ID
    const currentDoctorId = ref(3); // 假设当前医生的ID为3
    // 当前选中的患者ID
    const currentPatientId = ref<number | null>(null);
    // 医嘱列表
    const medicalAdviceList = ref<MedicalAdvice[]>([]);
    
    // 当前视图: form(表单) 或 detail(详情) 或 list(列表) 或 empty(空状态)
    const currentView = ref<'form' | 'detail' | 'list' | 'empty'>('empty');
    // 表单模式: create(新建) 或 edit(编辑)
    const formMode = ref<'create' | 'edit'>('create');
    // 当前医嘱数据
    const currentAdvice = ref<MedicalAdvice | null>(null);
    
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
        // 删除患者的所有医嘱
        await deleteMedicalAdvice(patientId);
        // 删除患者
        await axios.delete(`http://localhost:8080/patient-management?doctorId=${currentDoctorId.value}&patientId=${patientId}`);
        
        // 更新本地患者列表
        patients.value = patients.value.filter(p => p.patientId !== patientId);
        
        // 如果正在查看被删除患者的医嘱，则清空
        if (currentAdvice.value && currentAdvice.value.patientId === patientId.toString()) {
          currentAdvice.value = null;
          currentView.value = 'empty';
        }
      } catch (error) {
        console.error('删除患者失败:', error);
      }
    }
    
    // 查看患者医嘱
    const viewMedicalAdvice = async (patientId: number) => {
      currentPatientId.value = patientId; // 保存当前患者ID
      
      try {
        const response = await axios.get(`http://localhost:8080/prescriptions/${patientId}`);
        console.log('API响应:', response.data);
        
        if (response.data.code === 200 && response.data.data && response.data.data.length > 0) {
          // 保存医嘱列表
          medicalAdviceList.value = response.data.data;
          
          // 医嘱记录显示列表
          currentView.value = 'list';
        } else {
          console.warn('该患者没有医嘱记录');
          // 如果找不到医嘱，允许创建新医嘱
          if (confirm('未找到医嘱，是否创建新医嘱？')) {
            createNewRecordForPatient(patientId);
          }
        }
      } catch (error) {
        console.error('获取医嘱失败:', error);
        alert('获取医嘱失败，请稍后再试');
      }
    };

    // 为指定患者创建新医嘱
    const createNewRecordForPatient = (patientId: number) => {
      // 在患者列表中查找患者信息
      const patient = patients.value.find(p => p.patientId === patientId);
      currentAdvice.value = {
        prescriptionId: '',
        patientId: patientId.toString(),
        recordId: '',
        name: patient ? patient.name : '',
        medicationInfo: '',
        note: '',
        startDate: '',
        endDate: '',
        createTime: new Date().toLocaleString(),
        updateTime: new Date().toLocaleString()
      };
  
      formMode.value = 'create';
      currentView.value = 'form';
    };

    // 为当前患者创建新医嘱
    const createNewRecordForCurrentPatient = () => {
      if (currentPatientId.value) {
        createNewRecordForPatient(currentPatientId.value);
      }
    }
    
    // 查看医嘱详情
    const viewAdviceDetail = async (advice: MedicalAdvice) => {
      try {
        // 调用联合查询接口获取医嘱详情和发送状态
        const response = await axios.get(
          `http://localhost:8080/prescriptions/${advice.patientId}/${advice.prescriptionId}/with-status`
        );
    
        if (response.data.code === 200 && response.data.data) {
          currentAdvice.value = response.data.data;
          currentView.value = 'detail';
        } else {
          console.error('获取医嘱详情失败');
        }
      } catch (error) {
        console.error('获取医嘱详情失败:', error);
      }
    }
    
    // 显示医嘱列表
    const showAdviceList = () => {
      currentView.value = 'list';
    }
    
    // 删除患者所有医嘱
    const deleteMedicalAdvice = async (patientId: number) => {
      if (!confirm(`确定要删除患者ID为${patientId}的所有医嘱吗？`)) {
        return;
      }
      
      try {
        await axios.delete(`http://localhost:8080/prescriptions/${patientId}`);
        console.log('删除患者所有医嘱成功');
        // 更新UI状态
        if (currentAdvice.value && currentAdvice.value.patientId === patientId.toString()) {
          currentAdvice.value = null;
          currentView.value = 'empty';
        }
      } catch (error) {
        console.error('删除患者所有医嘱失败:', error);
      }
    };
    
    // 删除特定医嘱
    const deleteAdvice = async (advice: MedicalAdvice ) => {
      const patientId = advice.patientId;
      const prescriptionId = advice.prescriptionId;
      
      if (!patientId) {
        alert('未选择患者');
        return;
      }
      
      if (!prescriptionId) {
        alert('无效的医嘱ID');
        return;
      }
      
      if (!confirm(`确定要删除医嘱ID为${prescriptionId}的医嘱吗？`)) {
        return;
      }
      
      try {
        await axios.delete(`http://localhost:8080/prescriptions/${patientId}/${prescriptionId}`);
        console.log('删除该医嘱成功');
        
        // 更新UI状态
        if (currentAdvice.value && currentAdvice.value.prescriptionId === prescriptionId) {
          if (medicalAdviceList.value.length > 0) {
            showAdviceList();
          } else {
            currentAdvice.value = null;
            currentView.value = 'empty';
          }
        }
        
        // 刷新医嘱列表
        if (currentPatientId.value) {
          await viewMedicalAdvice(currentPatientId.value);
        }
      } catch (error) {
        console.error('删除该医嘱失败:', error);
        alert('删除失败，请稍后再试');
      }
    };

    // 编辑医嘱
    const editAdvice = (advice: MedicalAdvice) => {
      currentAdvice.value = { ...advice };
      formMode.value = 'edit';
      currentView.value = 'form';
    }

    // 新建医嘱
    const createNewAdvice = () => {
      currentAdvice.value = {
        prescriptionId: '',
        patientId: '',
        recordId: '',
        name: '',
        medicationInfo: '',
        note: '',
        startDate: '',
        endDate: '',
        createTime: new Date().toLocaleString(),
        updateTime: new Date().toLocaleString()
      };
      formMode.value = 'create';
      currentView.value = 'form';
    }
    
    // 保存医嘱
    const saveAdvice = async (advice: MedicalAdvice) => {
      try {
        const processedData = { ...advice };
        
        // 转换ID类型
        if (typeof processedData.prescriptionId === 'string' && processedData.prescriptionId.trim() !== '') {
          processedData.prescriptionId = Number(processedData.prescriptionId);
        }
        if (typeof processedData.patientId === 'string' && processedData.patientId.trim() !== '') {
          processedData.patientId = Number(processedData.patientId);
        }
        if (typeof processedData.recordId === 'string' && processedData.recordId.trim() !== '') {
          processedData.recordId = Number(processedData.recordId);
        }
        
        // "新增"API
        const response = await axios.post('http://localhost:8080/prescriptions', processedData);
        
        // 更新本地数据
        if (response.data.code === 200) {
          alert('创建成功');
          currentAdvice.value = processedData;
          currentView.value = 'detail';
          
          // 刷新医嘱列表
          if (currentPatientId.value) {
            await viewMedicalAdvice(currentPatientId.value);
          }
        } else {
          alert('创建失败');
        }
      } catch (error) {
        console.error('保存医嘱失败:', error);
        alert('创建失败，请稍后再试');
      }
    }
    
    // 更新医嘱
    const updateAdvice = async (advice: MedicalAdvice) => {
      try {
        const processedData = { ...advice };
        const patientId = Number(processedData.patientId);
        const prescriptionId = Number(processedData.prescriptionId);
        
        if (isNaN(patientId) || isNaN(prescriptionId)) {
          alert('无效的患者ID或医嘱ID');
          return;
        }
        
        // "修改"API
        const response = await axios.put(
          `http://localhost:8080/prescriptions/${patientId}/${prescriptionId}`,
          processedData
        );
        
        // 更新本地数据
        if (response.data.code === 200) {
          alert('更新成功');
          currentAdvice.value = processedData;
          currentView.value = 'detail';
          
          // 刷新医嘱列表
          if (currentPatientId.value) {
            await viewMedicalAdvice(currentPatientId.value);
          }
        } else {
          alert('更新失败');
        }
      } catch (error) {
        console.error('更新医嘱失败:', error);
        alert('更新失败，请稍后再试');
      }
    }
    
    // 取消编辑
    const cancelEdit = () => {
      if (formMode.value === 'create') {
        currentAdvice.value = null;
        currentView.value = 'empty';
      } else {
        currentView.value = 'detail';
      }
    }

    // 处理详情页取消
    const handleCancelDetail = () => {
      currentAdvice.value = null;
      currentView.value = 'empty';
    }
    
    // 发送医嘱
    const sendAdvice = async (prescriptionId: number | string) => {
      if (!prescriptionId) {
        alert('无效的医嘱ID');
        return;
      }
      if (!currentPatientId.value) {
        alert('未选择患者');
        return;
      }
      try {
        // 调用发送医嘱的后端API
        const response = await axios.post(
          `http://localhost:8080/prescriptions/send/${prescriptionId}`,
          null, // 没有请求体
          {
            params: {
              patientId: currentPatientId.value,
              doctorId: currentDoctorId.value
            }
          }
        );
        if (response.data.code === 200) {
          alert('医嘱发送成功');
          
          // 刷新当前医嘱详情
          if (currentPatientId.value) {
            const res = await axios.get(
              `http://localhost:8080/prescriptions/${currentPatientId.value}/${prescriptionId}/with-status`
            );
            if (res.data.code === 200) {
              currentAdvice.value = res.data.data;
            }
          }
        } else {
          alert('发送失败');
        }
      } catch (error) {
        console.error('发送医嘱失败:', error);
        alert('发送失败，请稍后再试');
      }
    };
    
    return {
      patients,
      currentDoctorId,
      currentView,
      formMode,
      currentAdvice,
      medicalAdviceList,
      updatePatients,
      addPatient,
      searchPatient,
      deletePatient,
      viewMedicalAdvice,
      deleteMedicalAdvice,
      deleteAdvice,
      editAdvice,
      createNewAdvice,
      saveAdvice,
      updateAdvice,
      cancelEdit,
      handleCancelDetail,
      sendAdvice,
      viewAdviceDetail,
      showAdviceList,
      createNewRecordForCurrentPatient
    }
  }
})
</script>

<style scoped>
.medical-advice {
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