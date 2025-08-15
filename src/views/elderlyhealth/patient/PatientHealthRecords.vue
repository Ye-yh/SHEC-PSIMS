<template>
  <div class="patient-health-records">
    <TheHeader />
    
    <div class="main-container">
      <PatientSidebar :active-menu="'health-records'" />
      
      <div class="content-area">
        <div class="page-title">我的健康档案</div>
        
        <div class="records-container">
          <div v-if="currentView === 'list'">
            <div class="section-header">
              <h3>健康档案记录</h3>
            </div>
            
            <div v-if="records.length > 0" class="record-list">
              <div v-for="record in records" :key="record.healthRecordId" 
                   class="record-item" @click="viewRecordDetail(record)">
                <div class="record-info">
                  <p><strong>档案ID:</strong> {{ record.healthRecordId }}</p>
                  <p><strong>状态:</strong> {{ record.status }}</p>
                  <p><strong>创建日期:</strong> {{ formatDate(record.createDate) }}</p>
                </div>
                <div class="record-actions">
                  <button class="view-btn">查看详情</button>
                </div>
              </div>
            </div>
            
            <div v-else class="empty-state">
              <p>暂无健康档案记录</p>
            </div>
          </div>
          
          <div v-else-if="currentView === 'detail' && currentRecord">
            <HealthRecordDetail
              :record="currentRecord"
              mode="patient"
              @back-to-list="showRecordList"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import TheHeader from '@/components/layout/TheHeader.vue'
import PatientSidebar from '@/components/elderlyhealth/PatientSidebar.vue'
import HealthRecordDetail from '@/components/elderlyhealth/HealthRecordDetail.vue'
import type { HealthRecordFormData } from '@/types/health-record'
import axios from 'axios'

export default defineComponent({
  name: 'PatientHealthRecords',
  components: {
    TheHeader,
    PatientSidebar,
    HealthRecordDetail
  },
  setup() {
    const currentPatientId = ref(11) // 实际应用中从登录信息获取
    const records = ref<HealthRecordFormData[]>([])
    const currentView = ref<'list' | 'detail'>('list')
    const currentRecord = ref<HealthRecordFormData | null>(null)

    const fetchRecords = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/health-records/${currentPatientId.value}`
        )
        records.value = response.data.data || []
      } catch (error) {
        console.error('获取健康档案失败:', error)
        alert('无法加载健康档案，请稍后再试')
      }
    }

    onMounted(fetchRecords)

    const viewRecordDetail = (record: HealthRecordFormData) => {
      currentRecord.value = record
      currentView.value = 'detail'
    }

    const showRecordList = () => {
      currentView.value = 'list'
    }

    const formatDate = (dateString: string) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    }

    return {
      records,
      currentView,
      currentRecord,
      viewRecordDetail,
      showRecordList,
      formatDate
    }
  }
})
</script>

<style scoped>
.patient-health-records {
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

.records-container {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.section-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #eee;
  border-radius: 8px;
  background: #f9f9f9;
  cursor: pointer;
  transition: all 0.3s;
}

.record-item:hover {
  background: #e6f7ff;
  border-color: #bae7ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
}

.record-info {
  flex-grow: 1;
}

.record-info p {
  margin: 5px 0;
  color: #333;
}

.record-actions {
  flex-shrink: 0;
}

.view-btn {
  padding: 6px 12px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.view-btn:hover {
  background-color: #40a9ff;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 16px;
}

/* 详情页样式 */
.detail-container {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}
</style>