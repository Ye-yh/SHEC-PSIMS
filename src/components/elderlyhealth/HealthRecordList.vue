<template>
  <div class="health-record-list">
    <div class="list-header">
      <div class="header-title">{{ patientName }}的健康档案记录</div>
      <div class="header-actions">
        <button class="action-btn create-btn" @click="handleCreate">新建档案</button>
      </div>
    </div>
    
    <div class="list-content">
      <table class="list-table">
        <thead>
          <tr>
            <th>档案ID</th>
            <th>状态</th>
            <th>创建日期</th>
            <th>更新日期</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in records" :key="record.healthRecordId">
            <td>{{ record.healthRecordId }}</td>
            <td>{{ record.status }}</td>
            <td>{{ formatDate(record.createDate) }}</td>
            <td>{{ formatDate(record.updateDate) }}</td>
            <td class="actions-cell">
              <button class="action-btn view-btn" @click="handleView(record)">查看</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import type { HealthRecordFormData } from '@/types/health-record'

export default defineComponent({
  name: 'HealthRecordList',
  props: {
    records: {
      type: Array as () => HealthRecordFormData[],
      required: true
    }
  },
  emits: ['view-detail', 'create-new'],
  setup(props, { emit }) {
    // 获取患者姓名（假设所有记录属于同一个患者）
    const patientName = computed(() => {
      return props.records.length > 0 ? props.records[0].name : '患者'
    })
    
    // 格式化日期
    const formatDate = (dateString: string) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString()
    }
    
    // 查看详情
    const handleView = (record: HealthRecordFormData) => {
      emit('view-detail', record)
    }
    
    // 创建新档案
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
.health-record-list {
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
.list-table td:nth-child(2) {
  width: 120px;
}

.actions-cell {
  display: flex;
  gap: 5px;
}
</style>