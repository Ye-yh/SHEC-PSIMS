import axios from 'axios';
import type { AxiosRequestConfig, AxiosResponse, AxiosInstance } from 'axios';
import { useUserStore } from '@/store/user';

// 创建 axios 实例
const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
service.interceptors.request.use(
  (config: import('axios').InternalAxiosRequestConfig) => {
    const userStore = useUserStore();
    if (userStore.token) {
      // 让每个请求携带自定义 token
      if (config.headers) {
        config.headers['Authorization'] = `Bearer ${userStore.token}`;
      }
    }
    return config;
  },
  (error) => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data;
    // 根据自定义错误码处理错误
    if (response.status !== 200) {
      console.error('请求错误:', response);
      return Promise.reject(new Error('网络异常，请稍后重试'));
    }
    
    return response;
  },
  (error) => {
    console.error('响应错误:', error);
    // 身份验证错误处理
    if (error.response && error.response.status === 401) {
      const userStore = useUserStore();
      userStore.logout();
      window.location.href = '/login';
    }
    
    let errorMsg = '请求失败';
    if (error.response && error.response.data) {
      errorMsg = error.response.data.message || '服务器异常';
    }
    return Promise.reject(new Error(errorMsg));
  }
);

export default service;