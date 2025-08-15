<template>
  <div class="emergency-contact-form">
    <div class="form-header">
      <div class="header-title">{{ isCreateMode ? '新增紧急联系人' : '编辑紧急联系人' }}</div>
    </div>
    
    <div class="form-content">
      <div class="form-group">
        <label>姓名：</label>
        <input type="text" v-model="formData.contactName" class="form-input">
      </div>
      
      <div class="form-group">
        <label>关系：</label>
        <input type="text" v-model="formData.relation" class="form-input">
      </div>
      
      <div class="form-group">
        <label>联系电话：</label>
        <input type="text" v-model="formData.contactPhone" class="form-input">
      </div>
      
      <div class="form-actions">
        <button class="action-btn save-btn" @click="handleSubmit">保存</button>
        <button class="action-btn cancel-btn" @click="handleCancel">取消</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive, computed, watch } from 'vue'
import type { EmergencyContact } from '@/types/emergency-contact'

export default defineComponent({
  name: 'EmergencyContactForm',
  props: {
    contact: {
      type: Object as () => EmergencyContact | null,
      default: null
    },
    mode: {
      type: String as () => 'create' | 'edit',
      default: 'create'
    }
  },
  emits: ['save', 'cancel'],
  setup(props, { emit }) {
    const formData = reactive({
      contactId: '',
      contactName: '',
      relation: '',
      contactPhone: ''
    })

    const isCreateMode = computed(() => props.mode === 'create')

    watch(() => props.contact, (newValue) => {
      if (newValue) {
        Object.assign(formData, newValue)
      } else {
        formData.contactId = ''
        formData.contactName = ''
        formData.relation = ''
        formData.contactPhone = ''
      }
    }, { immediate: true })

    const handleSubmit = () => {
      if (!formData.contactName || !formData.relation || !formData.contactPhone) {
        alert('请填写完整信息')
        return
      }
      emit('save', { ...formData })
    }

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
.emergency-contact-form {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 20px;
  max-width: 500px;
  margin: 0 auto;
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
  text-align: center;
}

.form-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 8px;
  color: #333;
  font-size: 14px;
  font-weight: 500;
}

.form-input {
  height: 40px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding: 0 12px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-input:focus {
  border-color: #1890ff;
  outline: none;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.action-btn {
  padding: 8px 24px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  border: none;
  transition: all 0.3s;
}

.save-btn {
  background-color: #1890ff;
  color: white;
}

.save-btn:hover {
  background-color: #40a9ff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
}

.cancel-btn {
  background-color: #f5f5f5;
  color: #595959;
  border: 1px solid #d9d9d9;
}

.cancel-btn:hover {
  background-color: #e8e8e8;
}

@media (max-width: 576px) {
  .emergency-contact-form {
    padding: 15px;
  }
  
  .action-btn {
    padding: 8px 16px;
  }
}
</style>