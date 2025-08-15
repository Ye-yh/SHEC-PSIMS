<!-- filepath: e:\vuework\SHEC-PSIMS\SHEC-PSIMS\src\components\elderlyhealth\PatientManagement.vue -->
<template>
  <div class="patient-management">
    <div class="search-bar">
      <input 
        type="text" 
        class="search-input" 
        v-model="searchQuery"
        placeholder="输入病人id"
      />
      <button class="search-button" @click="searchPatient">搜索</button>
    </div>
    
    <div class="add-patient-section">
      <div class="section-title">新增主管病人</div>
      
      <div class="form-group">
        <label>病人id：</label>
        <input 
          type="text" 
          v-model="newPatient.patientId" 
          class="form-input"
        />
      </div>
      
      <div class="form-group">
        <label>姓名：</label>
        <input 
          type="text" 
          v-model="newPatient.name" 
          class="form-input"
        />
      </div>
      
      <button class="add-button" @click="addPatient">新增</button>
    </div>
    
    <div class="patient-list">
      <div class="list-header">
        <div class="header-cell id-cell">病人id</div>
        <div class="header-cell name-cell">姓名</div>
        <div class="header-cell action-cell">操作</div>
      </div>
      
      <div 
        v-for="patient in displayedPatients" 
        :key="patient.patientId" 
        class="list-row"
      >
        <div class="row-cell id-cell">{{ patient.patientId }}</div>
        <div class="row-cell name-cell">{{ patient.name }}</div> 
        <div class="row-cell action-cell">
          <button class="action-btn delete-btn" @click="deletePatient(patient.patientId)">删除</button>
          <button class="action-btn view-btn" @click="handleViewRecord(patient.patientId)">查档</button>
          <button class="action-btn delete-record-btn" @click="handleDeleteRecord(patient.patientId)">删档</button>
        </div>
      </div>
    </div>
    <button class="refresh-button" @click="resetPatientList">刷新病人列表</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, watch } from 'vue'
import type { Patient } from '@/types/patient-management'
import axios from 'axios';

export default defineComponent({
  name: 'PatientManagement',
  props: {
    patients: {
      type: Array as () => Patient[],
      default: () => []
    },
    doctorId: { // 添加医生ID作为prop
      type: Number,
      required: true
    }
  },
  emits: ['add-patient', 'search-patient', 'delete-patient', 'view-record', 'delete-record', 'update-patients'],
  setup(props, { emit }) {
    const searchQuery = ref('')

    const newPatient = reactive({
      patientId: '',
      name: ''
    })
    
    // 创建用于显示的病人列表
    const displayedPatients = ref<Patient[]>([]);
    
    // 初始化时设置显示全部病人
    displayedPatients.value = [...props.patients];
    
    // 监听props.patients变化（父组件更新时）
    watch(() => props.patients, (newPatients) => {
      displayedPatients.value = [...newPatients];
    });

    // 加载病人列表
    const loadPatients = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/patient-management/patients?doctorId=${props.doctorId}`
        );
        emit('update-patients', response.data || []);
      } catch (error) {
        console.error('加载病人列表失败:', error);
      }
    };

    // 处理搜索
    const searchPatient = async () => {
      try {
        const patientId = Number(searchQuery.value);
        if (isNaN(patientId)) {
          alert('请输入有效的病人ID');
          return;
        }
        
        // 先在本地查找
        const localPatient = props.patients.find(p => p.patientId === patientId);
        if (localPatient) {
          displayedPatients.value = [localPatient];
          return;
        }
        
        // 本地未找到则调用API
        const response = await axios.get(
          `http://localhost:8080/patient-management/patient?doctorId=${props.doctorId}&patientId=${patientId}`
        );
        
        if (response.data && response.data.patientId) {
          // 只显示搜索到的病人
          displayedPatients.value = [response.data];
        } else {
          displayedPatients.value = [];
          alert('未找到该病人');
        }
      } catch (error) {
        console.error('搜索失败:', error);
        displayedPatients.value = [];
      }
    };

    //重置病人列表为全部病人
    const resetPatientList = () => {
      displayedPatients.value = [...props.patients];
      searchQuery.value = ''; // 清空搜索框
    };
    
    // 处理添加患者
    const addPatient = async () => {
      // 检查必填字段是否填写完整
      if (!newPatient.patientId || !newPatient.name) {
        alert('请填写完整的病人信息');
        return;
      }

      try {
        // 转换为数字类型
        const patientId = Number(newPatient.patientId);
    
        const response = await axios.post('http://localhost:8080/patient-management', {
          patientId, // 使用转换后的数字
          name: newPatient.name,
          doctorId: props.doctorId
        });
    
        // 仅触发事件，不直接修改props
        emit('add-patient', {
          patientId: response.data.patientId || patientId,
          name: response.data.name || newPatient.name
        });

        // 清空表单，以便下一次添加
        newPatient.patientId = '';
        newPatient.name = '';

      }catch(error) {
        // 捕获异常并打印错误信息
        console.error('添加失败:', error);
        alert('添加失败，请稍后再试');
      }
    };
    
    // 处理删除患者
    const deletePatient = async (patientId: number) => {
      // 添加确认对话框
      if (!confirm(`确定要删除ID为${patientId}的患者吗？`)) {
        return;
      }
      try {
        await axios.delete(`http://localhost:8080/patient-management?doctorId=${props.doctorId}&patientId=${patientId}`);
        emit('delete-patient', patientId);
      } catch (error) {
        console.error('删除失败:', error);
      }
    };
    
    // 触发查看记录事件
    const handleViewRecord = (patientId: number) => {
      emit('view-record', patientId);
    };
    
    // 触发删除记录事件
    const handleDeleteRecord = (patientId: number) => {
      emit('delete-record', patientId);
    };
    
    return {
      searchQuery,
      newPatient,
      displayedPatients,
      loadPatients,
      searchPatient,
      resetPatientList,
      addPatient,
      deletePatient,
      handleViewRecord,
      handleDeleteRecord
    }
  }
})
</script>

<style scoped>
.patient-management {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 15px;
}

.search-bar {
  display: flex;
  margin-bottom: 15px;
}

.search-input {
  flex-grow: 1;
  height: 36px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 0 10px;
  margin-right: 10px;
}

.search-button {
  padding: 0 15px;
  height: 36px;
  background: #1890ff;
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 15px;
}

.form-group {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.form-group label {
  width: 65px;
  text-align: right;
  margin-right: 10px;
}

.form-input {
  flex-grow: 1;
  height: 32px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 0 10px;
}

.add-button {
  width: 100%;
  height: 36px;
  background: #1890ff;
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
  margin-top: 10px;
  margin-bottom: 20px;
}

.patient-list {
  border: 1px solid #e8e8e8;
  border-radius: 4px;
}

.list-header {
  display: flex;
  background-color: #fafafa;
  padding: 10px;
  font-weight: 500;
}

.header-cell, .row-cell {
  padding: 8px;
}

.id-cell {
  width: 65px;
}

.name-cell {
  flex-grow: 1;
}

.action-cell {
  width: 150px;
  display: flex;
  justify-content: space-between;
}

.list-row {
  display: flex;
  border-top: 1px solid #e8e8e8;
  padding: 10px;
}

.action-btn {
  padding: 4px 8px;
  background: #f0f0f0;
  border: 1px solid #d9d9d9;
  border-radius: 2px;
  cursor: pointer;
  font-size: 12px;
}

.delete-btn:hover {
  color: #ff4d4f;
  border-color: #ff4d4f;
}

.view-btn:hover {
  color: #1890ff;
  border-color: #1890ff;
}

.delete-record-btn:hover {
  color: #ff4d4f;
  border-color: #ff4d4f;
}

.refresh-button {
  padding: 0 15px;
  height: 36px;
  background: #1890ff;
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
  margin-top: 20px;
}
</style>