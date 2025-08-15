<template>
  <div class="patient-emergency-contacts">
    <TheHeader />
    
    <div class="main-container">
      <PatientSidebar :active-menu="'emergency-contacts'" />
      
      <div class="content-area">
        <div class="page-title">紧急联系人</div>
        
        <div class="contacts-container">
          <div v-if="currentView === 'list'">
            <div class="section-header">
              <h3>我的紧急联系人</h3>
              <button class="btn-add" @click="showAddForm">新增联系人</button>
            </div>
            
            <div v-if="contacts.length > 0" class="contact-list">
              <div v-for="contact in contacts" :key="contact.contactId" class="contact-item">
                <div class="contact-info">
                  <p><strong>{{ contact.contactName }}</strong> ({{ contact.relation }})</p>
                  <p>电话: {{ contact.contactPhone }}</p>
                </div>
                <div class="contact-actions">
                  <button class="btn-edit" @click="editContact(contact)">编辑</button>
                  <button class="btn-delete" @click="deleteContact(String(contact.contactId))">删除</button>
                </div>
              </div>
            </div>

            <div v-else class="empty-state">
              <p>暂无紧急联系人</p>
            </div>
          </div>
          
          <div v-else-if="currentView === 'form'">
            <EmergencyContactForm
              :contact="currentContact"
              :mode="formMode"
              @save="saveContact"
              @cancel="cancelForm"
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
import EmergencyContactForm from '@/components/elderlyhealth/EmergencyContactForm.vue'
import type { EmergencyContact } from '@/types/emergency-contact'
import axios from 'axios'

export default defineComponent({
  name: 'PatientEmergencyContacts',
  components: {
    TheHeader,
    PatientSidebar,
    EmergencyContactForm
  },
  setup() {
    const currentPatientId = ref(11) // 从登录信息获取实际ID
    const currentPatientName = ref('当前病人姓名') // 从用户信息获取实际姓名
    const contacts = ref<EmergencyContact[]>([])
    const currentView = ref<'list' | 'form'>('list')
    const formMode = ref<'create' | 'edit'>('create')
    const currentContact = ref<EmergencyContact | null>(null)

    const fetchContacts = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/emergency-contacts/${currentPatientId.value}`
        )
        contacts.value = Array.isArray(response.data.data) 
          ? response.data.data 
          : []
      } catch (error) {
        console.error('获取紧急联系人失败:', error)
      }
    }

    onMounted(fetchContacts)

    const showAddForm = () => {
      currentContact.value = null
      formMode.value = 'create'
      currentView.value = 'form'
    }

    const editContact = (contact: EmergencyContact) => {
      currentContact.value = contact
      formMode.value = 'edit'
      currentView.value = 'form'
    }

    const saveContact = async (contactData: EmergencyContact) => {
      try {
        const payload = {
          ...contactData,
          patientId: currentPatientId.value,
          name: currentPatientName.value
        }

        if (formMode.value === 'create') {
          await axios.post('http://localhost:8080/emergency-contacts', payload)
          alert('创建成功');
        } else {
          await axios.put(
            `http://localhost:8080/emergency-contacts/${contactData.contactId}`,payload)
          alert('更新成功');
        }

        await fetchContacts()
        currentView.value = 'list'
      } catch (error) {
        console.error('保存联系人失败:', error)
        alert('操作失败，请稍后再试')
      }
    }

    const deleteContact = async (contactId: string) => {
      if (!confirm('确定要删除此联系人吗？')) return;
      
      try {
        await axios.delete(`http://localhost:8080/emergency-contacts/${contactId}`);
        await fetchContacts();
      } catch (error) {
        console.error('删除联系人失败:', error);
        alert('删除失败，请稍后再试');
      }
    }

    const cancelForm = () => {
      currentView.value = 'list'
    }

    return {
      contacts,
      currentView,
      formMode,
      currentContact,
      showAddForm,
      editContact,
      saveContact,
      deleteContact,
      cancelForm
    }
  }
})
</script>


<style scoped>
.patient-emergency-contacts {
  width: 100%;
  min-height: 100vh;
  background-color: #f9f9f9;
}

.main-container {
  display: flex;
  padding-top: 73px;
}

.content-area {
  flex-grow: 1;
  margin-left: 230px;
  padding: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 500;
  color: #333;
  margin-bottom: 20px;
}

.contacts-container {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.btn-add {
  padding: 8px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.contact-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.contact-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #eee;
  border-radius: 8px;
  background: #f9f9f9;
}

.contact-info p {
  margin: 5px 0;
}

.contact-actions {
  display: flex;
  gap: 10px;
}

.btn-edit, .btn-delete {
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  border: none;
}

.btn-edit {
  background-color: #52c41a;
  color: white;
}

.btn-delete {
  background-color: #ff4d4f;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}
</style>