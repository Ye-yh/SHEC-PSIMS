<template>
  <div class="cost-benefit-card">
    <div class="card-header">
      <h3 class="card-title">{{ title }}</h3>
      <div class="card-actions">
        <select v-model="selectedPeriod" class="period-select" @change="handlePeriodChange">
          <option value="month">本月</option>
          <option value="quarter">本季度</option>
          <option value="year">本年度</option>
        </select>
      </div>
    </div>
    
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <div class="loading-text">加载中...</div>
    </div>

    <div v-else-if="error" class="error-container">
      <div class="error-icon">!</div>
      <div class="error-message">{{ errorMessage }}</div>
      <button @click="fetchFinancialData" class="retry-button">重试</button>
    </div>
    
    <div v-else class="card-content">
      <!-- 核心指标 -->
      <div class="key-metrics">
        <div class="metric-item">
          <div class="metric-value">{{ formattedROI }}</div>
          <div class="metric-label">投资回报率</div>
        </div>
        
        <div class="metric-item">
          <div class="metric-value">{{ formatCurrency(totalRevenue) }}</div>
          <div class="metric-label">总收入</div>
        </div>
        
        <div class="metric-item">
          <div class="metric-value">{{ formatCurrency(totalCost) }}</div>
          <div class="metric-label">总成本</div>
        </div>
      </div>
      
      <!-- 图表 -->
      <div class="chart-container" ref="chartContainer"></div>
      
      <!-- 成本细分 -->
      <div class="cost-breakdown">
        <h4 class="breakdown-title">成本细分</h4>
        <div class="breakdown-items">
          <div 
            v-for="(item, index) in costBreakdown" 
            :key="index" 
            class="breakdown-item"
          >
            <div class="item-name">
              <span 
                class="color-dot" 
                :style="{ backgroundColor: item.colorCode || costColors[index % costColors.length] }"
              ></span>
              {{ item.name }}
            </div>
            <div class="item-value">{{ formatCurrency(item.value) }}</div>
            <div class="item-percent">{{ ((item.value / totalCost) * 100).toFixed(1) }}%</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, computed, onBeforeUnmount, nextTick, watch } from 'vue';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { 
  GridComponent, 
  TooltipComponent,
  LegendComponent,
  TitleComponent
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { getFinancialSummary } from '@/api/bigdata/finance';

// 注册必需的组件
echarts.use([
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  BarChart,
  CanvasRenderer
]);

export default defineComponent({
  name: 'CostBenefitAnalysis',
  props: {
    title: {
      type: String,
      default: '成本效益分析'
    }
  },
  setup() {
    const chartContainer = ref<HTMLElement | null>(null);
    let chart: echarts.ECharts | null = null;
    
    const selectedPeriod = ref('month');
    const loading = ref(false);
    const error = ref(false);
    const errorMessage = ref('');
    
    // 财务数据
    const totalRevenue = ref(0);
    const totalCost = ref(0);
    const costBreakdown = ref<Array<{name: string, value: number, colorCode?: string}>>([]);
    const monthlyData = ref<Array<{month: string, revenue: number, cost: number}>>([]);
    
    // 计算ROI
    const roi = computed(() => {
      if (totalCost.value === 0) return 0;
      return ((totalRevenue.value - totalCost.value) / totalCost.value) * 100;
    });
    
    const formattedROI = computed(() => `${roi.value.toFixed(1)}%`);
    
    // 基础图表颜色
    const costColors = ['#5470c6', '#91cc75', '#fac858', '#ee6666'];
    
    // 格式化货币
    const formatCurrency = (value: number) => {
      return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value);
    };
    // 添加周期变化处理函数
    const handlePeriodChange = () => {
      console.log('周期切换为:', selectedPeriod.value);
      
      // 先设置加载状态
      loading.value = true;
      
      // 获取数据
      fetchFinancialData()
        .catch(() => {})  // 错误已在 fetchFinancialData 中处理
        .finally(() => {
          // 无论成功失败，都尝试重新渲染图表
          nextTick(() => {
            // 确保DOM更新后再操作
            forceReinitChart();
          });
        });
    };

    // 强制重新初始化图表
    const forceReinitChart = () => {
      console.log('强制重新初始化图表');
      
      // 确保销毁旧实例
      if (chart) {
        try {
          chart.dispose();
        } catch (e) {
          console.error('销毁图表失败:', e);
        }
        chart = null;
      }
      
      // 稍微延迟初始化，确保 DOM 已更新
      setTimeout(() => {
        if (!chartContainer.value) {
          console.error('图表容器不存在');
          return;
        }
        
        try {
          // 创建新图表实例
          chart = echarts.init(chartContainer.value);
          console.log('图表重新初始化成功');
          
          // 更新图表数据
          updateChart();
          
          // 额外的保险措施 - 重设尺寸
          setTimeout(() => {
            if (chart) chart.resize();
          }, 50);
        } catch (e) {
          console.error('重新初始化图表失败:', e);
        }
      }, 100);
    };
    // 获取财务数据
    const fetchFinancialData = async () => {
      loading.value = true;
      error.value = false;
      
      try {
        const response = await getFinancialSummary(selectedPeriod.value);
        console.log('API响应:', response);
        
        // 处理API响应
        const res = response.data;
        
        // 判断请求是否成功
        if (res.code === 0 && res.data) {
          // 更新财务数据
          totalRevenue.value = Number(res.data.totalRevenue || 0);
          totalCost.value = Number(res.data.totalCost || 0);
          
          // 更新成本细分，确保数据存在
          costBreakdown.value = Array.isArray(res.data.costBreakdown) ? 
            res.data.costBreakdown.map((item: any) => ({
              name: item.name || '',
              value: Number(item.value || 0),
              colorCode: item.colorCode || ''
            })) : [];
          
          // 更新月度趋势数据，确保数据存在
          monthlyData.value = Array.isArray(res.data.trends) ? 
            res.data.trends.map((item: any) => ({
              month: item.month || '',
              revenue: Number(item.revenue || 0),
              cost: Number(item.cost || 0)
            })) : [];
          
          console.log('图表数据已更新:', monthlyData.value);
          
          // 确保数据加载后再更新图表
          nextTick(() => {
            if (!chart && chartContainer.value) {
              initChart();
            } else if (chart) {
              updateChart();
            }
          });
        } else {
          throw new Error(res.message || '获取数据失败');
        }
      } catch (err: any) {
        console.error('获取财务数据失败:', err);
        error.value = true;
        errorMessage.value = err.message || '获取数据失败，请重试';
        
        // 使用默认数据
        setDefaultData();
      } finally {
        loading.value = false;
      }
    };
    
    // 设置默认数据（当API请求失败时使用）
    const setDefaultData = () => {
      switch (selectedPeriod.value) {
        case 'month':
          totalRevenue.value = 1250000;
          totalCost.value = 850000;
          costBreakdown.value = [
            { name: '人力成本', value: 480000, colorCode: '#5470c6' },
            { name: '设备投入', value: 180000, colorCode: '#91cc75' },
            { name: '药品耗材', value: 110000, colorCode: '#fac858' },
            { name: '其他', value: 80000, colorCode: '#ee6666' }
          ];
          monthlyData.value = [
            { month: '1月', revenue: 980000, cost: 750000 },
            { month: '2月', revenue: 1050000, cost: 790000 },
            { month: '3月', revenue: 1120000, cost: 810000 },
            { month: '4月', revenue: 1080000, cost: 820000 },
            { month: '5月', revenue: 1150000, cost: 830000 },
            { month: '6月', revenue: 1200000, cost: 840000 },
            { month: '7月', revenue: 1250000, cost: 850000 }
          ];
          break;
        case 'quarter':
          totalRevenue.value = 3450000;
          totalCost.value = 2460000;
          costBreakdown.value = [
            { name: '人力成本', value: 1320000, colorCode: '#5470c6' },
            { name: '设备投入', value: 510000, colorCode: '#91cc75' },
            { name: '药品耗材', value: 370000, colorCode: '#fac858' },
            { name: '其他', value: 250000, colorCode: '#ee6666' }
          ];
          // 复用月度数据但仅展示最近3个月
          monthlyData.value = [
            { month: '4月', revenue: 1080000, cost: 820000 },
            { month: '5月', revenue: 1150000, cost: 830000 },
            { month: '6月', revenue: 1200000, cost: 840000 }
          ];
          break;
        case 'year':
          totalRevenue.value = 14200000;
          totalCost.value = 9800000;
          costBreakdown.value = [
            { name: '人力成本', value: 5500000, colorCode: '#5470c6' },
            { name: '设备投入', value: 2100000, colorCode: '#91cc75' },
            { name: '药品耗材', value: 1400000, colorCode: '#fac858' },
            { name: '其他', value: 800000, colorCode: '#ee6666' }
          ];
          // 使用1-7月数据
          monthlyData.value = [
            { month: '1月', revenue: 980000, cost: 750000 },
            { month: '2月', revenue: 1050000, cost: 790000 },
            { month: '3月', revenue: 1120000, cost: 810000 },
            { month: '4月', revenue: 1080000, cost: 820000 },
            { month: '5月', revenue: 1150000, cost: 830000 },
            { month: '6月', revenue: 1200000, cost: 840000 },
            { month: '7月', revenue: 1250000, cost: 850000 }
          ];
          break;
      }
      
      // 确保在设置默认数据后更新图表
      nextTick(() => {
        if (!chart && chartContainer.value) {
          initChart();
        } else if (chart) {
          updateChart();
        }
      });
    };
    
    // 初始化图表
    const initChart = () => {
      if (chartContainer.value) {
        try {
          // 如果已存在图表实例，先销毁
          if (chart) {
            chart.dispose();
          }
          chart = echarts.init(chartContainer.value);
          console.log('图表初始化成功');
          updateChart();
        } catch (e) {
          console.error('图表初始化失败:', e);
        }
      }
    };
    
    // 更新图表数据
    const updateChart = () => {
      if (!chart) return;
      
      if (monthlyData.value.length === 0) {
        console.warn('图表数据为空，无法更新');
        return;
      }
      
      const option = {
        tooltip: {
          trigger: 'axis',
          formatter: function(params: any[]) {
            const revenue = params.find(p => p.seriesName === '收入');
            const cost = params.find(p => p.seriesName === '成本');
            
            let html = `${params[0].axisValue}<br/>`;
            if (revenue) {
              html += `${revenue.marker} ${revenue.seriesName}: ${formatCurrency(revenue.value)}<br/>`;
            }
            if (cost) {
              html += `${cost.marker} ${cost.seriesName}: ${formatCurrency(cost.value)}<br/>`;
            }
            
            if (revenue && cost) {
              const profit = revenue.value - cost.value;
              const profitRoi = cost.value > 0 ? (profit / cost.value * 100).toFixed(1) : 0;
              html += `利润: ${formatCurrency(profit)} (ROI: ${profitRoi}%)`;
            }
            
            return html;
          }
        },
        legend: {
          data: ['收入', '成本'],
          bottom: 0
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          top: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: monthlyData.value.map(item => item.month)
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            formatter: function(value: number) {
              return (value / 10000) + '万';
            }
          }
        },
        series: [
          {
            name: '收入',
            type: 'bar',
            data: monthlyData.value.map(item => item.revenue),
            itemStyle: {
              color: '#5470c6'
            }
          },
          {
            name: '成本',
            type: 'bar',
            data: monthlyData.value.map(item => item.cost),
            itemStyle: {
              color: '#91cc75'
            }
          }
        ]
      };
      
      try {
        chart.setOption(option, true);
      } catch (e) {
        console.error('设置图表选项失败:', e);
      }
    };
    
    // 确保图表正常显示
    const ensureChartRendered = () => {
      if (chart && chartContainer.value) {
        // 强制重绘
        chart.resize();
      }
    };
    
    // 监听窗口大小变化，调整图表大小
    const handleResize = () => {
      if (chart) {
        chart.resize();
      }
    };
    
    // 监听数据变化
    watch(() => monthlyData.value, () => {
      nextTick(() => {
        if (chart) updateChart();
      });
    }, { deep: true });
    
    onMounted(() => {
      // 先获取数据
      fetchFinancialData();
      
      // 通过 nextTick 确保 DOM 已渲染
      nextTick(() => {
        // 延迟初始化，确保容器准备好
        setTimeout(() => {
          initChart();
          // 再次延迟确保图表显示正常
          setTimeout(ensureChartRendered, 300);
        }, 100);
      });
      
      window.addEventListener('resize', handleResize);
    });
    
    // 组件卸载时移除事件监听
    onBeforeUnmount(() => {
      window.removeEventListener('resize', handleResize);
      if (chart) {
        chart.dispose();
        chart = null;
      }
    });
    
    return {
      chartContainer,
      selectedPeriod,
      totalRevenue,
      totalCost,
      formattedROI,
      costBreakdown,
      costColors,
      formatCurrency,
      loading,
      error,
      errorMessage,
      fetchFinancialData,
      handlePeriodChange
    };
  }
});
</script>

<style scoped>
.cost-benefit-card {
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
  min-height: 500px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin: 0;
}

.period-select {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background-color: #fff;
  color: #333;
  cursor: pointer;
}

.key-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.metric-item {
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 4px;
  text-align: center;
}

.metric-value {
  font-size: 20px;
  font-weight: 500;
  color: #333;
  margin-bottom: 5px;
}

.metric-label {
  font-size: 14px;
  color: #666;
}

.chart-container {
  width: 100%;
  height: 300px;
  margin-bottom: 20px;
}

.cost-breakdown {
  margin-top: 20px;
}

.breakdown-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 15px;
}

.breakdown-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.item-name {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #333;
}

.color-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.item-value {
  font-weight: 500;
  color: #333;
}

.item-percent {
  color: #666;
  width: 60px;
  text-align: right;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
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

.loading-text {
  color: #666;
  font-size: 14px;
}

/* 错误状态样式 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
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

.chart-container {
  width: 100%;
  height: 300px; 
  margin-bottom: 20px;
  position: relative; /* 确保正确定位 */
  overflow: hidden; /* 防止内容溢出 */
  min-height: 300px; /* 确保最小高度 */
  background-color: #fff; /* 设置背景色 */
}
</style>