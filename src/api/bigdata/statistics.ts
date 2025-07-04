// src/api/bigdata/statistics.ts
import request from '@/utils/request';

/**
 * 获取统计数据（每日就诊数据和科室分布）
 * @param period 时间周期：week, month, year
 * @returns 统计数据对象
 */
export function getStatisticsData(period: string = 'week') {
  return request({
    url: '/api/statistics/data',
    method: 'get',
    params: { period }
  });
}