<!-- filepath: e:\vuework\SHEC-PSIMS\SHEC-PSIMS\src\components\elderlyhealth\MedicalAdviceDetail.vue -->
<template>
  <div class="medical-advice-detail">
    <div class="detail-header">
      <div class="header-title">病人医嘱信息</div>
      <div class="header-actions">
        <button class="action-btn back-btn" @click="handleBack">返回列表</button>
        <!-- 仅在医生模式下显示的按钮 -->
        <button v-if="mode === 'doctor'"
          class="action-btn edit-btn" 
          @click="handleEdit">修改医嘱</button>
        <button v-if="mode === 'doctor'"
          class="action-btn delete-btn" 
          @click="handleDelete">删除医嘱</button>
        <button v-if="mode === 'doctor'"
          class="action-btn send-btn" 
          @click="handleSend">发送医嘱</button>
        <button v-if="mode === 'doctor'"
          class="action-btn cancel-btn" 
          @click="handleCancel">取消</button> 
      </div>
    </div>
    
    <div class="detail-content">
      <table class="detail-table">
        <tr>
          <td class="label-cell">医嘱id</td>
          <td class="value-cell">{{ advice.prescriptionId }}</td>
        </tr>
        <tr>
          <td class="label-cell">病人id</td>
          <td class="value-cell">{{ advice.patientId }}</td>
        </tr>
        <tr>
          <td class="label-cell">病历id</td>
          <td class="value-cell">{{ advice.recordId }}</td>
        </tr>
        <tr>
          <td class="label-cell">姓名</td>
          <td class="value-cell">{{ advice.name }}</td>
        </tr>
        <tr>
          <td class="label-cell">用药说明</td>
          <td class="value-cell medicationInfo-cell">
            <pre>{{ advice.medicationInfo }}</pre>
          </td>
        </tr>
        <tr>
          <td class="label-cell">其余备注</td>
          <td class="value-cell note-cell">
            <pre>{{ advice.note }}</pre>
          </td>
        </tr>
        <tr>
          <td class="label-cell">开始日期</td>
          <td class="value-cell">{{ advice.startDate }}</td>
        </tr>
        <tr>
          <td class="label-cell">结束日期</td>
          <td class="value-cell">{{ advice.endDate }}</td>
        </tr>
        <tr>
          <td class="label-cell">创建时间</td>
          <td class="value-cell">{{ advice.createTime }}</td>
        </tr>
        <tr>
          <td class="label-cell">更新时间</td>
          <td class="value-cell">{{ advice.updateTime }}</td>
        </tr>
        <tr v-if="mode === 'doctor' && advice.sent !== undefined">
          <td class="label-cell">发送状态</td>
          <td class="value-cell">{{ advice.sent ? '已发送' : '未发送' }}</td>
        </tr>
        <tr v-if="mode === 'doctor' && advice.sendTime">
          <td class="label-cell">发送时间</td>
          <td class="value-cell">{{ formatDate(advice.sendTime) }}</td>
        </tr>
      </table>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'MedicalAdviceDetail',
  props: {
    advice: {
      type: Object,
      required: true
    },
    // 添加mode属性
    mode: {
      type: String,
      default: 'doctor' // 不同用户视图渲染不同按钮，默认doctor
    }
  },
  emits: ['edit', 'delete', 'send', 'cancel', 'back-to-list'],
  setup(props, { emit }) {
    // 格式化日期
    const formatDate = (dateString: string | Date) => {
      if (!dateString) return '';
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    // 处理编辑
    const handleEdit = () => {
      emit('edit', props.advice)
    }
    
    // 处理删除
    const handleDelete = () => {
      emit('delete', props.advice.prescriptionId)
    }
    
    // 处理发送
    const handleSend = () => {
      emit('send', props.advice.prescriptionId)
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
      formatDate,
      handleEdit,
      handleDelete,
      handleSend,
      handleCancel,
      handleBack
    }
  }
})
</script>

<style scoped>
.medical-advice-detail {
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

.send-btn {
  background-color: #1890ff;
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

.medicationInfo-cell, .note-cell {
  min-height: 80px;
  max-width: 600px;
  vertical-align: top;
}

.medicationInfo-cell pre, .note-cell pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
}
</style>