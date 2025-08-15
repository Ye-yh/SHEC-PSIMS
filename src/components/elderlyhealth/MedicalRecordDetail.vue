<template>
  <div class="medical-record-detail">
    <div class="detail-header">
      <div class="header-title">病人电子病历</div>
      <div class="header-actions">
        <button class="action-btn back-btn" @click="handleBack">返回列表</button>
        <!-- 仅在医生模式下显示的按钮 -->
        <button v-if="mode === 'doctor'"
          class="action-btn edit-btn" 
          @click="handleEdit">修改</button>
        <button v-if="mode === 'doctor'"
          class="action-btn delete-btn" 
          @click="handleDelete">删除</button>
        <button v-if="mode === 'doctor'"
          class="action-btn cancel-btn" 
          @click="handleCancel">取消</button>
      </div>
    </div>
    
    <div class="detail-content">
      <table class="detail-table">
        <tr>
          <td class="label-cell">病历id</td>
          <td class="value-cell">{{ record.recordId }}</td>
        </tr>
        <tr>
          <td class="label-cell">病人id</td>
          <td class="value-cell">{{ record.patientId }}</td>
        </tr>
        <tr>
          <td class="label-cell">姓名</td>
          <td class="value-cell">{{ record.name }}</td>
        </tr>
        <tr>
          <td class="label-cell">性别</td>
          <td class="value-cell">{{ record.gender }}</td>
        </tr>
        <tr>
          <td class="label-cell">年龄</td>
          <td class="value-cell">{{ record.age }}</td>
        </tr>
        <tr>
          <td class="label-cell">诊断信息</td>
          <td class="value-cell diagnosis-cell">
            <pre>{{ record.diagnosis }}</pre>
          </td>
        </tr>
        <tr>
          <td class="label-cell">治疗方案</td>
          <td class="value-cell treatmentPlan-cell">
            <pre>{{ record.treatmentPlan }}</pre>
          </td>
        </tr>
        <tr>
          <td class="label-cell">创建时间</td>
          <td class="value-cell">{{ record.createTime }}</td>
        </tr>
        <tr>
          <td class="label-cell">更新时间</td>
          <td class="value-cell">{{ record.updateTime }}</td>
        </tr>
      </table>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'MedicalRecordDetail',
  props: {
    record: {
      type: Object,
      required: true,
    },
    // 添加mode属性
    mode: {
      type: String,
      default: 'doctor' // 不同用户视图渲染不同按钮，默认doctor
    }
  },
  emits: ['edit', 'delete', 'cancel', 'back-to-list'],
  setup(props, { emit }) {
    // 处理编辑
    const handleEdit = () => {
      emit('edit', props.record)
    }
    
    // 处理删除
    const handleDelete = () => {
      emit('delete', props.record)
    }

    // 处理取消
    const handleCancel = () => {
      emit('cancel')
    }

    // 返回列表
    const handleBack = () => {
      emit('back-to-list')
    }
    
    return {
      handleEdit,
      handleDelete,
      handleCancel,
      handleBack
    }
  }
})
</script>

<style scoped>
.medical-record-detail {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  border: none;
}

.edit-btn {
  background-color: #52c41a;
  color: white;
}

.delete-btn {
  background-color: #ff4d4f;
  color: white;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #333;
}

.cancel-btn:hover {
  background-color: #e0e0e0;
}

.back-btn {
  background-color: #8c8c8c;
  color: white;
}

.detail-content {
  width: 100%;
  overflow-x: auto;
}

.detail-table {
  width: 100%;
  border-collapse: collapse;
}

.detail-table tr {
  border-bottom: 1px solid #f0f0f0;
}

.detail-table td {
  padding: 12px 8px;
}

.label-cell {
  width: 100px;
  font-weight: 500;
  color: #333;
  vertical-align: top;
}

.value-cell {
  color: #333;
}

.diagnosis-cell, .treatmentPlan-cell {
  min-height: 80px;
  max-width: 600px;
  vertical-align: top;
}

.diagnosis-cell pre, .treatmentPlan-cell pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
}
</style>