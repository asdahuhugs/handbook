const db = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

class User {
  constructor() {
    this.table = 'user';
  }

  // 创建用户
  async create(userData) {
    const { username, phone, email, password, avatar, avatar_frame, nickname_decor, gender, birthday, signature } = userData;
    
    // 密码加密
    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10);
    
    const sql = `
      INSERT INTO ${this.table} (username, phone, email, password, avatar, avatar_frame, nickname_decor, gender, birthday, signature, create_time, update_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;
    
    const params = [username, phone, email, hashedPassword, avatar, avatar_frame, nickname_decor, gender, birthday, signature];
    
    try {
      const result = await db.query(sql, params);
      return {
        id: result.insertId,
        username,
        phone,
        email,
        avatar,
        avatar_frame,
        nickname_decor,
        gender,
        birthday,
        signature
      };
    } catch (error) {
      throw error;
    }
  }

  // 根据ID获取用户
  async getById(id) {
    const sql = `
      SELECT id, username, phone, email, avatar, avatar_frame, nickname_decor, gender, birthday, signature, 
             login_time, login_device, notification_sound, notify_mute, font_size, 
             effect_strength, sound_volume, delete_status, create_time, update_time
      FROM ${this.table}
      WHERE id = ? AND delete_status = 0
    `;
    
    try {
      const results = await db.query(sql, [id]);
      return results[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // 根据用户名获取用户
  async getByUsername(username) {
    const sql = `
      SELECT * FROM ${this.table} WHERE username = ? AND delete_status = 0
    `;
    
    try {
      const results = await db.query(sql, [username]);
      return results[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // 根据手机号获取用户
  async getByPhone(phone) {
    const sql = `
      SELECT * FROM ${this.table} WHERE phone = ? AND delete_status = 0
    `;
    
    try {
      const results = await db.query(sql, [phone]);
      return results[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // 根据邮箱获取用户
  async getByEmail(email) {
    const sql = `
      SELECT * FROM ${this.table} WHERE email = ? AND delete_status = 0
    `;
    
    try {
      const results = await db.query(sql, [email]);
      return results[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // 更新用户信息
  async update(id, userData) {
    // 排除密码和删除状态
    const { password, delete_status, ...updateData } = userData;
    
    if (password) {
      updateData.password = await bcrypt.hash(password, parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10);
    }
    
    updateData.update_time = new Date();
    
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    const placeholders = fields.map(field => `${field} = ?`).join(', ');
    
    const sql = `
      UPDATE ${this.table}
      SET ${placeholders}
      WHERE id = ?
    `;
    
    values.push(id);
    
    try {
      await db.query(sql, values);
      return await this.getById(id);
    } catch (error) {
      throw error;
    }
  }

  // 删除用户（软删除）
  async delete(id) {
    const sql = `
      UPDATE ${this.table}
      SET delete_status = 1, update_time = NOW()
      WHERE id = ?
    `;
    
    try {
      const result = await db.query(sql, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  // 验证密码
  async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // 生成JWT token
  generateToken(user) {
    const payload = {
      id: user.id,
      username: user.username,
      phone: user.phone,
      email: user.email
    };
    
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
  }

  // 验证JWT token
  verifyToken(token) {
    return new Promise((resolve, reject) => {
      jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(decoded);
      });
    });
  }

  // 更新登录状态
  async updateLoginStatus(id, device) {
    const sql = `
      UPDATE ${this.table}
      SET login_time = NOW(), login_device = ?
      WHERE id = ?
    `;
    
    try {
      await db.query(sql, [device, id]);
      return true;
    } catch (error) {
      throw error;
    }
  }

  // 检查用户名是否存在
  async checkUsernameExists(username) {
    const sql = `
      SELECT COUNT(*) AS count FROM ${this.table} WHERE username = ? AND delete_status = 0
    `;
    
    try {
      const results = await db.query(sql, [username]);
      return results[0].count > 0;
    } catch (error) {
      throw error;
    }
  }

  // 检查手机号是否存在
  async checkPhoneExists(phone) {
    const sql = `
      SELECT COUNT(*) AS count FROM ${this.table} WHERE phone = ? AND delete_status = 0
    `;
    
    try {
      const results = await db.query(sql, [phone]);
      return results[0].count > 0;
    } catch (error) {
      throw error;
    }
  }

  // 检查邮箱是否存在
  async checkEmailExists(email) {
    const sql = `
      SELECT COUNT(*) AS count FROM ${this.table} WHERE email = ? AND delete_status = 0
    `;
    
    try {
      const results = await db.query(sql, [email]);
      return results[0].count > 0;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new User();