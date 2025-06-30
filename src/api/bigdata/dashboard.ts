import request from '@/utils/request.ts';
import type { AxiosResponse } from 'axios';

export interface TrendData {
  text: string;
  type: 'up' | 'down' | null;
}

export interface StatCard {
  title: string;
  value: string;
  trend: TrendData | null;
}

export interface StatsCardsResponse {
  code: number;
  message: string;
  data: {
    cards: StatCard[];
  };
}

/**
 * 获取统计卡片数据
 * @returns Promise 返回统计卡片数据
 */
export function getStatsCards(): Promise<AxiosResponse<StatsCardsResponse>> {
  return request({
    url: '/api/dashboard/stats',
    method: 'get'
  });
}