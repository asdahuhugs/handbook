<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>超可爱手账</h1>
        <p>登录你的手账世界✨</p>
      </div>
      
      <div class="login-tabs">
        <div 
          class="tab-item" 
          :class="{ active: activeTab === 'password' }" 
          @click="activeTab = 'password'"
        >
          账号密码登录
        </div>
        <div 
          class="tab-item" 
          :class="{ active: activeTab === 'sms' }" 
          @click="activeTab = 'sms'"
        >
          手机号验证码登录
        </div>
      </div>
      
      <el-form :model="loginForm" label-position="top" class="login-form">
        <template v-if="activeTab === 'password'">
          <el-form-item label="用户名/手机号">
            <el-input 
              v-model="loginForm.username" 
              placeholder="请输入用户名或手机号" 
              prefix-icon="el-icon-user"
            />
          </el-form-item>
          
          <el-form-item label="密码">
            <el-input 
              v-model="loginForm.password" 
              type="password" 
              placeholder="请输入密码" 
              prefix-icon="el-icon-lock"
            />
          </el-form-item>
        </template>
        
        <template v-else>
          <el-form-item label="手机号">
            <el-input 
              v-model="loginForm.phone" 
              placeholder="请输入手机号" 
              prefix-icon="el-icon-phone"
            />
          </el-form-item>
          
          <el-form-item label="验证码">
            <div class="sms-code-container">
              <el-input 
                v-model="loginForm.smsCode" 
                placeholder="请输入验证码" 
                prefix-icon="el-icon-message"
              />
              <el-button 
                type="primary" 
                :disabled="countdown > 0" 
                @click="sendSmsCode"
              >
                {{ countdown > 0 ? `${countdown}s后重新发送` : '发送验证码' }}
              </el-button>
            </div>
          </el-form-item>
        </template>
        
        <div class="login-options">
          <el-checkbox v-model="loginForm.rememberMe">记住我</el-checkbox>
          <a href="#" class="forgot-password">忘记密码？</a>
        </div>
        
        <el-form-item>
          <el-button 
            type="primary" 
            block 
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="register-link">
        <span>还没有账号？</span>
        <router-link to="/register" class="register-btn">立即注册</router-link>
      </div>
      
      <div class="login-footer">
        <div class="theme-toggle">
          <el-switch 
            v-model="isDarkMode" 
            @change="toggleTheme" 
            active-text="夜间模式" 
            inactive-text="日间模式"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const activeTab = ref('password')
const countdown = ref(0)
const isDarkMode = ref(false)

const loginForm = ref({
  username: '',
  password: '',
  phone: '',
  smsCode: '',
  rememberMe: false
})

const handleLogin = () => {
  // 模拟登录成功
  localStorage.setItem('token', 'mock-token')
  ElMessage.success('登录成功～欢迎回来🥰')
  router.push('/dashboard')
}

const sendSmsCode = () => {
  if (!loginForm.value.phone) {
    ElMessage.warning('请输入手机号～')
    return
  }
  
  // 模拟发送验证码
  ElMessage.success('验证码已发送～请注意查收📱')
  countdown.value = 60
  
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

const toggleTheme = () => {
  if (isDarkMode.value) {
    document.documentElement.setAttribute('data-theme', 'dark')
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: var(--bg-color);
  background-image: 
    radial-gradient(circle at 20% 30%, var(--color-heart-pink) 0%, transparent 20%),
    radial-gradient(circle at 80% 70%, var(--color-candy-blue) 0%, transparent 20%),
    radial-gradient(circle at 40% 80%, var(--color-candy-yellow) 0%, transparent 20%);
  background-size: 150% 150%;
  animation: bgFloat 10s ease-in-out infinite;
}

@keyframes bgFloat {
  0%, 100% {
    background-position: 20% 30%, 80% 70%, 40% 80%;
  }
  50% {
    background-position: 30% 20%, 70% 80%, 50% 70%;
  }
}

.login-card {
  background-color: var(--bg-card);
  border-radius: var(--border-radius-lg);
  padding: 30px;
  box-shadow: var(--cute-shadow);
  width: 400px;
  max-width: 90%;
  position: relative;
  overflow: hidden;
  border: var(--cute-border);
  background-image: 
    radial-gradient(circle at 10% 20%, #FFD1DC 0%, transparent 20%),
    radial-gradient(circle at 90% 80%, #FFF0F5 0%, transparent 20%);
  transition: all var(--transition-normal);
}

.login-card::before {
  content: '🐻';
  position: absolute;
  top: -20px;
  right: -20px;
  font-size: 80px;
  opacity: 0.1;
  transform: rotate(15deg);
  animation: rotate 20s linear infinite;
}

.login-card::after {
  content: '✨';
  position: absolute;
  bottom: -10px;
  left: -10px;
  font-size: 60px;
  opacity: 0.1;
  transform: rotate(-10deg);
  animation: float 3s ease-in-out infinite;
}

.login-card:hover {
  transform: translateY(-5px) rotate(1deg) scale(1.02);
  box-shadow: var(--shadow-md);
  animation: float 2s ease-in-out infinite;
}

.login-header {
  text-align: center;
  margin-bottom: 20px;
}

.login-header h1 {
  font-size: 32px;
  margin-bottom: 5px;
}

.login-header h1::after {
  content: '🍬';
}

.login-header p {
  color: var(--text-secondary);
  font-size: 16px;
}

.login-tabs {
  display: flex;
  margin-bottom: 20px;
  border-bottom: 2px solid var(--color-cream-pink);
}

.tab-item {
  padding: 10px 20px;
  cursor: pointer;
  font-weight: 600;
  color: var(--text-secondary);
  transition: all var(--transition-fast);
  position: relative;
}

.tab-item:hover {
  color: var(--color-heart-pink);
}

.tab-item.active {
  color: var(--color-heart-pink);
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--color-heart-pink);
  border-radius: 2px;
}

.login-form {
  margin-bottom: 20px;
}

.sms-code-container {
  display: flex;
  gap: 10px;
}

.sms-code-container .el-input {
  flex: 1;
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-size: 14px;
}

.forgot-password {
  color: var(--color-heart-pink);
  text-decoration: none;
  transition: all var(--transition-fast);
}

.forgot-password:hover {
  text-decoration: underline;
  transform: translateY(-1px);
}

.register-link {
  text-align: center;
  margin-bottom: 20px;
  font-size: 14px;
}

.register-btn {
  color: var(--color-heart-pink);
  font-weight: 600;
  text-decoration: none;
  margin-left: 5px;
  transition: all var(--transition-fast);
}

.register-btn:hover {
  text-decoration: underline;
  transform: translateY(-1px);
}

.login-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid var(--color-cream-pink);
}

.theme-toggle {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-secondary);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-card {
    padding: 20px;
  }
  
  .login-header h1 {
    font-size: 24px;
  }
  
  .sms-code-container {
    flex-direction: column;
  }
}
</style>