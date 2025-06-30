<template>
  <div class="stats-cards">
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <span>加载数据中...</span>
    </div>
    <div v-else-if="error" class="error-container">
      <div class="error-icon">!</div>
      <span>{{ errorMessage }}</span>
      <button @click="fetchData" class="retry-btn">重试</button>
    </div>
    <template v-else>
      <div class="stats-card" v-for="(card, index) in cards" :key="index">
        <h3 class="card-title">{{ card.title }}</h3>
        <div class="card-value">{{ card.value }}</div>
        <div class="card-trend" v-if="card.trend" :class="card.trend.type">
          {{ card.trend.text }}
        </div>
      </div>
    </template>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive, ref, onMounted } from 'vue';
import { getStatsCards, type StatCard } from '@/api/bigdata/dashboard';

export default defineComponent({
  name: 'StatsCards',
  props: {
    autoRefresh: {
      type: Boolean,
      default: false
    },
    refreshInterval: {
      type: Number,
      default: 60000 // 默认60秒刷新一次
    }
  },
  setup(props) {
    const cards = ref<StatCard[]>([]);
    const loading = ref(true);
    const error = ref(false);
    const errorMessage = ref('获取数据失败，请重试');
    let refreshTimer: number | null = null;
    
    const fetchData = async () => {
      loading.value = true;
      error.value = false;
      
      try {
        const response = await getStatsCards();
        if (response.data.code === 200) {
          cards.value = response.data.data.cards;
        } else {
          throw new Error(response.data.message || '获取数据失败');
        }
      } catch (err) {
        error.value = true;
        errorMessage.value = err instanceof Error ? err.message : '获取数据失败，请重试';
        console.error('获取统计数据失败:', err);
      } finally {
        loading.value = false;
      }
    };
    
    // 初始化数据
    onMounted(() => {
      fetchData();
      
      // 设置自动刷新
      if (props.autoRefresh && props.refreshInterval > 0) {
        refreshTimer = window.setInterval(() => {
          fetchData();
        }, props.refreshInterval);
      }
    });
    
    // 组件卸载时清除定时器
    const beforeUnmount = () => {
      if (refreshTimer !== null) {
        clearInterval(refreshTimer);
      }
    };
    
    return { 
      cards,
      loading,
      error,
      errorMessage,
      fetchData
    };
  }
});
</script>

<style scoped>
.stats-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  min-height: 120px;
}

.stats-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 20px;
  flex: 1;
  min-width: 200px;
}

.card-title {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #666;
  font-weight: normal;
}

.card-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 10px;
}

.card-trend {
  font-size: 14px;
}

.card-trend.up {
  color: #52c41a;
}

.card-trend.down {
  color: #f5222d;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 20px;
  color: #666;
  font-size: 14px;
}

.loading-spinner {
  display: inline-block;
  width: 20px;
  height: 20px;
  margin-right: 10px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.error-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 20px;
  color: #ff4d4f;
  font-size: 14px;
}

.error-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-right: 10px;
  border-radius: 50%;
  background-color: #fff2f0;
  color: #ff4d4f;
  font-weight: bold;
}

.retry-btn {
  margin-left: 12px;
  padding: 4px 12px;
  font-size: 12px;
  border: 1px solid #ff4d4f;
  border-radius: 4px;
  background: none;
  color: #ff4d4f;
  cursor: pointer;
}

.retry-btn:hover {
  background-color: #fff2f0;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .stats-cards {
    flex-direction: column;
  }
}
</style>