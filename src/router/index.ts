import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import Home from '../views/home/HomeView.vue'
import bigdataRoutes from './bigdata'
import healthRoutes from './elderlyhealth'
import warningRoutes from './healthwarning'
import consultationRoutes from './healthconsultation'
import userRoutes from './user'
import authRoutes from './auth'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  ...bigdataRoutes,
  ...healthRoutes,
  ...warningRoutes,
  ...consultationRoutes,
  ...userRoutes,
  ...authRoutes
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

