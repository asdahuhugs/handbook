const db = require('../config/database');

class Notebook {
  constructor() {
    this.table = 'notebook';
    this.contentTable = 'notebook_content';
    this.versionTable = 'notebook_version';
    this.tagTable = 'notebook_tag';
    this.collectionTable = 'collection';
  }

  // 创建手账
  async create(notebookData, contentData) {
    const { user_id, title, template_type, skin_id, is_private, is_encrypt, encrypt_key, allow_comment, page_style } = notebookData;
    
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // 创建手账
      const notebookSql = `
        INSERT INTO ${this.table} (user_id, title, template_type, skin_id, is_private, is_encrypt, encrypt_key, allow_comment, page_style, create_time, update_time)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `;
      
      const notebookParams = [user_id, title, template_type, skin_id, is_private, is_encrypt, encrypt_key, allow_comment, page_style];
      const notebookResult = await connection.query(notebookSql, notebookParams);
      const notebookId = notebookResult.insertId;
      
      // 创建手账内容
      if (contentData) {
        const contentSql = `
          INSERT INTO ${this.contentTable} (notebook_id, page_num, text_content, text_style, material_path, date_style, audio_style, video_style, create_time, update_time)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `;
        
        const contentParams = [
          notebookId,
          contentData.page_num || 1,
          contentData.text_content || '',
          JSON.stringify(contentData.text_style || {}),
          JSON.stringify(contentData.material_path || []),
          contentData.date_style || 'default',
          JSON.stringify(contentData.audio_style || {}),
          JSON.stringify(contentData.video_style || {})
        ];
        
        await connection.query(contentSql, contentParams);
      }
      
      // 创建手账版本
      const versionSql = `
        INSERT INTO ${this.versionTable} (notebook_id, content, operator_id, update_time)
        VALUES (?, ?, ?, NOW())
      `;
      
      const versionContent = JSON.stringify({
        notebook: notebookData,
        content: contentData || {}
      });
      
      const versionParams = [notebookId, versionContent, user_id];
      await connection.query(versionSql, versionParams);
      
      await connection.commit();
      
      return {
        id: notebookId,
        ...notebookData
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // 根据ID获取手账
  async getById(id, userId = null) {
    const sql = `
      SELECT nb.*, us.skin_theme, us.main_color, us.text_color, us.border_color
      FROM ${this.table} nb
      LEFT JOIN user_skin us ON nb.skin_id = us.id
      WHERE nb.id = ? AND nb.delete_status = 0
    `;
    
    try {
      const results = await db.query(sql, [id]);
      
      if (results.length === 0) {
        return null;
      }
      
      const notebook = results[0];
      
      // 检查权限
      if (notebook.is_private && notebook.user_id !== userId) {
        return null;
      }
      
      // 获取手账内容
      const contentSql = `
        SELECT * FROM ${this.contentTable}
        WHERE notebook_id = ?
        ORDER BY page_num ASC
      `;
      
      const contentResults = await db.query(contentSql, [id]);
      notebook.content = contentResults;
      
      // 获取手账标签
      const tagSql = `
        SELECT tag_name FROM ${this.tagTable}
        WHERE notebook_id = ?
      `;
      
      const tagResults = await db.query(tagSql, [id]);
      notebook.tags = tagResults.map(tag => tag.tag_name);
      
      // 获取收藏状态
      if (userId) {
        const collectionSql = `
          SELECT id FROM ${this.collectionTable}
          WHERE notebook_id = ? AND user_id = ?
        `;
        
        const collectionResults = await db.query(collectionSql, [id, userId]);
        notebook.is_collected = collectionResults.length > 0;
      }
      
      return notebook;
    } catch (error) {
      throw error;
    }
  }

  // 根据用户ID获取手账列表
  async getByUserId(userId, page = 1, pageSize = 10, filters = {}) {
    const { is_private, tag, keyword } = filters;
    
    let whereClause = `WHERE nb.user_id = ? AND nb.delete_status = 0`;
    const params = [userId];
    
    // 过滤条件
    if (is_private !== undefined) {
      whereClause += ` AND nb.is_private = ?`;
      params.push(is_private);
    }
    
    if (keyword) {
      whereClause += ` AND nb.title LIKE ?`;
      params.push(`%${keyword}%`);
    }
    
    // 标签过滤
    let tagJoinClause = '';
    if (tag) {
      tagJoinClause = `INNER JOIN ${this.tagTable} nt ON nb.id = nt.notebook_id`;
      whereClause += ` AND nt.tag_name = ?`;
      params.push(tag);
    }
    
    // 分页
    const offset = (page - 1) * pageSize;
    
    const sql = `
      SELECT nb.*, us.skin_theme, COUNT(nc.id) AS page_count
      FROM ${this.table} nb
      LEFT JOIN user_skin us ON nb.skin_id = us.id
      LEFT JOIN ${this.contentTable} nc ON nb.id = nc.notebook_id
      ${tagJoinClause}
      ${whereClause}
      GROUP BY nb.id
      ORDER BY nb.update_time DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = `
      SELECT COUNT(DISTINCT nb.id) AS total
      FROM ${this.table} nb
      ${tagJoinClause}
      ${whereClause}
    `;
    
    params.push(pageSize, offset);
    
    try {
      const [results, countResults] = await Promise.all([
        db.query(sql, params),
        db.query(countSql, params.slice(0, -2))
      ]);
      
      // 获取每个手账的标签
      for (const notebook of results) {
        const tagSql = `
          SELECT tag_name FROM ${this.tagTable}
          WHERE notebook_id = ?
        `;
        
        const tagResults = await db.query(tagSql, [notebook.id]);
        notebook.tags = tagResults.map(tag => tag.tag_name);
        
        // 检查收藏状态
        const collectionSql = `
          SELECT id FROM ${this.collectionTable}
          WHERE notebook_id = ? AND user_id = ?
        `;
        
        const collectionResults = await db.query(collectionSql, [notebook.id, userId]);
        notebook.is_collected = collectionResults.length > 0;
      }
      
      return {
        list: results,
        total: countResults[0].total,
        page,
        pageSize,
        totalPages: Math.ceil(countResults[0].total / pageSize)
      };
    } catch (error) {
      throw error;
    }
  }

  // 更新手账
  async update(id, userId, updateData) {
    const { title, template_type, skin_id, is_private, is_encrypt, encrypt_key, allow_comment, page_style } = updateData;
    
    const fields = [];
    const params = [];
    
    if (title !== undefined) { fields.push('title = ?'); params.push(title); }
    if (template_type !== undefined) { fields.push('template_type = ?'); params.push(template_type); }
    if (skin_id !== undefined) { fields.push('skin_id = ?'); params.push(skin_id); }
    if (is_private !== undefined) { fields.push('is_private = ?'); params.push(is_private); }
    if (is_encrypt !== undefined) { fields.push('is_encrypt = ?'); params.push(is_encrypt); }
    if (encrypt_key !== undefined) { fields.push('encrypt_key = ?'); params.push(encrypt_key); }
    if (allow_comment !== undefined) { fields.push('allow_comment = ?'); params.push(allow_comment); }
    if (page_style !== undefined) { fields.push('page_style = ?'); params.push(page_style); }
    
    if (fields.length === 0) {
      return await this.getById(id, userId);
    }
    
    fields.push('update_time = NOW()');
    params.push(id, userId);
    
    const sql = `
      UPDATE ${this.table}
      SET ${fields.join(', ')}
      WHERE id = ? AND user_id = ?
    `;
    
    try {
      await db.query(sql, params);
      return await this.getById(id, userId);
    } catch (error) {
      throw error;
    }
  }

  // 删除手账（软删除）
  async delete(id, userId) {
    const sql = `
      UPDATE ${this.table}
      SET delete_status = 1, update_time = NOW()
      WHERE id = ? AND user_id = ?
    `;
    
    try {
      const result = await db.query(sql, [id, userId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  // 更新手账内容
  async updateContent(contentId, userId, updateData) {
    // 先检查手账归属权
    const checkSql = `
      SELECT nb.user_id
      FROM ${this.contentTable} nc
      JOIN ${this.table} nb ON nc.notebook_id = nb.id
      WHERE nc.id = ?
    `;
    
    const checkResult = await db.query(checkSql, [contentId]);
    
    if (checkResult.length === 0 || checkResult[0].user_id !== userId) {
      return null;
    }
    
    const fields = [];
    const params = [];
    
    if (updateData.text_content !== undefined) { fields.push('text_content = ?'); params.push(updateData.text_content); }
    if (updateData.text_style !== undefined) { fields.push('text_style = ?'); params.push(JSON.stringify(updateData.text_style)); }
    if (updateData.material_path !== undefined) { fields.push('material_path = ?'); params.push(JSON.stringify(updateData.material_path)); }
    if (updateData.date_style !== undefined) { fields.push('date_style = ?'); params.push(updateData.date_style); }
    if (updateData.audio_style !== undefined) { fields.push('audio_style = ?'); params.push(JSON.stringify(updateData.audio_style)); }
    if (updateData.video_style !== undefined) { fields.push('video_style = ?'); params.push(JSON.stringify(updateData.video_style)); }
    
    if (fields.length === 0) {
      return await this.getContentById(contentId);
    }
    
    fields.push('update_time = NOW()');
    params.push(contentId);
    
    const sql = `
      UPDATE ${this.contentTable}
      SET ${fields.join(', ')}
      WHERE id = ?
    `;
    
    try {
      await db.query(sql, params);
      return await this.getContentById(contentId);
    } catch (error) {
      throw error;
    }
  }

  // 根据ID获取手账内容
  async getContentById(contentId) {
    const sql = `
      SELECT * FROM ${this.contentTable}
      WHERE id = ?
    `;
    
    try {
      const results = await db.query(sql, [contentId]);
      return results[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // 添加手账标签
  async addTag(notebookId, userId, tagName) {
    // 先检查手账归属权
    const checkSql = `
      SELECT id FROM ${this.table}
      WHERE id = ? AND user_id = ?
    `;
    
    const checkResult = await db.query(checkSql, [notebookId, userId]);
    
    if (checkResult.length === 0) {
      return null;
    }
    
    const sql = `
      INSERT INTO ${this.tagTable} (notebook_id, tag_name, create_time)
      VALUES (?, ?, NOW())
      ON DUPLICATE KEY UPDATE update_time = NOW()
    `;
    
    try {
      await db.query(sql, [notebookId, tagName]);
      
      // 获取所有标签
      const tagsSql = `
        SELECT tag_name FROM ${this.tagTable}
        WHERE notebook_id = ?
      `;
      
      const tagsResult = await db.query(tagsSql, [notebookId]);
      return tagsResult.map(tag => tag.tag_name);
    } catch (error) {
      throw error;
    }
  }

  // 删除手账标签
  async removeTag(notebookId, userId, tagName) {
    // 先检查手账归属权
    const checkSql = `
      SELECT id FROM ${this.table}
      WHERE id = ? AND user_id = ?
    `;
    
    const checkResult = await db.query(checkSql, [notebookId, userId]);
    
    if (checkResult.length === 0) {
      return null;
    }
    
    const sql = `
      DELETE FROM ${this.tagTable}
      WHERE notebook_id = ? AND tag_name = ?
    `;
    
    try {
      await db.query(sql, [notebookId, tagName]);
      
      // 获取所有标签
      const tagsSql = `
        SELECT tag_name FROM ${this.tagTable}
        WHERE notebook_id = ?
      `;
      
      const tagsResult = await db.query(tagsSql, [notebookId]);
      return tagsResult.map(tag => tag.tag_name);
    } catch (error) {
      throw error;
    }
  }

  // 收藏手账
  async collect(notebookId, userId) {
    const sql = `
      INSERT INTO ${this.collectionTable} (user_id, notebook_id, create_time)
      VALUES (?, ?, NOW())
      ON DUPLICATE KEY UPDATE create_time = NOW()
    `;
    
    try {
      await db.query(sql, [userId, notebookId]);
      return true;
    } catch (error) {
      throw error;
    }
  }

  // 取消收藏手账
  async uncollect(notebookId, userId) {
    const sql = `
      DELETE FROM ${this.collectionTable}
      WHERE user_id = ? AND notebook_id = ?
    `;
    
    try {
      await db.query(sql, [userId, notebookId]);
      return true;
    } catch (error) {
      throw error;
    }
  }

  // 获取用户收藏的手账列表
  async getCollections(userId, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;
    
    const sql = `
      SELECT nb.*, us.skin_theme, COUNT(nc.id) AS page_count
      FROM ${this.collectionTable} c
      JOIN ${this.table} nb ON c.notebook_id = nb.id
      LEFT JOIN user_skin us ON nb.skin_id = us.id
      LEFT JOIN ${this.contentTable} nc ON nb.id = nc.notebook_id
      WHERE c.user_id = ? AND nb.delete_status = 0
      GROUP BY nb.id
      ORDER BY c.create_time DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = `
      SELECT COUNT(*) AS total
      FROM ${this.collectionTable} c
      JOIN ${this.table} nb ON c.notebook_id = nb.id
      WHERE c.user_id = ? AND nb.delete_status = 0
    `;
    
    try {
      const [results, countResults] = await Promise.all([
        db.query(sql, [userId, pageSize, offset]),
        db.query(countSql, [userId])
      ]);
      
      // 获取每个手账的标签
      for (const notebook of results) {
        const tagSql = `
          SELECT tag_name FROM ${this.tagTable}
          WHERE notebook_id = ?
        `;
        
        const tagResults = await db.query(tagSql, [notebook.id]);
        notebook.tags = tagResults.map(tag => tag.tag_name);
        notebook.is_collected = true;
      }
      
      return {
        list: results,
        total: countResults[0].total,
        page,
        pageSize,
        totalPages: Math.ceil(countResults[0].total / pageSize)
      };
    } catch (error) {
      throw error;
    }
  }

  // 获取手账版本历史
  async getVersionHistory(notebookId, userId, page = 1, pageSize = 10) {
    // 先检查手账归属权
    const checkSql = `
      SELECT id FROM ${this.table}
      WHERE id = ? AND user_id = ?
    `;
    
    const checkResult = await db.query(checkSql, [notebookId, userId]);
    
    if (checkResult.length === 0) {
      return null;
    }
    
    const offset = (page - 1) * pageSize;
    
    const sql = `
      SELECT nv.*, u.username AS operator_name
      FROM ${this.versionTable} nv
      JOIN user u ON nv.operator_id = u.id
      WHERE nv.notebook_id = ?
      ORDER BY nv.update_time DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = `
      SELECT COUNT(*) AS total
      FROM ${this.versionTable}
      WHERE notebook_id = ?
    `;
    
    try {
      const [results, countResults] = await Promise.all([
        db.query(sql, [notebookId, pageSize, offset]),
        db.query(countSql, [notebookId])
      ]);
      
      return {
        list: results,
        total: countResults[0].total,
        page,
        pageSize,
        totalPages: Math.ceil(countResults[0].total / pageSize)
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new Notebook();