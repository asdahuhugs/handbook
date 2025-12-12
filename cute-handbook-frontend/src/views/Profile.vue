<template>
  <div class="profile-container">
    <div class="profile-header">
      <h1>个人中心</h1>
      <div class="header-actions">
        <el-button type="primary" @click="toggleEditMode">
          {{ isEditMode ? '取消编辑' : '编辑资料' }}
        </el-button>
      </div>
    </div>
    
    <div class="profile-content">
      <!-- 个人信息卡片 -->
      <el-card class="profile-card">
        <template #header>
          <div class="card-header">
            <span>个人信息</span>
          </div>
        </template>
        
        <div class="user-info">
          <div class="avatar-section">
            <div class="avatar-container">
              <img :src="userInfo.avatar" alt="用户头像" class="avatar" />
              <div class="avatar-frame" :class="userInfo.avatar_frame"></div>
              <div v-if="isEditMode" class="avatar-upload">
                <el-button size="small" type="primary">更换头像</el-button>
              </div>
            </div>
            <h2 class="username">{{ userInfo.username }}</h2>
            <p class="signature">{{ userInfo.signature || '暂无个性签名✨' }}</p>
          </div>
          
          <div class="info-section">
            <div class="info-item">
              <span class="info-label">昵称装饰:</span>
              <span v-if="!isEditMode" class="info-value">{{ userInfo.nickname_decor || '无' }}</span>
              <el-select v-else v-model="userInfo.nickname_decor" placeholder="选择昵称装饰">
                <el-option label="无" value=""></el-option>
                <el-option label="小奶糖_" value="小奶糖_"></el-option>
                <el-option label="_兔兔" value="_兔兔"></el-option>
                <el-option label="🌸" value="🌸"></el-option>
                <el-option label="🐻" value="🐻"></el-option>
              </el-select>
            </div>
            
            <div class="info-item">
              <span class="info-label">性别:</span>
              <span v-if="!isEditMode" class="info-value">{{ genderOptions[userInfo.gender] }}</span>
              <el-select v-else v-model="userInfo.gender" placeholder="选择性别">
                <el-option label="未知" :value="0"></el-option>
                <el-option label="男" :value="1"></el-option>
                <el-option label="女" :value="2"></el-option>
              </el-select>
            </div>
            
            <div class="info-item">
              <span class="info-label">生日:</span>
              <span v-if="!isEditMode" class="info-value">{{ userInfo.birthday || '未设置' }}</span>
              <el-date-picker v-else v-model="userInfo.birthday" type="date" placeholder="选择生日" />
            </div>
            
            <div class="info-item">
              <span class="info-label">手机号:</span>
              <span class="info-value">{{ userInfo.phone }}</span>
            </div>
            
            <div class="info-item">
              <span class="info-label">邮箱:</span>
              <span v-if="!isEditMode" class="info-value">{{ userInfo.email || '未设置' }}</span>
              <el-input v-else v-model="userInfo.email" placeholder="输入邮箱" />
            </div>
          </div>
        </div>
        
        <div v-if="isEditMode" class="edit-actions">
          <el-button type="primary" @click="saveUserInfo">保存修改</el-button>
          <el-button @click="toggleEditMode">取消</el-button>
        </div>
      </el-card>
      
      <!-- 个性化设置卡片 -->
      <el-card class="profile-card">
        <template #header>
          <div class="card-header">
            <span>个性化设置</span>
          </div>
        </template>
        
        <div class="settings-section">
          <div class="setting-item">
            <div class="setting-label">
              <span>字体大小</span>
              <el-tooltip content="调整全局字体大小" placement="top">
                <el-icon class="el-icon-question"></el-icon>
              </el-tooltip>
            </div>
            <div class="setting-value">
              <el-slider 
                v-model="settings.font_size" 
                :min="1" 
                :max="5" 
                :marks="fontSizeMarks"
                @change="updateSettings"
              />
            </div>
          </div>
          
          <div class="setting-item">
            <div class="setting-label">
              <span>动效强度</span>
              <el-tooltip content="调整页面动效强度" placement="top">
                <el-icon class="el-icon-question"></el-icon>
              </el-tooltip>
            </div>
            <div class="setting-value">
              <el-slider 
                v-model="settings.effect_strength" 
                :min="1" 
                :max="3" 
                :marks="effectStrengthMarks"
                @change="updateSettings"
              />
            </div>
          </div>
          
          <div class="setting-item">
            <div class="setting-label">
              <span>音效音量</span>
              <el-tooltip content="调整操作音效音量" placement="top">
                <el-icon class="el-icon-question"></el-icon>
              </el-tooltip>
            </div>
            <div class="setting-value">
              <el-slider 
                v-model="settings.sound_volume" 
                :min="0" 
                :max="10" 
                :marks="soundVolumeMarks"
                @change="updateSettings"
              />
            </div>
          </div>
          
          <div class="setting-item">
            <div class="setting-label">
              <span>通知音效</span>
            </div>
            <div class="setting-value">
              <el-select v-model="settings.notification_sound" placeholder="选择通知音效" @change="updateSettings">
                <el-option label="叮咚" value="dingdong"></el-option>
                <el-option label="喵呜" value="meow"></el-option>
                <el-option label="咔嚓" value="click"></el-option>
                <el-option label="啵啵" value="boop"></el-option>
              </el-select>
            </div>
          </div>
          
          <div class="setting-item">
            <div class="setting-label">
              <span>免打扰模式</span>
            </div>
            <div class="setting-value">
              <el-switch v-model="settings.notify_mute" @change="updateSettings" />
            </div>
          </div>
        </div>
      </el-card>
      
      <!-- 统计数据卡片 -->
      <el-card class="profile-card">
        <template #header>
          <div class="card-header">
            <span>数据统计</span>
          </div>
        </template>
        
        <div class="stats-section">
          <div class="stat-item">
            <div class="stat-value">{{ stats.notebookCount }}</div>
            <div class="stat-label">手账数量</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-value">{{ stats.collectionCount }}</div>
            <div class="stat-label">收藏数量</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-value">{{ stats.friendCount }}</div>
            <div class="stat-label">好友数量</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-value">{{ stats.coupleStatus ? '已绑定' : '未绑定' }}</div>
            <div class="stat-label">情侣关系</div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// 编辑模式
const isEditMode = ref(false)

// 用户信息
const userInfo = reactive({
  id: 1,
  username: 'test_user',
  avatar: 'default_avatar.png',
  avatar_frame: 'default',
  nickname_decor: '',
  gender: 0,
  birthday: '2000-01-01',
  signature: '这是一个测试用户✨',
  phone: '13800138000',
  email: 'test@example.com'
})

// 性别选项
const genderOptions = ['未知', '男', '女']

// 个性化设置
const settings = reactive({
  font_size: 2,
  effect_strength: 2,
  sound_volume: 5,
  notification_sound: 'dingdong',
  notify_mute: false
})

// 字体大小标记
const fontSizeMarks = {
  1: '小',
  2: '中',
  3: '大',
  4: '特大',
  5: '超大'
}

// 动效强度标记
const effectStrengthMarks = {
  1: '弱',
  2: '中',
  3: '强'
}

// 音效音量标记
const soundVolumeMarks = {
  0: '静音',
  5: '中',
  10: '最大'
}

// 统计数据
const stats = reactive({
  notebookCount: 1,
  collectionCount: 0,
  friendCount: 0,
  coupleStatus: false
})

// 切换编辑模式
const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
}

// 保存用户信息
const saveUserInfo = () => {
  // 模拟保存请求
  setTimeout(() => {
    ElMessage.success('个人信息更新成功✨')
    isEditMode.value = false
  }, 1000)
}

// 更新设置
const updateSettings = () => {
  // 模拟保存设置请求
  setTimeout(() => {
    ElMessage.success('设置更新成功✨')
  }, 500)
}

// 生命周期钩子
onMounted(() => {
  // 模拟获取用户信息
  console.log('获取用户信息...')
})
</script>

<style scoped>
.profile-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.profile-header h1 {
  font-size: 28px;
}

.profile-content {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.profile-card {
  margin-bottom: 20px;
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-fast);
}

.profile-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  font-size: 16px;
}

/* 用户信息 */
.user-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar-section {
  text-align: center;
  margin-bottom: 20px;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 15px;
}

.avatar {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--color-heart-pink);
}

.avatar-frame {
  position: absolute;
  top: -10px;
  left: -10px;
  right: -10px;
  bottom: -10px;
  border-radius: 50%;
  border: 5px solid transparent;
  pointer-events: none;
}

.avatar-frame.default {
  border-color: var(--color-cream-pink);
}

.avatar-upload {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 12px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.avatar-upload:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

.username {
  font-size: 24px;
  margin: 10px 0;
}

.signature {
  color: var(--text-secondary);
  margin-bottom: 20px;
}

.info-section {
  width: 100%;
}

.info-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  gap: 15px;
}

.info-label {
  min-width: 100px;
  font-weight: 600;
  color: var(--text-primary);
}

.info-value {
  flex: 1;
  color: var(--text-secondary);
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

/* 个性化设置 */
.settings-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.setting-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 600;
}

.setting-value {
  flex: 1;
  max-width: 200px;
}

/* 统计数据 */
.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 20px;
  text-align: center;
}

.stat-item {
  padding: 20px;
  background-color: var(--color-cream-pink);
  border-radius: var(--border-radius-md);
  transition: all var(--transition-fast);
}

.stat-item:hover {
  transform: scale(1.05);
  background-color: var(--color-heart-pink);
  color: white;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
  
  .profile-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
  
  .info-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .setting-value {
    max-width: 100%;
    width: 100%;
  }
}
</style>