<template>
  <div class="patient-electronic-medical-records">
    <TheHeader />
    
    <div class="main-container">
      <PatientSidebar :active-menu="'electronic-medical-records'" />
      
      <div class="content-area">
        <div class="page-title">我的电子病历</div>
        
        <div class="records-container">
          <div v-if="currentView === 'list'">
            <div class="section-header">
              <h3>电子病历记录</h3>
            </div>
            
            <div v-if="records.length > 0" class="record-list">
              <div v-for="record in records" :key="record.recordId" 
                   class="record-item" @click="viewRecordDetail(record)">
                <div class="record-info">
                  <p><strong>病历ID:</strong> {{ record.recordId }}</p>
                  <p><strong>创建时间:</strong> {{ formatDate(record.createTime) }}</p>
                  <p><strong>最后更新时间:</strong> {{ formatDate(record.updateTime) }}</p>
                </div>
                <div class="record-actions">
                  <button class="view-btn">查看详情</button>
                </div>
              </div>
            </div>
            
            <div v-else class="empty-state">
              <p>暂无电子病历记录</p>
            </div>
          </div>
          
          <div v-else-if="currentView === 'detail' && currentRecord">
            <MedicalRecordDetail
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
import MedicalRecordDetail from '@/components/elderlyhealth/MedicalRecordDetail.vue'
import type { MedicalRecordFormData } from '@/types/medical-record'
import axios from 'axios'

export default defineComponent({
  name: 'PatientElectronicMedicalRecords',
  components: {
    TheHeader,
    PatientSidebar,
    MedicalRecordDetail
  },
  setup() {
    const currentPatientId = ref(11) // 实际应用中从登录信息获取
    const records = ref<MedicalRecordFormData[]>([])
    const currentView = ref<'list' | 'detail'>('list')
    const currentRecord = ref<MedicalRecordFormData | null>(null)

    // 获取电子病历记录
    const fetchMedicalRecords = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/medical-records/${currentPatientId.value}`
        )
        if (response.data.code === 200 && response.data.data) {
          records.value = response.data.data.map((record: any) => ({
            recordId: record.recordId?.toString() || '',
            patientId: record.patientId?.toString() || '',
            name: record.name || '',
            gender: record.gender || '',
            age: record.age?.toString() || '',
            diagnosis: record.diagnosis || '',
            treatmentPlan: record.treatmentPlan || '',
            createTime: record.createTime || '',
            updateTime: record.updateTime || ''
          }))
        } else {
          console.warn('API返回数据为空')
        }
      } catch (error) {
        console.error('获取电子病历失败:', error)
        alert('无法加载电子病历，请稍后再试')
      }
    }

    onMounted(fetchMedicalRecords)

    // 查看病历详情
    const viewRecordDetail = (record: MedicalRecordFormData) => {
      currentRecord.value = record
      currentView.value = 'detail'
    }

    // 返回列表视图
    const showRecordList = () => {
      currentView.value = 'list'
    }

    // 格式化日期
    const formatDate = (dateString: string) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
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
.patient-electronic-medical-records {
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
</style>