<template>
  <div class="medical-advice-list">
    <div class="list-header">
      <div class="header-title">{{ patientName }}的医嘱记录</div>
      <div class="header-actions">
        <button class="action-btn create-btn" @click="handleCreate">新建医嘱</button>
      </div>
    </div>
    
    <div class="list-content">
      <table class="list-table">
        <thead>
          <tr>
            <th>医嘱ID</th>
            <th>开始日期</th>
            <th>结束日期</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="advice in advices" :key="advice.prescriptionId">
            <td>{{ advice.prescriptionId }}</td>
            <td>{{ formatDate(advice.startDate) }}</td>
            <td>{{ formatDate(advice.endDate) }}</td>
            <td class="actions-cell">
              <button class="action-btn view-btn" @click="handleView(advice)">查看</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script lang="ts">
import type { MedicalAdvice } from '@/types/medical-advice'
import { defineComponent, computed } from 'vue'

export default defineComponent({
  name: 'MedicalAdviceList',
  props: {
    advices: {
      type: Array as () => MedicalAdvice[],
      required: true
    }
  },
  emits: ['view-detail', 'create-new'],
  setup(props, { emit }) {
    // 获取患者姓名
    const patientName = computed(() => {
      return props.advices.length > 0 ? props.advices[0].name : '患者'
    })
    
    // 格式化日期
    const formatDate = (dateString: string) => {
      if (!dateString) return ''
      return new Date(dateString).toLocaleDateString()
    }
    
    // 查看详情
    const handleView = (advice: MedicalAdvice) => {
      emit('view-detail', advice)
    }
    
    // 创建新医嘱
    const handleCreate = () => {
      emit('create-new')
    }
    
    return {
      patientName,
      formatDate,
      handleView,
      handleCreate
    }
  }
})
</script>

<style scoped>
.medical-advice-list {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.list-header {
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

.create-btn {
  background-color: #1890ff;
  color: white;
}

.view-btn {
  background-color: #52c41a;
  color: white;
}

.list-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #f0f0f0;
}

.list-table th, .list-table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.list-table th {
  background-color: #fafafa;
  font-weight: 500;
}

.list-table th:nth-child(2),
.list-table td:nth-child(2),
.list-table th:nth-child(3),
.list-table td:nth-child(3) {
  width: 150px;
}

.actions-cell {
  display: flex;
  gap: 5px;
}
</style>