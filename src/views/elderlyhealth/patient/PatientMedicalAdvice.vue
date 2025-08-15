<template>
  <div class="patient-medical-advice">
    <TheHeader />
    
    <div class="main-container">
      <PatientSidebar :active-menu="'medical-advice'" />
      
      <div class="content-area">
        <div class="page-title">我的医嘱信息</div>
        
        <div class="advice-container">
          <div v-if="currentView === 'list'">
            <div class="section-header">
              <h3>医嘱信息列表</h3>
            </div>
            
            <div v-if="messages.length > 0" class="message-list">
              <div 
                v-for="message in messages" 
                :key="message.messageId" 
                class="message-item"
                :class="{ 'unread': message.status === '未读' }"
                @click="viewAdviceDetail(message)"
              >
                <div class="message-header">
                  <div class="doctor-info">
                    <div class="doctor-name">医生ID: {{ message.doctorId }}</div>
                    <div class="send-time">发送时间: {{ formatDateTime(message.sendTime) }}</div>
                  </div>
                  <div class="message-status" :class="message.status === '未读' ? 'unread' : 'read'">
                    {{ message.status }}
                  </div>
                </div>
                
                <div class="prescription-id">
                  医嘱ID: {{ message.prescriptionId }}
                </div>
              </div>
            </div>
            
            <div v-else class="empty-state">
              <p>暂无医嘱信息</p>
            </div>
          </div>
          
          <div v-else-if="currentView === 'detail' && currentAdvice">
            <MedicalAdviceDetail
              :advice="currentAdvice"
              mode="patient"
              @back-to-list="showMessageList"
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
import MedicalAdviceDetail from '@/components/elderlyhealth/MedicalAdviceDetail.vue'
import type { MedicalMessage } from '@/types/medical-message'
import type { MedicalAdvice } from '@/types/medical-advice'
import axios from 'axios'

export default defineComponent({
  name: 'PatientMedicalAdvice',
  components: {
    TheHeader,
    PatientSidebar,
    MedicalAdviceDetail
  },
  setup() {
    const currentPatientId = ref(11) // 实际应用中从登录信息获取
    const messages = ref<MedicalMessage[]>([])
    const currentView = ref<'list' | 'detail'>('list')
    const currentAdvice = ref<MedicalAdvice | null>(null)

    // 获取病人的医嘱信息
    const fetchMessages = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/medical-messages?patientId=${currentPatientId.value}`
        )
        
        if (response.data.code === 200 && response.data.data) {
          messages.value = response.data.data
        } else {
          console.warn('获取医嘱信息失败:', response.data.msg)
        }
      } catch (error) {
        console.error('获取医嘱信息失败:', error)
        alert('无法加载医嘱信息，请稍后再试')
      }
    }

    // 标记消息为已读
    const markMessagesAsRead = async () => {
      const unreadMessages = messages.value.filter(msg => msg.status === '未读');
      
      if (unreadMessages.length > 0) {
        try {
          // 对每条未读消息调用标记为已读API
          for (const message of unreadMessages) {
            await axios.put(
              `http://localhost:8080/medical-messages/${message.messageId}/read`
            );
          }
          
          // 更新本地状态
          messages.value = messages.value.map(msg => {
            if (msg.status === '未读') {
              return { ...msg, status: '已读' };
            }
            return msg;
          });
        } catch (error) {
          console.error('标记消息为已读失败:', error);
        }
      }
    }

    onMounted(fetchMessages)

    // 查看医嘱详情
    const viewAdviceDetail = async (message: MedicalMessage) => {
      try {
        // 标记当前消息为已读
        if (message.status === '未读') {
          try {
            await axios.put(
              `http://localhost:8080/medical-messages/${message.messageId}/read`
            );
            // 更新本地状态
            message.status = '已读';
            // 更新messages数组中该消息的状态
            const index = messages.value.findIndex(m => m.messageId === message.messageId);
            if (index !== -1) {
              messages.value[index].status = '已读';
            }
          } catch (error) {
            console.error('标记消息为已读失败:', error);
          }
        }
        // 调用医嘱详情接口
        const response = await axios.get(
          `http://localhost:8080/prescriptions/detail/${message.prescriptionId}?patientId=${currentPatientId.value}`
        );
    
        if (response.data.code === 200 && response.data.data) {
          // 添加消息状态到医嘱详情
          const adviceWithStatus = {
            ...response.data.data,
            sendTime: message.sendTime,
            doctorId: message.doctorId
          };
      
          currentAdvice.value = adviceWithStatus;
          currentView.value = 'detail';
        } else {
          alert('获取医嘱详情失败: ' + response.data.msg);
        }
      } catch (error) {
        console.error('获取医嘱详情失败:', error);
        alert('获取医嘱详情失败，请稍后再试');
      }
    }

    // 返回消息列表
    const showMessageList = () => {
      currentView.value = 'list'
    }

    // 格式化日期时间
    const formatDateTime = (dateString: string) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    return {
      messages,
      currentView,
      currentAdvice,
      viewAdviceDetail,
      showMessageList,
      formatDateTime
    }
  }
})
</script>

<style scoped>
/* 样式保持不变 */
.patient-medical-advice {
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

.advice-container {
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

.message-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.message-item {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 15px;
  background: #fff;
  cursor: pointer;
  transition: all 0.3s;
}

.message-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  border-color: #1890ff;
}

.message-item.unread {
  background-color: #f0f7ff;
  border-left: 4px solid #1890ff;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.doctor-name {
  font-weight: bold;
  font-size: 16px;
  color: #333;
}

.send-time {
  font-size: 14px;
  color: #666;
}

.message-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
}

.message-status.unread {
  background-color: #1890ff;
  color: white;
}

.message-status.read {
  background-color: #f0f0f0;
  color: #666;
}

.prescription-id {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 16px;
}
</style>