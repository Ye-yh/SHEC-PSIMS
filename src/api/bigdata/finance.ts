// src/api/finance.ts
import request from '@/utils/request';

/**
 * 获取财务摘要数据
 * @param periodType 周期类型：month, quarter, year
 */
export function getFinancialSummary(periodType: string = 'month') {
  return request({
    url: '/api/finance/summary',
    method: 'get',
    params: { periodType }
  });
}