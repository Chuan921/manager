<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h2>电商后台管理系统</h2>
        <p>管理员登录</p>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @submit.prevent="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            size="large"
            :prefix-icon="User"
            clearable
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            :prefix-icon="Lock"
            show-password
            clearable
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <div class="captcha-row">
          <el-form-item prop="captcha" class="captcha-input">
            <el-input
              v-model="loginForm.captcha"
              placeholder="请输入验证码"
              size="large"
              clearable
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          <div class="captcha-image" @click="refreshCaptcha">
            <div v-if="captchaLoading" class="captcha-loading">
              <el-icon><Loading /></el-icon>
            </div>
            <div v-else-if="captchaData" v-html="captchaData.data"></div>
            <div v-else class="captcha-placeholder">点击获取验证码</div>
          </div>
        </div>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="login-button"
            :loading="loginLoading"
            @click="handleLogin"
          >
            {{ loginLoading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="login-tips">
        <p>默认账号：admin</p>
        <p>默认密码：123456</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Loading } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { getCaptcha } from '@/api/auth' // 修改：导入新的getCaptcha函数

const router = useRouter()
const authStore = useAuthStore()

const loginFormRef = ref()
const loginLoading = ref(false)
const captchaLoading = ref(false)
const captchaData = ref(null)

const loginForm = reactive({
  username: 'admin',
  password: '123456',
  captcha: ''
})

const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 12, message: '用户名长度为3-12位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 12, message: '密码长度为6-12位', trigger: 'blur' }
  ],
  captcha: [
    { required: true, message: '请输入验证码', trigger: 'blur' }
  ]
}

// 获取验证码 - 修改：函数名改为refreshCaptcha避免冲突
const refreshCaptcha = async () => {
  captchaLoading.value = true
  try {
    console.log('正在获取验证码...')
    const response = await getCaptcha()
    console.log('验证码响应:', response)
    if (response.code === 1) {
      captchaData.value = response.data
      loginForm.captcha = '' // 清空之前输入的验证码
      console.log('验证码获取成功')
    } else {
      ElMessage.error(response.message || '获取验证码失败')
      console.error('验证码获取失败:', response)
    }
  } catch (error) {
    console.error('验证码请求错误:', error)
    ElMessage.error('获取验证码失败，请检查网络连接')
  } finally {
    captchaLoading.value = false
  }
}

// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    const valid = await loginFormRef.value.validate()
    if (!valid) return
    
    loginLoading.value = true
    
    const result = await authStore.login({
      username: loginForm.username,
      password: loginForm.password,
      captcha: loginForm.captcha
    })
    
    if (result.success) {
      ElMessage.success(result.message)
      router.push('/')
    } else {
      ElMessage.error(result.message)
      refreshCaptcha() // 登录失败后刷新验证码
    }
  } catch (error) {
    ElMessage.error('登录失败，请重试')
    refreshCaptcha()
  } finally {
    loginLoading.value = false
  }
}

onMounted(() => {
  refreshCaptcha()
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-box {
  background: white;
  border-radius: 10px;
  padding: 40px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h2 {
  color: #333;
  margin-bottom: 10px;
  font-size: 24px;
}

.login-header p {
  color: #666;
  font-size: 14px;
}

.login-form {
  margin-bottom: 20px;
}

.captcha-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.captcha-input {
  flex: 1;
}

.captcha-image {
  width: 120px;
  height: 40px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: #f5f7fa;
  transition: all 0.3s;
}

.captcha-image:hover {
  border-color: #409eff;
}

.captcha-loading,
.captcha-placeholder {
  font-size: 12px;
  color: #999;
}

.login-button {
  width: 100%;
  height: 40px;
}

.login-tips {
  text-align: center;
  font-size: 12px;
  color: #999;
  line-height: 1.5;
}

:deep(.captcha-image svg) {
  width: 100%;
  height: 100%;
}
</style>