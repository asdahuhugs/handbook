const express = require('express');
const router = express.Router();
const Notebook = require('../models/notebook');
const authMiddleware = require('../middlewares/auth');

// 获取手账列表
router.get('/', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 10;
    const filters = {
      is_private: req.query.is_private ? parseInt(req.query.is_private) : undefined,
      tag: req.query.tag,
      keyword: req.query.keyword
    };
    
    const result = await Notebook.getByUserId(req.user.id, {
      page,
      pageSize,
      filters
    });
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('获取手账列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取手账列表失败～请稍后重试🥺'
    });
  }
});

// 获取手账详情
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const notebook = await Notebook.getById(parseInt(req.params.id), req.user.id);
    
    if (!notebook) {
      return res.status(404).json({
        success: false,
        message: '手账不存在或已删除～'
      });
    }
    
    res.json({
      success: true,
      data: notebook
    });
  } catch (error) {
    console.error('获取手账详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取手账详情失败～请稍后重试🥺'
    });
  }
});

// 创建手账
router.post('/', authMiddleware, async (req, res) => {
  try {
    const notebook = await Notebook.create(req.user.id, req.body);
    
    if (!notebook) {
      return res.status(400).json({
        success: false,
        message: '创建手账失败～请稍后重试🥺'
      });
    }
    
    res.status(201).json({
      success: true,
      message: '手账创建成功✨',
      data: notebook
    });
  } catch (error) {
    console.error('创建手账失败:', error);
    res.status(500).json({
      success: false,
      message: '创建手账失败～请稍后重试🥺'
    });
  }
});

// 更新手账
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const notebook = await Notebook.update(parseInt(req.params.id), req.user.id, req.body);
    
    if (!notebook) {
      return res.status(404).json({
        success: false,
        message: '手账不存在或无权限修改～'
      });
    }
    
    res.json({
      success: true,
      message: '手账内容更新成功✨',
      data: notebook
    });
  } catch (error) {
    console.error('更新手账内容失败:', error);
    res.status(500).json({
      success: false,
      message: '更新手账内容失败～请稍后重试🥺'
    });
  }
});

// 获取手账内容
router.get('/content/:id', authMiddleware, async (req, res) => {
  try {
    const content = await Notebook.getContent(req.params.id);
    
    if (!content || content.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '无权修改此手账内容～'
      });
    }
    
    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    console.error('获取手账内容失败:', error);
    res.status(500).json({
      success: false,
      message: '获取手账内容失败～请稍后重试🥺'
    });
  }
});

// 删除手账
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await Notebook.delete(parseInt(req.params.id), req.user.id);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: '手账不存在或已删除～'
      });
    }
    
    res.json({
      success: true,
      message: '手账删除成功✨'
    });
  } catch (error) {
    console.error('删除手账失败:', error);
    res.status(500).json({
      success: false,
      message: '删除手账失败～请稍后重试🥺'
    });
  }
});

// 收藏手账
router.post('/:id/collect', authMiddleware, async (req, res) => {
  try {
    const result = await Notebook.collect(parseInt(req.params.id), req.user.id);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: '手账不存在或无权限～'
      });
    }
    
    res.json({
      success: true,
      message: '手账收藏成功✨'
    });
  } catch (error) {
    console.error('收藏手账失败:', error);
    res.status(500).json({
      success: false,
      message: '收藏手账失败～请稍后重试🥺'
    });
  }
});

// 取消收藏手账
router.delete('/:id/collect', authMiddleware, async (req, res) => {
  try {
    const result = await Notebook.uncollect(parseInt(req.params.id), req.user.id);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: '手账不存在或已取消收藏～'
      });
    }
    
    res.json({
      success: true,
      message: '取消收藏成功✨'
    });
  } catch (error) {
    console.error('取消收藏手账失败:', error);
    res.status(500).json({
      success: false,
      message: '取消收藏失败～请稍后重试🥺'
    });
  }
});

// 获取手账收藏状态
router.get('/:id/collect/status', authMiddleware, async (req, res) => {
  try {
    const status = await Notebook.isCollected(parseInt(req.params.id), req.user.id);
    
    res.json({
      success: true,
      data: {
        is_collected: status
      }
    });
  } catch (error) {
    console.error('获取收藏状态失败:', error);
    res.status(500).json({
      success: false,
      message: '获取收藏状态失败～请稍后重试🥺'
    });
  }
});

// 获取手账标签列表
router.get('/:id/tags', authMiddleware, async (req, res) => {
  try {
    const tags = await Notebook.getTags(parseInt(req.params.id), req.user.id);
    
    res.json({
      success: true,
      data: tags
    });
  } catch (error) {
    console.error('获取手账标签失败:', error);
    res.status(500).json({
      success: false,
      message: '获取手账标签失败～请稍后重试🥺'
    });
  }
});

// 添加手账标签
router.post('/:id/tags', authMiddleware, async (req, res) => {
  try {
    const tag = await Notebook.addTag(parseInt(req.params.id), req.user.id, req.body.tag_name);
    
    if (!tag) {
      return res.status(404).json({
        success: false,
        message: '添加标签失败～手账不存在或无权限'
      });
    }
    
    res.json({
      success: true,
      message: '标签添加成功✨',
      data: tag
    });
  } catch (error) {
    console.error('添加标签失败:', error);
    res.status(500).json({
      success: false,
      message: '添加标签失败～请稍后重试🥺'
    });
  }
});

// 删除手账标签
router.delete('/:id/tags/:tagId', authMiddleware, async (req, res) => {
  try {
    const result = await Notebook.removeTag(parseInt(req.params.id), req.user.id, parseInt(req.params.tagId));
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: '删除标签失败～手账不存在或无权限'
      });
    }
    
    res.json({
      success: true,
      message: '标签删除成功✨'
    });
  } catch (error) {
    console.error('删除标签失败:', error);
    res.status(500).json({
      success: false,
      message: '删除标签失败～请稍后重试🥺'
    });
  }
});

// 获取手账版本历史
router.get('/:id/versions', authMiddleware, async (req, res) => {
  try {
    const versions = await Notebook.getVersions(parseInt(req.params.id), req.user.id);
    
    res.json({
      success: true,
      data: versions
    });
  } catch (error) {
    console.error('获取版本历史失败:', error);
    res.status(500).json({
      success: false,
      message: '获取版本历史失败～请稍后重试🥺'
    });
  }
});

// 恢复手账版本
router.post('/:id/restore/:versionId', authMiddleware, async (req, res) => {
  try {
    const result = await Notebook.restoreVersion(
      parseInt(req.params.id),
      req.user.id,
      parseInt(req.params.versionId)
    );
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: '恢复版本失败～手账不存在或无权限'
      });
    }
    
    res.json({
      success: true,
      message: '版本恢复成功✨',
      data: result
    });
  } catch (error) {
    console.error('恢复版本失败:', error);
    res.status(500).json({
      success: false,
      message: '恢复版本失败～请稍后重试🥺'
    });
  }
});

module.exports = router;