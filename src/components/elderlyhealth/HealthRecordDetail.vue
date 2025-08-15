<template>
  <div class="health-record-detail">
    <div class="detail-header">
      <div class="header-title">病人健康档案信息</div>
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
          <td class="label-cell">档案id</td>
          <td class="value-cell">{{ record.healthRecordId }}</td>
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
          <td class="label-cell">出生日期</td>
          <td class="value-cell">{{ record.birthDate }}</td>
        </tr>
        <tr>
          <td class="label-cell">身份证号</td>
          <td class="value-cell">{{ record.idNumber }}</td>
        </tr>
        <tr>
          <td class="label-cell">联系方式</td>
          <td class="value-cell">{{ record.contactNumber }}</td>
        </tr>
        <tr>
          <td class="label-cell">常住地址</td>
          <td class="value-cell">{{ record.address }}</td>
        </tr>
        <tr>
          <td class="label-cell">家族病史</td>
          <td class="value-cell familyMedicalHistory-cell">
            <pre>{{ record.familyMedicalHistory }}</pre>
          </td>
        </tr>
        <tr>
          <td class="label-cell">过敏史</td>
          <td class="value-cell allergyHistory-cell">
            <pre>{{ record.allergyHistory }}</pre>
          </td>
        </tr>
        <tr>
          <td class="label-cell">既往病史</td>
          <td class="value-cell pastMedicalHistory-cell">
            <pre>{{ record.pastMedicalHistory }}</pre>
          </td>
        </tr>
        <tr>
          <td class="label-cell">身高(cm)</td>
          <td class="value-cell">{{ record.height }}</td>
        </tr>
        <tr>
          <td class="label-cell">体重(kg)</td>
          <td class="value-cell">{{ record.weight }}</td>
        </tr>
        <tr>
          <td class="label-cell">血压(mmHg)</td>
          <td class="value-cell">{{ record.bloodPressure }}</td>
        </tr>
        <tr>
          <td class="label-cell">心率(次/分)</td>
          <td class="value-cell">{{ record.heartRate }}</td>
        </tr>
        <tr>
          <td class="label-cell">入院时间</td>
          <td class="value-cell">{{ record.admissionDate }}</td>
        </tr>
        <tr>
          <td class="label-cell">出院时间</td>
          <td class="value-cell">{{ record.dischargeDate }}</td>
        </tr>
        <tr>
          <td class="label-cell">状态</td>
          <td class="value-cell">{{ record.status }}</td>
        </tr>
        <tr>
          <td class="label-cell">创建日期</td>
          <td class="value-cell">{{ record.createDate }}</td>
        </tr>
        <tr>
          <td class="label-cell">更新日期</td>
          <td class="value-cell">{{ record.updateDate }}</td>
        </tr>
      </table>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'HealthRecordDetail',
  props: {
    record: {
      type: Object,
      required: true
    },
    // 添加mode属性
    mode: {
      type: String,
      default: 'doctor' // 不同用户视图渲染不同按钮，默认doctor
    }
  },
  emits: ['edit', 'delete', 'cancel','back-to-list'],
  setup(props, { emit }) {
    // 处理编辑
    const handleEdit = () => {
      emit('edit', props.record)
    }
    
    // 处理删除
    const handleDelete = () => {
      // 传递完整的记录对象
      emit('delete', props.record);
    }
    
    // 处理取消
    const handleCancel = () => {
      emit('cancel')
    }

    // 返回列表
    const handleBack = () => {
      emit('back-to-list');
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
.health-record-detail {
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

.familyMedicalHistory-cell, .allergyHistory-cell, .pastMedicalHistory-cell {
  min-height: 80px;
  max-width: 600px;
  vertical-align: top;
}

.familyMedicalHistory-cell pre, .allergyHistory-cell pre, .pastMedicalHistory-cell pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
}
</style>