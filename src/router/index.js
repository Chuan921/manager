import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

// 布局组件
import AdminLayout from '@/layouts/AdminLayout.vue'

// 页面组件
import Login from '@/views/Login.vue'
import Dashboard from '@/views/Dashboard.vue'

// 用户管理
import UserList from '@/views/Users/UserList.vue'

// 轮播图管理
import CarouselList from '@/views/Carousel/CarouselList.vue'
import CarouselAdd from '@/views/Carousel/CarouselAdd.vue'

// 商品管理
import ProductList from '@/views/Products/ProductList.vue'
import ProductAdd from '@/views/Products/ProductAdd.vue'
import ProductEdit from '@/views/Products/ProductEdit.vue'

// 订单管理
import OrderList from '@/views/Orders/OrderList.vue'
import OrderHistory from '@/views/Orders/OrderHistory.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: '后台登录',
      requiresAuth: false
    }
  },
  {
    path: '/',
    component: AdminLayout,
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: '',
        redirect: '/dashboard'
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: {
          title: '仪表板',
          icon: 'DataAnalysis'
        }
      },
      // 用户管理
      {
        path: 'users',
        name: 'Users',
        component: UserList,
        meta: {
          title: '用户管理',
          icon: 'User'
        }
      },
      // 轮播图管理
      {
        path: 'carousel',
        name: 'Carousel',
        meta: {
          title: '轮播图管理',
          icon: 'Picture'
        },
        children: [
          {
            path: '',
            name: 'CarouselList',
            component: CarouselList,
            meta: {
              title: '轮播图列表'
            }
          },
          {
            path: 'add',
            name: 'CarouselAdd',
            component: CarouselAdd,
            meta: {
              title: '添加轮播图',
              hidden: true
            }
          }
        ]
      },
      // 商品管理
      {
        path: 'products',
        name: 'Products',
        meta: {
          title: '商品管理',
          icon: 'Goods'
        },
        children: [
          {
            path: '',
            name: 'ProductList',
            component: ProductList,
            meta: {
              title: '商品列表'
            }
          },
          {
            path: 'add',
            name: 'ProductAdd',
            component: ProductAdd,
            meta: {
              title: '添加商品',
              hidden: true
            }
          },
          {
            path: 'edit/:id',
            name: 'ProductEdit',
            component: ProductEdit,
            meta: {
              title: '编辑商品',
              hidden: true
            }
          }
        ]
      },
      // 订单管理
      {
        path: 'orders',
        name: 'Orders',
        meta: {
          title: '订单管理',
          icon: 'List'
        },
        children: [
          {
            path: '',
            name: 'OrderList',
            component: OrderList,
            meta: {
              title: '订单列表'
            }
          },
          {
            path: 'history',
            name: 'OrderHistory',
            component: OrderHistory,
            meta: {
              title: '历史订单'
            }
          }
        ]
      }
    ]
  },
  // 404 页面
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  // 检查认证状态
  authStore.checkAuth()
  
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 后台管理系统`
  }
  
  // 检查是否需要认证
  if (to.meta.requiresAuth !== false && !authStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    next('/login')
    return
  }
  
  // 如果已登录且访问登录页，重定向到首页
  if (to.path === '/login' && authStore.isAuthenticated) {
    next('/dashboard')
    return
  }
  
  next()
})

// 路由错误处理
router.onError((error) => {
  console.error('路由错误:', error)
  ElMessage.error('页面加载失败')
})

export default router