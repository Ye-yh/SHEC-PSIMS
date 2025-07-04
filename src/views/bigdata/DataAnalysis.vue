<template>
  <div class="dashboard">
    <TheHeader />
    
    <div class="main-container">
      <TheSidebar @menuChange="handleMenuChange" />
      
      <div class="content-area">
        <!-- 统计卡片，现在使用后端提供的统计数据 -->
        <StatsCards 
          :totalPatients="dashboardStats.totalPatients"
          :newPatients="dashboardStats.newPatients"
          :totalDoctors="dashboardStats.totalDoctors"
          :avgVisits="dashboardStats.avgVisits"
        />
        
        <div class="period-selector">
          <label>统计周期：</label>
          <select v-model="selectedPeriod" @change="fetchStatisticsData" class="period-select">
            <option value="week">过去一周</option>
            <option value="month">过去一个月</option>
            <option value="year">过去一年</option>
          </select>
        </div>
        
        <div v-if="loading" class="loading-container">
          <div class="loading-spinner"></div>
          <span>加载数据中...</span>
        </div>
        
        <div v-else-if="error" class="error-container">
          <div class="error-icon">!</div>
          <div class="error-message">{{ errorMessage }}</div>
          <button @click="fetchStatisticsData" class="retry-button">重试</button>
        </div>
        
        <div v-else class="charts-container">
          <ColumnChart 
            title="每日就诊人数柱状图" 
            :chartData="dailyVisitData" 
            class="chart" />
          <PieChart 
            title="各科室患者数量分布图" 
            :chartData="departmentData" 
            class="chart" />
        </div>

        <!-- 成本效益分析组件 -->
        <CostBenefitAnalysis title="医疗成本效益分析" />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive, ref, onMounted } from 'vue'
import TheHeader from '@/components/layout/TheHeader.vue'
import TheSidebar from '@/components/layout/TheSidebar.vue'
import StatsCards from '@/components/bigdata/dashboard/StatsCards.vue'
import ColumnChart from '@/components/bigdata/charts/ColumnChart.vue'
import PieChart from '@/components/bigdata/charts/PieChart.vue'
import CostBenefitAnalysis from '@/components/bigdata/charts/CostBenefitAnalysis.vue'
import { getStatisticsData } from '@/api/bigdata/statistics'

export default defineComponent({
  name: 'DataAnalysis',
  components: {
    TheHeader,
    TheSidebar,
    StatsCards,
    ColumnChart,
    PieChart,
    CostBenefitAnalysis
  },
  setup() {
    // 状态管理
    const selectedPeriod = ref('week');
    const loading = ref(false);
    const error = ref(false);
    const errorMessage = ref('');
    
    // 仪表盘统计数据
    const dashboardStats = reactive({
      totalPatients: 0,
      newPatients: 0,
      totalDoctors: 0,
      avgVisits: 0
    });
    
    // 图表数据
    const dailyVisitData = reactive({
      categories: [] as string[],
      series: [
        {
          name: '就诊人数',
          data: [] as number[]
        }
      ]
    });
    
    const departmentData = reactive({
      series: [] as {name: string, value: number}[]
    });
    
   // 从后端获取数据
    const fetchStatisticsData = async () => {
      loading.value = true;
      error.value = false;
      
      try {
        const response = await getStatisticsData(selectedPeriod.value);
        console.log('统计数据响应:', response);
        
        // 修正：axios 响应的实际数据在 response.data 中
        const responseData = response.data;
        
        // 确保有数据并且格式正确
        if (responseData.code === 0 && responseData.data) {
          // 处理每日就诊数据
          if (responseData.data.dailyVisits && responseData.data.dailyVisits.length > 0) {
            // 提取天和数量
            const days = responseData.data.dailyVisits.map((item: any) => item.day);
            const counts = responseData.data.dailyVisits.map((item: any) => Number(item.count));
            
            // 更新图表数据
            dailyVisitData.categories = days;
            dailyVisitData.series[0].data = counts;
          } else {
            // 没有每日数据时设置默认值
            dailyVisitData.categories = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
            dailyVisitData.series[0].data = [0, 0, 0, 0, 0, 0, 0];
          }
          
          // 处理科室分布数据
          if (responseData.data.departmentStats && responseData.data.departmentStats.length > 0) {
            // 将后端数据转换为图表所需格式
            departmentData.series = responseData.data.departmentStats.map((item: any) => ({
              name: item.name,
              value: Number(item.value)
            }));
          } else {
            // 没有科室数据时设置默认值
            departmentData.series = [];
          }
          
          // 更新仪表盘统计数据
          if (responseData.data.stats) {
            dashboardStats.totalPatients = responseData.data.stats.totalPatients || 0;
            dashboardStats.newPatients = responseData.data.stats.newPatients || 0;
            dashboardStats.totalDoctors = responseData.data.stats.totalDoctors || 0;
            dashboardStats.avgVisits = responseData.data.stats.avgVisits || 0;
          }
        } else {
          throw new Error(responseData.message || '获取统计数据失败');
        }
      } catch (err: any) {
        console.error('获取统计数据失败:', err);
        error.value = true;
        errorMessage.value = err.message || '获取数据失败，请重试';
      } finally {
        loading.value = false;
      }
    };
    
    const handleMenuChange = (menu: any) => {
      console.log('Selected menu:', menu);
      // 这里可以处理菜单切换逻辑
    };
    
    // 组件挂载时获取数据
    onMounted(() => {
      fetchStatisticsData();
    });
    
    return {
      dailyVisitData,
      departmentData,
      dashboardStats,
      handleMenuChange,
      selectedPeriod,
      fetchStatisticsData,
      loading,
      error,
      errorMessage
    };
  }
});
</script>


<style scoped>
.dashboard {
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

.period-selector {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.period-select {
  margin-left: 10px;
  padding: 6px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #fff;
  color: #606266;
}

.charts-container {
  display: flex;
  gap: 20px;
  margin-top: 20px;
}

.chart {
  flex: 1;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 20px;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top-color: #1890ff;
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 错误状态样式 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #f5222d;
}

.error-icon {
  font-size: 24px;
  height: 40px;
  width: 40px;
  line-height: 40px;
  border-radius: 50%;
  background-color: #fff2f0;
  text-align: center;
  margin-bottom: 16px;
}

.error-message {
  color: #666;
  margin-bottom: 16px;
}

.retry-button {
  padding: 6px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.retry-button:hover {
  background-color: #40a9ff;
}

@media (max-width: 1200px) {
  .charts-container {
    flex-direction: column;
  }
}
</style>