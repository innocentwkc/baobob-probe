import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Devices from '../views/Devices.vue'
import DeviceDetail from '../views/DeviceDetail.vue'
import NetworkDevices from '../views/NetworkDevices.vue'
import Scans from '../views/Scans.vue'
import Licenses from '../views/Licenses.vue'
import Alerts from '../views/Alerts.vue'
import Reports from '../views/Reports.vue'
import Sessions from '../views/Sessions.vue'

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
    },
    {
      path: '/licenses',
      name: 'Licenses',
      component: Licenses
    },
    {
      path: '/alerts',
      name: 'Alerts',
      component: Alerts
    },
    {
      path: '/reports',
      name: 'Reports',
      component: Reports
    },
    {
      path: '/sessions',
      name: 'Sessions',
      component: Sessions
    }
  ]
})

export default router
