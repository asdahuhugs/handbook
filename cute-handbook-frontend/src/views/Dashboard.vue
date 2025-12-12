<template>
  <div class="dashboard-container">
    <!-- 页面头部 -->
    <div class="dashboard-header">
      <div class="header-left">
        <h1>我的手账</h1>
        <span class="subtitle">记录生活的每一个可爱瞬间✨</span>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="navigateToCreate">
          <el-icon><Plus /></el-icon>
          创建手账
        </el-button>
      </div>
    </div>
    
    <!-- 搜索和筛选区域 -->
    <div class="search-filter">
      <div class="search-box">
        <el-input 
          v-model="searchKeyword" 
          placeholder="搜索手账标题..." 
          prefix-icon="el-icon-search"
          clearable
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch">搜索</el-button>
      </div>
      
      <div class="filter-options">
        <el-select v-model="filterOptions.is_private" placeholder="隐私状态" clearable>
          <el-option label="公开" :value="0"></el-option>
          <el-option label="私密" :value="1"></el-option>
        </el-select>
        
        <el-select v-model="filterOptions.tag" placeholder="标签" clearable>
          <el-option label="日常" value="日常"></el-option>
          <el-option label="可爱" value="可爱"></el-option>
          <el-option label="旅行" value="旅行"></el-option>
          <el-option label="美食" value="美食"></el-option>
        </el-select>
        
        <el-date-picker
          v-model="filterOptions.date_range"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
        />
      </div>
    </div>
    
    <!-- 手账列表 -->
    <div v-if="notebooks.length > 0" class="notebook-list">
      <div 
        v-for="notebook in notebooks" 
        :key="notebook.id"
        class="notebook-card"
        @click="navigateToDetail(notebook.id)"
      >
        <div class="notebook-cover">
          <div class="cover-background" :style="{ backgroundColor: notebook.main_color || '#FFE6EA' }"></div>
          <div class="cover-content">
            <h3 class="notebook-title">{{ notebook.title }}</h3>
            <div class="notebook-info">
              <span class="page-count">{{ notebook.page_count }}页</span>
              <span class="create-time">{{ formatDate(notebook.create_time) }}</span>
            </div>
          </div>
          <div class="notebook-tags">
            <el-tag 
              v-for="tag in notebook.tags" 
              :key="tag"
              size="small"
              :class="'tag-' + tag.toLowerCase()"
            >
              {{ tag }}
            </el-tag>
          </div>
          <div class="privacy-badge" v-if="notebook.is_private">
            <el-icon><Lock /></el-icon>
            私密
          </div>
        </div>
        
        <div class="notebook-actions">
          <el-button 
            size="small" 
            @click.stop="handleCollect(notebook)"
            :type="notebook.is_collected ? 'primary' : 'default'"
          >
            <el-icon v-if="notebook.is_collected"><StarFilled /></el-icon>
            <el-icon v-else><Star /></el-icon>
            {{ notebook.is_collected ? '已收藏' : '收藏' }}
          </el-button>
          <el-button 
            size="small" 
            @click.stop="handleEdit(notebook.id)"
          >
            <el-icon><Edit /></el-icon>
            编辑
          </el-button>
          <el-button 
            size="small" 
            type="danger" 
            @click.stop="handleDelete(notebook.id)"
          >
            <el-icon><Delete /></el-icon>
            删除
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 空状态 -->
    <div v-else-if="!loading" class="empty-state">
      <div class="empty-state__icon">📔</div>
      <div class="empty-state__text">还没有手账哦～快来创建第一本🥰</div>
      <el-button type="primary" @click="navigateToCreate">创建手账</el-button>
    </div>
    
    <!-- 加载状态 -->
    <div v-else class="loading-state">
      <div class="loading__spinner"></div>
      <div class="loading-text">加载中...✨</div>
    </div>
    
    <!-- 分页 -->
    <div v-if="notebooks.length > 0" class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[12, 24, 36]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Star, StarFilled, Edit, Delete, Lock } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const router = useRouter()

// 手账列表数据
const notebooks = ref([
  {
    id: 1,
    title: '我的第一本手账',
    template_type: 'default',
    skin_id: 1,
    is_private: 0,
    is_encrypt: 0,
    allow_comment: 1,
    page_style: 'default',
    page_count: 1,
    main_color: '#FFE6EA',
    tags: ['日常', '可爱'],
    is_collected: false,
    create_time: '2025-12-12 14:30:00'
  }
])

// 加载状态
const loading = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const filterOptions = reactive({
  is_private: undefined,
  tag: undefined,
  date_range: []
})

// 分页
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(1)

// 格式化日期
const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD')
}

// 搜索
const handleSearch = () => {
  // 模拟搜索请求
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成✨')
  }, 1000)
}

// 跳转到创建页面
const navigateToCreate = () => {
  router.push('/notebook/create')
}

// 跳转到详情页面
const navigateToDetail = (id) => {
  router.push(`/notebook/${id}`)
}

// 编辑手账
const handleEdit = (id) => {
  router.push(`/notebook/${id}/edit`)
}

// 删除手账
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除这本手账吗？删除后将移至回收站～', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    center: true
  }).then(() => {
    // 模拟删除请求
    setTimeout(() => {
      ElMessage.success('手账已删除至回收站✨')
      // 更新手账列表
      notebooks.value = notebooks.value.filter(item => item.id !== id)
      total.value = notebooks.value.length
    }, 1000)
  }).catch(() => {
    // 取消删除
  })
}

// 收藏/取消收藏
const handleCollect = (notebook) => {
  notebook.is_collected = !notebook.is_collected
  ElMessage.success(notebook.is_collected ? '收藏成功✨' : '取消收藏成功✨')
}

// 分页大小变化
const handleSizeChange = (newSize) => {
  pageSize.value = newSize
  currentPage.value = 1
  // 重新加载数据
  loadNotebooks()
}

// 当前页变化
const handleCurrentChange = (newPage) => {
  currentPage.value = newPage
  // 重新加载数据
  loadNotebooks()
}

// 加载手账列表
const loadNotebooks = () => {
  loading.value = true
  // 模拟API请求
  setTimeout(() => {
    loading.value = false
    // 这里应该是从API获取数据
    console.log('加载手账列表...')
  }, 1000)
}

// 生命周期钩子
onMounted(() => {
  loadNotebooks()
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header-left .subtitle {
  color: var(--text-secondary);
  font-size: 16px;
  margin-left: 10px;
}

.search-filter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  gap: 20px;
}

.search-box {
  display: flex;
  gap: 10px;
  flex: 1;
  max-width: 500px;
}

.search-box .el-input {
  flex: 1;
}

.filter-options {
  display: flex;
  gap: 15px;
}

.notebook-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.notebook-card {
  border-radius: var(--border-radius-lg);
  overflow: hidden;
  box-shadow: var(--cute-shadow);
  transition: all var(--transition-normal);
  cursor: pointer;
  background-color: var(--bg-card);
  border: var(--cute-border);
  position: relative;
  overflow: hidden;
}

.notebook-card::before {
  content: '🐾';
  position: absolute;
  top: -10px;
  right: -10px;
  font-size: 40px;
  opacity: 0.1;
  transform: rotate(15deg);
  z-index: 0;
}

.notebook-card:hover {
  transform: translateY(-5px) rotate(1deg) scale(1.02);
  box-shadow: var(--shadow-md);
  animation: float 2s ease-in-out infinite;
}

.notebook-cover {
  position: relative;
  height: 200px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background-color: var(--color-cream-pink);
  overflow: hidden;
}

.cover-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  opacity: 0.8;
  transition: all var(--transition-fast);
}

.notebook-card:hover .cover-background {
  opacity: 1;
}

.cover-content {
  position: relative;
  z-index: 1;
}

.notebook-title {
  font-size: 20px;
  margin: 0 0 10px 0;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.notebook-info {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.notebook-tags {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.notebook-tags .el-tag {
  margin: 0;
  border-radius: 15px;
  font-size: 12px;
}

.tag-日常 {
  background-color: var(--color-mint-green);
  color: #2E7D32;
}

.tag-可爱 {
  background-color: var(--color-cream-pink);
  color: #C2185B;
}

.tag-旅行 {
  background-color: var(--color-star-purple);
  color: #512DA8;
}

.tag-美食 {
  background-color: var(--color-cheese-yellow);
  color: #F57F17;
}

.privacy-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  padding: 5px 10px;
  border-radius: 15px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 5px;
  z-index: 1;
}

.notebook-actions {
  display: flex;
  justify-content: space-around;
  padding: 15px;
  background-color: var(--bg-card);
  gap: 5px;
}

.notebook-actions .el-button {
  flex: 1;
  justify-content: center;
  gap: 5px;
  border-radius: var(--border-radius-md);
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary);
}

.empty-state__icon {
  font-size: 80px;
  margin-bottom: 20px;
  animation: float 3s ease-in-out infinite;
}

.empty-state__text {
  font-size: 20px;
  margin-bottom: 30px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 60px 20px;
}

.loading__spinner {
  width: 50px;
  height: 50px;
  border: 5px solid var(--color-cream-pink);
  border-top: 5px solid var(--color-heart-pink);
  border-radius: 50%;
  animation: rotate 1s linear infinite;
  margin-bottom: 20px;
}

.loading-text {
  color: var(--text-secondary);
  font-size: 16px;
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .search-filter {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    max-width: none;
  }
  
  .filter-options {
    flex-wrap: wrap;
  }
  
  .filter-options > * {
    flex: 1;
    min-width: 120px;
  }
  
  .notebook-list {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 15px;
  }
  
  .notebook-cover {
    height: 180px;
  }
}
</style>