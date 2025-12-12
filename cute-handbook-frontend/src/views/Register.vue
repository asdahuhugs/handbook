<template>
  <div class="register-container">
    <div class="register-card">
      <div class="register-header">
        <h1>超可爱手账</h1>
        <p>注册新账号✨</p>
      </div>
      
      <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef" label-position="top" class="register-form">
        <el-form-item label="用户名" prop="username">
          <el-input 
            v-model="registerForm.username" 
            placeholder="请输入可爱的用户名（支持emoji哦）" 
            prefix-icon="el-icon-user"
          />
        </el-form-item>
        
        <div class="contact-fields">
          <el-form-item label="手机号" prop="phone">
            <el-input 
              v-model="registerForm.phone" 
              placeholder="请输入手机号" 
              prefix-icon="el-icon-phone"
            />
          </el-form-item>
          
          <el-form-item label="邮箱（可选）" prop="email">
            <el-input 
              v-model="registerForm.email" 
              placeholder="请输入邮箱" 
              prefix-icon="el-icon-message"
            />
          </el-form-item>
        </div>
        
        <div class="password-fields">
          <el-form-item label="密码" prop="password">
            <el-input 
              v-model="registerForm.password" 
              type="password" 
              placeholder="请输入密码（至少6位）" 
              prefix-icon="el-icon-lock"
              show-password
            />
          </el-form-item>
          
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input 
              v-model="registerForm.confirmPassword" 
              type="password" 
              placeholder="请再次输入密码" 
              prefix-icon="el-icon-lock"
              show-password
            />
          </el-form-item>
        </div>
        
        <el-form-item label="选择头像">
          <div class="avatar-selector">
            <div 
              v-for="(avatar, index) in avatarOptions" 
              :key="index"
              class="avatar-item"
              :class="{ active: registerForm.avatar === avatar }"
              @click="registerForm.avatar = avatar"
            >
              <img :src="avatar" :alt="`avatar-${index}`" class="avatar-img" />
            </div>
          </div>
        </el-form-item>
        
        <el-form-item label="个性签名（可选）">
          <el-input 
            v-model="registerForm.signature" 
            type="textarea" 
            placeholder="写下你的可爱宣言吧～" 
            :rows="2"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            block 
            @click="handleRegister"
            :loading="loading"
          >
            注册
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="login-link">
        <span>已有账号？</span>
        <router-link to="/login" class="login-btn">立即登录</router-link>
      </div>
      
      <div class="register-footer">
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
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElForm, ElFormItem, ElInput, ElButton, ElSwitch } from 'element-plus'

const router = useRouter()
const registerFormRef = ref()
const loading = ref(false)
const isDarkMode = ref(false)

// 注册表单数据
const registerForm = reactive({
  username: '',
  phone: '',
  email: '',
  password: '',
  confirmPassword: '',
  avatar: 'default_avatar.png',
  avatar_frame: 'default',
  nickname_decor: '',
  gender: 0,
  birthday: '',
  signature: ''
})

// 头像选项
const avatarOptions = [
  'default_avatar.png',
  'avatar_bear.png',
  'avatar_rabbit.png',
  'avatar_sakura.png',
  'avatar_candy.png',
  'avatar_panda.png',
  'avatar_cat.png',
  'avatar_dog.png'
]

// 注册表单验证规则
const registerRules = {
  username: [
    { required: true, message: '请输入用户名～', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在2到20个字符之间哦～', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号～', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式～', trigger: 'blur' }
  ],
  email: [
    { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '请输入正确的邮箱格式～', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码～', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位哦～', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码～', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致哦～'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 处理注册
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  try {
    await registerFormRef.value.validate()
    loading.value = true
    
    // 模拟注册请求
    setTimeout(() => {
      loading.value = false
      ElMessage.success('注册成功～欢迎加入可爱手账✨')
      router.push('/login')
    }, 1500)
  } catch (error) {
    console.error('注册失败:', error)
    ElMessage.error('注册失败～请检查表单信息🥺')
  }
}

// 切换主题
const toggleTheme = () => {
  if (isDarkMode.value) {
    document.documentElement.setAttribute('data-theme', 'dark')
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: var(--bg-color);
  background-image: 
    radial-gradient(circle at 30% 20%, var(--color-heart-pink) 0%, transparent 20%),
    radial-gradient(circle at 70% 80%, var(--color-candy-blue) 0%, transparent 20%),
    radial-gradient(circle at 50% 50%, var(--color-candy-yellow) 0%, transparent 20%);
  background-size: 150% 150%;
  animation: bgFloat 10s ease-in-out infinite;
}

@keyframes bgFloat {
  0%, 100% {
    background-position: 30% 20%, 70% 80%, 50% 50%;
  }
  50% {
    background-position: 20% 30%, 80% 70%, 60% 40%;
  }
}

.register-card {
  background-color: var(--bg-card);
  border-radius: var(--border-radius-lg);
  padding: 30px;
  box-shadow: var(--shadow-lg);
  width: 500px;
  max-width: 90%;
  position: relative;
  overflow: hidden;
}

.register-card::before {
  content: '🌸';
  position: absolute;
  top: -30px;
  left: -30px;
  font-size: 100px;
  opacity: 0.1;
  transform: rotate(-15deg);
}

.register-header {
  text-align: center;
  margin-bottom: 20px;
}

.register-header h1 {
  font-size: 32px;
  margin-bottom: 5px;
}

.register-header h1::after {
  content: '🍬';
}

.register-header p {
  color: var(--text-secondary);
  font-size: 16px;
}

.register-form {
  margin-bottom: 20px;
}

.contact-fields,
.password-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .contact-fields,
  .password-fields {
    grid-template-columns: 1fr;
  }
}

.avatar-selector {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-top: 10px;
}

.avatar-item {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 80px;
  height: 80px;
  border: 2px solid var(--color-cream-pink);
  border-radius: 50%;
  cursor: pointer;
  transition: all var(--transition-fast);
  overflow: hidden;
}

.avatar-item:hover {
  transform: scale(1.1);
  border-color: var(--color-heart-pink);
}

.avatar-item.active {
  border-color: var(--color-heart-pink);
  box-shadow: 0 0 0 3px rgba(255, 140, 148, 0.2);
  transform: scale(1.1);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.login-link {
  text-align: center;
  margin-bottom: 20px;
  font-size: 14px;
}

.login-btn {
  color: var(--color-heart-pink);
  font-weight: 600;
  text-decoration: none;
  margin-left: 5px;
  transition: all var(--transition-fast);
}

.login-btn:hover {
  text-decoration: underline;
  transform: translateY(-1px);
}

.register-footer {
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
</style>