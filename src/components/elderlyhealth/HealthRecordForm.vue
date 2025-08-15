<template>
  <div class="health-record-form">
    <div class="form-header">
      <div class="header-title">{{ isCreateMode ? '新建健康档案' : '修改健康档案' }}</div>
    </div>
    
    <div class="form-content">
      <div class="form-row">
        <div class="form-group">
          <label>档案id：</label>
          <input  
            v-model="formData.healthRecordId"
            type="text"
            class="form-input"
            :disabled="!isCreateMode"
          />
        </div>
        
        <div class="form-group">
          <label>病人id：</label>
          <input  
            v-model="formData.patientId"
            type="text"
            class="form-input"
            :disabled="!isCreateMode"
          />
        </div>
        
        <div class="form-group">
          <label>姓名：</label>
          <input 
            type="text" 
            v-model="formData.name"
            class="form-input"
          />
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label>性别：</label>
          <input 
            type="text" 
            v-model="formData.gender"
            class="form-input"
          />
        </div>
        
        <div class="form-group">
          <label>年龄：</label>
          <input 
            type="text" 
            v-model="formData.age"
            class="form-input"
          />
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label>出生日期：</label>
          <input 
            type="date" 
            v-model="formData.birthDate"
            class="form-input"
          />
        </div>
        
        <div class="form-group">
          <label>身份证号：</label>
          <input 
            type="text" 
            v-model="formData.idNumber"
            class="form-input"
          />
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label>联系方式：</label>
          <input 
            type="text" 
            v-model="formData.contactNumber"
            class="form-input"
          />
        </div>
        
        <div class="form-group">
          <label>常住地址：</label>
          <input 
            type="text" 
            v-model="formData.address"
            class="form-input"
          />
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label>家族病史：</label>
          <input 
            type="text" 
            v-model="formData.familyMedicalHistory"
            class="form-input"
          />
        </div>
        
        <div class="form-group">
          <label>过敏史：</label>
          <input 
            type="text" 
            v-model="formData.allergyHistory"
            class="form-input"
          />
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group full-width">
          <label>既往病史：</label>
          <input 
            type="text" 
            v-model="formData.pastMedicalHistory"
            class="form-input"
          />
        </div>
      </div>
      
      <div class="form-row four-columns">
        <div class="form-group">
          <label>身高(cm)：</label>
          <input 
            type="text" 
            v-model="formData.height"
            class="form-input"
          />
        </div>
        
        <div class="form-group">
          <label>体重(kg)：</label>
          <input 
            type="text" 
            v-model="formData.weight"
            class="form-input"
          />
        </div>
        
        <div class="form-group">
          <label>血压(mmHg)：</label>
          <input 
            type="text" 
            v-model="formData.bloodPressure"
            class="form-input"
          />
        </div>
        
        <div class="form-group">
          <label>心率(次/分)：</label>
          <input 
            type="text" 
            v-model="formData.heartRate"
            class="form-input"
          />
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label>入院时间：</label>
          <input 
            type="date" 
            v-model="formData.admissionDate"
            class="form-input"
          />
        </div>
  
        <div class="form-group">
          <label>出院时间：</label>
          <input 
            type="date" 
            v-model="formData.dischargeDate"
            class="form-input"
          />
        </div>
      </div>

      <div class="form-group">
        <label>状态：</label>
        <select v-model="formData.status" class="form-input">
          <option value="住院中">住院中</option>
          <option value="已出院">已出院</option>
          <option value="转院">转院</option>
        </select>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>创建日期：</label>
          <input 
            type="text" 
            v-model="formData.createDate"
            class="form-input"
            disabled
          />
        </div>
        
        <div class="form-group">
          <label>更新日期：</label>
          <input 
            type="text" 
            v-model="formData.updateDate"
            class="form-input"
            disabled
          />
        </div>
      </div>
    
      <div class="form-actions">
        <button class="action-btn save-btn" @click="handleSubmit">
          {{ isCreateMode ? '新建健康档案' : '修改健康档案' }}
        </button>
        <button class="action-btn cancel-btn" @click="handleCancel">取消</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, watch } from 'vue'
import type { HealthRecordFormData } from '@/types/health-record'
import axios from 'axios';

export default defineComponent({
  name: 'HealthRecordForm',
  props: {
    record: {
      type: Object as () => HealthRecordFormData | null,
      default: null
    },
    mode: {
      type: String as () => 'create' | 'edit',
      default: 'create'
    }
  },
  emits: ['save', 'update', 'cancel'],
  setup(props, { emit }) {
    // 创建一个初始表单数据
    const createEmptyForm = ():HealthRecordFormData => ({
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
      createDate: '',
      updateDate: ''
    })

    // 表单数据
    const formData = reactive<HealthRecordFormData>(createEmptyForm());
    
    // 是否为创建模式
    const isCreateMode = computed(() => props.mode === 'create')
    
    // 当props.record变化时，更新表单数据
    watch(() => props.record, (newValue) => {
      if (newValue) {
        // 使用类型安全的方式来复制属性值
        Object.keys(newValue).forEach(key => {
          const typedKey = key as keyof HealthRecordFormData;
          // 对于healthRecordId和patientId字段，确保处理联合类型
          if (typedKey === 'healthRecordId' || typedKey === 'patientId') {
            // 始终将这些字段转换为字符串，确保v-model绑定安全
            formData[typedKey] = String(newValue[typedKey]);
          } else {
            // 其他字段正常赋值
            formData[typedKey] = newValue[typedKey];
          }
        });
      } else {
        // 重置表单
        const emptyForm = createEmptyForm();
        Object.keys(emptyForm).forEach(key => {
          const typedKey = key as keyof HealthRecordFormData;
          if (typedKey === 'healthRecordId' || typedKey === 'patientId') {
            formData[typedKey] = String(emptyForm[typedKey]);
          } else {
            formData[typedKey] = emptyForm[typedKey];
          }
        });
      }
    }, { immediate: true, deep: true });
    
    // 提交表单
    const handleSubmit = async () => {
      // 表单验证
      if (!formData.patientId) {
        alert('请输入患者id')
        return
      }
      
      if (!formData.name) {
        alert('请输入患者姓名')
        return
      }
      
      // 处理数据类型转换
      const processedData = { ...formData };
    
      // 尝试将healthRecordId和patientId转换为数字（如果它们是数字形式的字符串）
      if (typeof processedData.healthRecordId === 'string' && !isNaN(Number(processedData.healthRecordId)) && processedData.healthRecordId.trim() !== '') {
        processedData.healthRecordId = Number(processedData.healthRecordId);
      }
    
      if (typeof processedData.patientId === 'string' && !isNaN(Number(processedData.patientId)) && processedData.patientId.trim() !== '') {
        processedData.patientId = Number(processedData.patientId);
      }
    
      // 根据模式提交表单
      try {
        if (isCreateMode.value) {
          await axios.post('http://localhost:8080/health-records', processedData);
          alert('创建成功');
        } else {
          await axios.put(
            `http://localhost:8080/health-records/${processedData.patientId}/${processedData.healthRecordId}`,
            processedData
          );
          alert('更新成功');
        }
        emit('cancel'); // 关闭表单
      } catch (error) {
        console.error(error);
        alert('操作失败');
      }
    };

    
    // 取消操作
    const handleCancel = () => {
      emit('cancel')
    }
    
    return {
      formData,
      isCreateMode,
      handleSubmit,
      handleCancel
    }
  }
})
</script>

<style scoped>
.health-record-form {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.form-header {
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
  padding-bottom: 15px;
}

.header-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.form-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-row {
  display: flex;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.form-group label {
  margin-bottom: 8px;
  color: #333;
  font-size: 14px;
}

.form-group.full-width {
  flex: 0 0 100%;
}

.form-input {
  height: 36px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 0 10px;
}

.form-textarea {
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 8px 10px;
  resize: vertical;
}

.form-input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 10px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.action-btn {
  padding: 8px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  border: none;
}

.save-btn {
  background-color: #1890ff;
  color: white;
}

.save-btn:hover {
  background-color: #40a9ff;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #333;
}

.cancel-btn:hover {
  background-color: #e0e0e0;
}

@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
    gap: 15px;
  }
}
</style>