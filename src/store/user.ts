import { defineStore } from 'pinia';
import { ref } from 'vue';
// import { api } from '@/api';
import type { userInfo, PointsHistory, PasswordChangeRequest } from '@/types/user';

export const useUserStore = defineStore('user', () => {
  // 状态
  const users = ref<userInfo[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const currentUser = ref<userInfo | null>(null);
  const token = ref<string | null>(null);
  const userPoints = ref<number>(0);
  const pointsHistory = ref<PointsHistory[]>([]);
  
  // 获取所有用户
  const fetchUsers = async () => {
    loading.value = true;
    error.value = null;
    
    try {
      // 实际项目中应该发起API请求
      // const response = await api.get('/users');
      // users.value = response.data;
      
      // 模拟数据 - 更新为符合 userInfo 接口的数据
      users.value = [
        { 
          id: 1, 
          UserName: 'admin', 
          passwordHash: '******', 
          real_name: '系统管理员', 
          role: 'admin',
          age: 35,
          email: 'admin@example.com',
          phoneNumber: '13800138000',
          address: '北京市海淀区中关村',
          gender: '男',
          country: '中国',
          city: '北京市',
          area: '海淀区',
          department: '管理部门'
        },
        { 
          id: 2, 
          UserName: 'doctor', 
          passwordHash: '******', 
          real_name: '王医生', 
          role: 'doctor',
          age: 42,
          email: 'doctor@example.com',
          phoneNumber: '13900139000',
          address: '北京市朝阳区健康路',
          gender: '女',
          country: '中国',
          city: '北京市',
          area: '朝阳区',
          department: '内科'
        },
        { 
          id: 3, 
          UserName: 'patient1', 
          passwordHash: '******', 
          real_name: '张三', 
          role: 'patient',
          age: 28,
          email: 'patient1@example.com',
          phoneNumber: '13700137000',
          address: '北京市西城区和平里',
          gender: '男',
          country: '中国',
          city: '北京市',
          area: '西城区',
          department: ''
        },
        { 
          id: 4, 
          UserName: 'patient2', 
          passwordHash: '******', 
          real_name: '李四', 
          role: 'patient',
          age: 36,
          email: 'patient2@example.com',
          phoneNumber: '13600136000',
          address: '北京市东城区安定门',
          gender: '女',
          country: '中国',
          city: '北京市',
          area: '东城区',
          department: ''
        }
      ];
    } catch (e) {
      error.value = '获取用户列表失败';
      console.error(e);
    } finally {
      loading.value = false;
    }
  };
  
  // 添加用户
  const addUser = async (user: userInfo) => {
    loading.value = true;
    error.value = null;
    
    try {
      // 实际项目中应该发起API请求
      // const response = await api.post('/users', user);
      // const newUser = response.data;
      // users.value.push(newUser);
      
      // 模拟数据
      const newUser = {
        ...user,
        id: users.value.length > 0 ? Math.max(...users.value.map(u => u.id)) + 1 : 1
      };
      users.value.push(newUser);
      
      return newUser;
    } catch (e) {
      error.value = '添加用户失败';
      console.error(e);
      throw e;
    } finally {
      loading.value = false;
    }
  };
  
  // 更新用户
  const updateUser = async (user: userInfo) => {
    loading.value = true;
    error.value = null;
    
    try {
      // 实际项目中应该发起API请求
      // await api.put(`/users/${user.id}`, user);
      
      // 模拟数据更新
      const index = users.value.findIndex(u => u.id === user.id);
      if (index !== -1) {
        users.value[index] = { ...user };
        
        // 如果更新的是当前登录用户，同时更新 currentUser
        if (currentUser.value && currentUser.value.id === user.id) {
          currentUser.value = { ...user };
        }
      }
      
      return user;
    } catch (e) {
      error.value = '更新用户失败';
      console.error(e);
      throw e;
    } finally {
      loading.value = false;
    }
  };
  
  // 删除用户
  const deleteUser = async (userId: number) => {
    loading.value = true;
    error.value = null;
    
    try {
      // 实际项目中应该发起API请求
      // await api.delete(`/users/${userId}`);
      
      // 模拟数据删除
      users.value = users.value.filter(user => user.id !== userId);
      
      return true;
    } catch (e) {
      error.value = '删除用户失败';
      console.error(e);
      throw e;
    } finally {
      loading.value = false;
    }
  };
  
  // 用户登录
  const login = async (username: string, password: string) => {
    loading.value = true;
    error.value = null;
    
    try {
      // 实际项目中应该发起API请求
      // const response = await api.post('/auth/login', { username, password });
      // token.value = response.data.token;
      // currentUser.value = response.data.user;
      
      // 模拟登录
      const foundUser = users.value.find(u => u.UserName === username);
      if (foundUser) {
        // 模拟后端验证密码
        if (password === '123456') { // 简化的密码验证逻辑
          token.value = `mock-token-${Date.now()}`;
          currentUser.value = { ...foundUser };
          // 初始化积分数据
          await fetchUserPoints();
          return { user: currentUser.value, token: token.value };
        }
      }
      throw new Error('用户名或密码错误');
    } catch (e) {
      error.value = e instanceof Error ? e.message : '登录失败';
      console.error(e);
      throw e;
    } finally {
      loading.value = false;
    }
  };
  
  // 获取当前登录用户信息
  const fetchCurrentUser = async () => {
    if (!token.value) return null;
    
    loading.value = true;
    error.value = null;
    
    try {
      // 实际项目中应该发起API请求
      // const response = await api.get('/auth/user', {
      //   headers: { Authorization: `Bearer ${token.value}` }
      // });
      // currentUser.value = response.data;
      
      // 模拟获取用户信息
      if (!currentUser.value) {
        // 如果 currentUser 为空，则模拟一个用户
        currentUser.value = users.value[0];
      }
      
      return currentUser.value;
    } catch (e) {
      error.value = '获取用户信息失败';
      console.error(e);
      token.value = null;
      currentUser.value = null;
    } finally {
      loading.value = false;
    }
  };
  
  // 用户登出
  const logout = () => {
    // 实际项目中应该发起API请求
    // api.post('/auth/logout');
    
    token.value = null;
    currentUser.value = null;
    userPoints.value = 0;
    pointsHistory.value = [];
  };
  
  // 修改密码
  const changePassword = async (passwordData: PasswordChangeRequest) => {
    if (!currentUser.value) throw new Error('未登录');
    
    loading.value = true;
    error.value = null;
    
    try {
      // 实际项目中应该发起API请求
      // await api.post('/auth/change-password', passwordData);
      
      // 模拟修改密码
      if (passwordData.currentPassword !== '123456') {
        throw new Error('当前密码不正确');
      }
      
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        throw new Error('两次输入的新密码不一致');
      }
      
      // 模拟修改成功
      const index = users.value.findIndex(u => u.id === currentUser.value?.id);
      if (index !== -1) {
        users.value[index] = {
          ...users.value[index],
          passwordHash: '******' // 实际应用中不会直接存储密码
        };
      }
      
      return true;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '修改密码失败';
      console.error(e);
      throw e;
    } finally {
      loading.value = false;
    }
  };
  
  // 获取用户积分
  const fetchUserPoints = async () => {
    if (!currentUser.value) return;
    
    loading.value = true;
    error.value = null;
    
    try {
      // 实际项目中应该发起API请求
      // const response = await api.get(`/users/${currentUser.value.id}/points`);
      // userPoints.value = response.data.points;
      // pointsHistory.value = response.data.history;
      
      // 模拟数据
      userPoints.value = 120;
      pointsHistory.value = [
        {
          id: 1,
          date: '2025-05-25',
          type: 'earn',
          points: 10,
          description: '每日登录'
        },
        {
          id: 2,
          date: '2025-05-24',
          type: 'earn',
          points: 20,
          description: '完成健康问卷'
        },
        {
          id: 3,
          date: '2025-05-20',
          type: 'spend',
          points: -50,
          description: '兑换营养餐券'
        }
      ];
      
      return {
        points: userPoints.value,
        history: pointsHistory.value
      };
    } catch (e) {
      error.value = '获取积分信息失败';
      console.error(e);
    } finally {
      loading.value = false;
    }
  };
  
  // 添加积分记录
  const addPointsRecord = async (record: Omit<PointsHistory, 'id'>) => {
    if (!currentUser.value) throw new Error('未登录');
    
    loading.value = true;
    error.value = null;
    
    try {
      // 实际项目中应该发起API请求
      // const response = await api.post(`/users/${currentUser.value.id}/points`, record);
      // const newRecord = response.data;
      
      // 模拟添加积分记录
      const newRecord = {
        ...record,
        id: pointsHistory.value.length > 0 ? Math.max(...pointsHistory.value.map(r => r.id)) + 1 : 1
      };
      
      // 更新积分总数
      userPoints.value += record.points;
      
      // 添加到积分历史
      pointsHistory.value.unshift(newRecord);
      
      return newRecord;
    } catch (e) {
      error.value = '添加积分记录失败';
      console.error(e);
      throw e;
    } finally {
      loading.value = false;
    }
  };
  
  // 更新积分
  const updatePoints = async (newPoints: number) => {
    if (!currentUser.value) throw new Error('未登录');
    
    userPoints.value = newPoints;
    return userPoints.value;
  };
  
  return {
    // 状态
    users,
    loading,
    error,
    currentUser,
    token,
    userPoints,
    pointsHistory,
    
    // 方法
    fetchUsers,
    addUser,
    updateUser,
    deleteUser,
    login,
    logout,
    fetchCurrentUser,
    changePassword,
    fetchUserPoints,
    addPointsRecord,
    updatePoints
  };
});