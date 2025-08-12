import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Devices from '../views/Devices.vue'
import DeviceDetail from '../views/DeviceDetail.vue'
import NetworkDevices from '../views/NetworkDevices.vue'
import Scans from '../views/Scans.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Dashboard',
      component: Dashboard
    },
    {
      path: '/devices',
      name: 'Devices',
      component: Devices
    },
    {
      path: '/devices/:id',
      name: 'DeviceDetail',
      component: DeviceDetail,
      props: true
    },
    {
      path: '/network-devices',
      name: 'NetworkDevices',
      component: NetworkDevices
    },
    {
      path: '/scans',
      name: 'Scans',
      component: Scans
    }
  ]
})

export default router
