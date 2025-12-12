<template>
  <div class="notebook-create-container">
    <div class="notebook-create-header">
      <h1>创建新手账</h1>
      <span class="subtitle">打造属于你的可爱手账✨</span>
    </div>
    
    <el-form :model="notebookForm" :rules="notebookRules" ref="notebookFormRef" label-position="top" class="notebook-form">
      <!-- 基础设置 -->
      <el-card class="create-card">
        <template #header>
          <div class="card-header">
            <span>基础设置</span>
          </div>
        </template>
        
        <div class="form-section">
          <el-form-item label="手账标题" prop="title">
            <el-input 
              v-model="notebookForm.title" 
              placeholder="请输入手账标题（最多20个字符）" 
              maxlength="20"
              show-word-limit
            />
          </el-form-item>
          
          <div class="template-section">
            <el-form-item label="选择模板">
              <div class="template-grid">
                <div 
                  v-for="template in templateOptions" 
                  :key="template.value"
                  class="template-item"
                  :class="{ active: notebookForm.template_type === template.value }"
                  @click="notebookForm.template_type = template.value"
                >
                  <div class="template-preview" :style="{ backgroundColor: template.color }"></div>
                  <span class="template-name">{{ template.label }}</span>
                </div>
              </div>
            </el-form-item>
          </div>
          
          <div class="privacy-section">
            <el-form-item label="隐私设置">
              <div class="privacy-options">
                <div 
                  class="privacy-option"
                  :class="{ active: !notebookForm.is_private }"
                  @click="notebookForm.is_private = false"
                >
                  <el-icon><View /></el-icon>
                  <span>公开</span>
                </div>
                <div 
                  class="privacy-option"
                  :class="{ active: notebookForm.is_private }"
                  @click="notebookForm.is_private = true"
                >
                  <el-icon><Lock /></el-icon>
                  <span>私密</span>
                </div>
              </div>
            </el-form-item>
          </div>
          
          <div class="permission-section">
            <el-form-item label="权限设置">
              <div class="permission-options">
                <el-checkbox v-model="notebookForm.allow_comment">允许评论</el-checkbox>
              </div>
            </el-form-item>
          </div>
        </div>
      </el-card>
      
      <!-- 外观设置 -->
      <el-card class="create-card">
        <template #header>
          <div class="card-header">
            <span>外观设置</span>
          </div>
        </template>
        
        <div class="form-section">
          <div class="skin-section">
            <el-form-item label="选择皮肤">
              <div class="skin-grid">
                <div 
                  v-for="skin in skinOptions" 
                  :key="skin.id"
                  class="skin-item"
                  :class="{ active: notebookForm.skin_id === skin.id }"
                  @click="notebookForm.skin_id = skin.id"
                >
                  <div class="skin-preview" :style="{ backgroundColor: skin.main_color }"></div>
                  <span class="skin-name">{{ skin.name }}</span>
                </div>
              </div>
            </el-form-item>
          </div>
          
          <div class="page-style-section">
            <el-form-item label="页码样式">
              <el-select v-model="notebookForm.page_style" placeholder="选择页码样式">
                <el-option label="卡通数字" value="cartoon"></el-option>
                <el-option label="樱花" value="sakura"></el-option>
                <el-option label="小熊" value="bear"></el-option>
                <el-option label="糖果" value="candy"></el-option>
              </el-select>
            </el-form-item>
          </div>
          
          <div class="background-section">
            <el-form-item label="背景设置">
              <el-select v-model="notebookForm.background_type" placeholder="选择背景类型">
                <el-option label="纯色" value="solid"></el-option>
                <el-option label="纹理" value="texture"></el-option>
                <el-option label="图片" value="image"></el-option>
              </el-select>
              
              <div v-if="notebookForm.background_type === 'solid'" class="background-color-picker">
                <el-color-picker v-model="notebookForm.background_color" show-alpha></el-color-picker>
              </div>
              
              <div v-if="notebookForm.background_type === 'texture'" class="background-texture">
                <div class="texture-options">
                  <div 
                    v-for="texture in textureOptions" 
                    :key="texture.value"
                    class="texture-item"
                    :class="{ active: notebookForm.background_texture === texture.value }"
                    @click="notebookForm.background_texture = texture.value"
                  >
                    <div class="texture-preview" :class="texture.value"></div>
                    <span>{{ texture.label }}</span>
                  </div>
                </div>
              </div>
            </el-form-item>
          </div>
        </div>
      </el-card>
      
      <!-- 操作按钮 -->
      <div class="form-actions">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleCreate">创建手账</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Lock } from '@element-plus/icons-vue'

const router = useRouter()
const notebookFormRef = ref()

// 手账表单数据
const notebookForm = reactive({
  title: '',
  template_type: 'default',
  skin_id: 1,
  is_private: false,
  is_encrypt: false,
  allow_comment: true,
  page_style: 'cartoon',
  background_type: 'solid',
  background_color: '#FFE6EA',
  background_texture: 'grid',
  page_decor: 'none'
})

// 表单验证规则
const notebookRules = {
  title: [
    { required: true, message: '请输入手账标题～', trigger: 'blur' },
    { min: 2, max: 20, message: '标题长度在2到20个字符之间哦～', trigger: 'blur' }
  ]
}

// 模板选项
const templateOptions = [
  { label: '默认模板', value: 'default', color: '#FFE6EA' },
  { label: '情侣款', value: 'couple', color: '#F0E6FF' },
  { label: '节日款', value: 'festival', color: '#FFF4D2' },
  { label: '简约款', value: 'simple', color: '#E6FFEE' }
]

// 皮肤选项
const skinOptions = [
  { id: 1, name: '樱花物语', main_color: '#FFE6EA' },
  { id: 2, name: '小熊软糖', main_color: '#FFF4D2' },
  { id: 3, name: '奶油甜点', main_color: '#F0E6FF' },
  { id: 4, name: '星空糖果', main_color: '#F0E6FF' },
  { id: 5, name: '抹茶团子', main_color: '#E6FFEE' }
]

// 纹理选项
const textureOptions = [
  { label: '格子纸', value: 'grid' },
  { label: '牛皮纸', value: 'kraft' },
  { label: '草莓纹', value: 'strawberry' },
  { label: '波浪纹', value: 'wave' }
]

// 取消创建
const handleCancel = () => {
  ElMessageBox.confirm('确定要取消创建吗？已填写内容将丢失～', '取消确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    center: true
  }).then(() => {
    router.back()
  }).catch(() => {
    // 取消操作
  })
}

// 创建手账
const handleCreate = async () => {
  if (!notebookFormRef.value) return
  
  try {
    await notebookFormRef.value.validate()
    
    // 模拟创建请求
    ElMessage.success('手账创建成功✨')
    
    setTimeout(() => {
      router.push('/dashboard')
    }, 1000)
  } catch (error) {
    console.error('创建失败:', error)
    ElMessage.error('创建失败～请检查表单信息🥺')
  }
}
</script>

<style scoped>
.notebook-create-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.notebook-create-header {
  margin-bottom: 30px;
  text-align: center;
}

.notebook-create-header h1 {
  font-size: 28px;
  margin-bottom: 10px;
}

.notebook-create-header .subtitle {
  color: var(--text-secondary);
  font-size: 16px;
}

.notebook-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.create-card {
  box-shadow: var(--shadow-sm);
  border-radius: var(--border-radius-lg);
  transition: all var(--transition-fast);
}

.create-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.card-header {
  font-weight: 600;
  font-size: 16px;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.template-section,
.skin-section {
  margin-bottom: 20px;
}

.template-grid,
.skin-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
  margin-top: 10px;
}

.template-item,
.skin-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  border: 2px solid var(--color-cream-pink);
  border-radius: var(--border-radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  background-color: var(--bg-card);
}

.template-item:hover,
.skin-item:hover {
  transform: scale(1.05);
  border-color: var(--color-heart-pink);
}

.template-item.active,
.skin-item.active {
  border-color: var(--color-heart-pink);
  background-color: var(--color-cream-pink);
  box-shadow: 0 0 0 3px rgba(255, 140, 148, 0.2);
}

.template-preview,
.skin-preview {
  width: 100%;
  height: 80px;
  border-radius: var(--border-radius-sm);
  margin-bottom: 10px;
  transition: all var(--transition-fast);
}

.template-name,
.skin-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--text-primary);
}

.privacy-section,
.permission-section {
  margin-bottom: 20px;
}

.privacy-options {
  display: flex;
  gap: 20px;
  margin-top: 10px;
}

.privacy-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: 2px solid var(--color-cream-pink);
  border-radius: var(--border-radius-lg);
  cursor: pointer;
  transition: all var(--transition-fast);
  background-color: var(--bg-card);
}

.privacy-option:hover {
  border-color: var(--color-heart-pink);
  transform: scale(1.05);
}

.privacy-option.active {
  border-color: var(--color-heart-pink);
  background-color: var(--color-cream-pink);
  box-shadow: 0 0 0 3px rgba(255, 140, 148, 0.2);
}

.background-section {
  margin-bottom: 20px;
}

.background-color-picker {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.background-texture {
  margin-top: 15px;
}

.texture-options {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.texture-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  padding: 10px;
  border-radius: var(--border-radius-md);
  transition: all var(--transition-fast);
}

.texture-item:hover {
  transform: scale(1.1);
}

.texture-item.active {
  background-color: var(--color-cream-pink);
}

.texture-preview {
  width: 60px;
  height: 60px;
  border-radius: var(--border-radius-sm);
}

.texture-preview.grid {
  background-image: linear-gradient(to right, #ccc 1px, transparent 1px),
                    linear-gradient(to bottom, #ccc 1px, transparent 1px);
  background-size: 20px 20px;
}

.texture-preview.kraft {
  background-color: #F5F5DC;
}

.texture-preview.strawberry {
  background-image: radial-gradient(circle, #FF8C94 2px, transparent 2px);
  background-size: 15px 15px;
}

.texture-preview.wave {
  background-image: repeating-linear-gradient(45deg, #89CFF0, #89CFF0 10px, transparent 10px, transparent 20px);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 30px;
  padding: 20px;
  background-color: var(--bg-card);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-sm);
}

.form-actions .el-button {
  padding: 12px 24px;
  font-size: 16px;
  border-radius: var(--border-radius-lg);
}

@media (max-width: 768px) {
  .notebook-create-container {
    padding: 10px;
  }
  
  .template-grid,
  .skin-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .privacy-options {
    flex-direction: column;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .form-actions .el-button {
    width: 100%;
  }
}
</style>