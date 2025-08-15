<template>
  <div class="medical-record-form">
    <div class="form-header">
      <div class="header-title">{{ isCreateMode ? '新建电子病历' : '修改电子病历' }}</div>
    </div>
    
    <div class="form-content">
      <div class="form-row">
        <div class="form-group">
          <label>病历id：</label>
          <input 
            type="text" 
            v-model="formData.recordId"
            class="form-input"
            :disabled="!isCreateMode"
          />
        </div>
        
        <div class="form-group">
          <label>病人id：</label>
          <input 
            type="text" 
            v-model="formData.patientId"
            class="form-input"
            :disabled="!isCreateMode"
          />
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label>姓名：</label>
          <input 
            type="text" 
            v-model="formData.name"
            class="form-input"
          />
        </div>
        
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
        <div class="form-group full-width">
          <label>诊断信息：</label>
          <textarea 
            v-model="formData.diagnosis"
            class="form-textarea"
            placeholder="请输入诊断信息"
            rows="5"
          ></textarea>
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group full-width">
          <label>治疗方案：</label>
          <textarea 
            v-model="formData.treatmentPlan"
            class="form-textarea"
            placeholder="请输入治疗方案"
            rows="5"
          ></textarea>
        </div>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label>创建时间：</label>
          <input 
            type="text" 
            v-model="formData.createTime"
            class="form-input"
            disabled
          />
        </div>
        
        <div class="form-group">
          <label>更新时间：</label>
          <input 
            type="text" 
            v-model="formData.updateTime"
            class="form-input"
            disabled
          />
        </div>
      </div>
    
      <div class="form-actions">
        <button class="action-btn save-btn" @click="handleSubmit">
          {{ isCreateMode ? '新建电子病历' : '修改电子病历' }}
        </button>
        <button class="action-btn cancel-btn" @click="handleCancel">取消</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, watch } from 'vue'
import type { MedicalRecordFormData } from '@/types/medical-record'
import axios from 'axios';

export default defineComponent({
  name: 'MedicalRecordForm',
  props: {
    record: {
      type: Object as () => MedicalRecordFormData | null,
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
    const createEmptyForm = (): MedicalRecordFormData => ({
      recordId: '',
      patientId: '',
      name: '',
      gender: '',
      age: '',
      diagnosis: '',
      treatmentPlan: '',
      createTime: '',
      updateTime: ''
    })
    // 表单数据
    const formData = reactive<MedicalRecordFormData>(createEmptyForm());

    // 是否为创建模式
    const isCreateMode = computed(() => props.mode === 'create')
    
    // 当props.record变化时，更新表单数据
    watch(() => props.record, (newValue) => {
      if (newValue) {
        Object.assign(formData, newValue);
      } else {
        // 重置表单
        Object.assign(formData, createEmptyForm());
      }
    }, { immediate: true, deep: true });
    
    // 提交表单
    const handleSubmit = () => {
      // 表单验证
      if (!formData.patientId) {
        alert('请输入病人ID')
        return
      }
      
      if (!formData.name) {
        alert('请输入患者姓名')
        return
      }

      if (!formData.diagnosis) {
        alert('请输入诊断信息')
        return
      }
      
      if (!formData.treatmentPlan) {
        alert('请输入治疗方案')
        return
      }
      
      // 根据模式提交表单
      if (isCreateMode.value) {
        emit('save', formData)
      } else {
        emit('update', formData)
      }
    }
    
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
.medical-record-form {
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