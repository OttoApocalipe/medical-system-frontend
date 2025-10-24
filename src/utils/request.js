// src/utils/request.js
import axios from "axios";
import router from "../router";

// 创建axios实例，配置基础路径
const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器,添加token到请求头
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    // 按照需求添加Authorization头(Bearer + 空格 + token)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
)

// 响应拦截器，统一处理后端响应
request.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // 响应错误处理
    if (error.response?.status === 401) {
      // 清除无效的token和用户消息
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_id');
      // 跳转到登录页面.并提示
      router.push('/login');
      alert('登录已过期，请重新登录');
    }
    // 其他错误返回
    return Promise.reject(error);
  }
);

export default request;
