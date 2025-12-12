const express = require('express');
const router = express.Router();
const User = require('../models/user');
const authMiddleware = require('../middlewares/auth');

// 注册用户
router.post('/register', async (req, res) => {
  try {
    const { username, phone, email, password, avatar, avatar_frame, nickname_decor, gender, birthday, signature } = req.body;
    
    // 检查用户名是否已存在
    if (await User.checkUsernameExists(username)) {
      return res.status(400).json({
        success: false,
        message: '用户名已存在啦～换一个可爱的昵称吧✨'
      });
    }
    
    // 检查手机号是否已存在
    if (phone && await User.checkPhoneExists(phone)) {
      return res.status(400).json({
        success: false,
        message: '手机号已被注册啦～换一个吧✨'
      });
    }
    
    // 检查邮箱是否已存在
    if (email && await User.checkEmailExists(email)) {
      return res.status(400).json({
        success: false,
        message: '邮箱已被注册啦～换一个吧✨'
      });
    }
    
    // 创建用户
    const user = await User.create({
      username,
      phone,
      email,
      password,
      avatar: avatar || 'default_avatar.png',
      avatar_frame: avatar_frame || 'default',
      nickname_decor: nickname_decor || '',
      gender: gender || 0,
      birthday,
      signature: signature || ''
    });
    
    res.status(201).json({
      success: true,
      message: '注册成功～欢迎加入可爱手账✨',
      data: user
    });
  } catch (error) {
    console.error('注册失败:', error.message);
    res.status(500).json({
      success: false,
      message: '注册失败～请稍后重试🥺'
    });
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { username, password, phone, smsCode } = req.body;
    let user;
    
    // 账号密码登录
    if (username && password) {
      // 查找用户（支持用户名或手机号登录）
      user = await User.getByUsername(username) || await User.getByPhone(username);
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: '用户名或密码错误～再试一次吧🥺'
        });
      }
      
      // 验证密码
      const isPasswordValid = await User.verifyPassword(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: '用户名或密码错误～再试一次吧🥺'
        });
      }
    }
    // 手机号验证码登录（简化版，实际需验证验证码）
    else if (phone && smsCode) {
      user = await User.getByPhone(phone);
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: '手机号未注册～先去注册吧✨'
        });
      }
      
      // 这里应该验证验证码，简化处理
      if (smsCode !== '123456') {
        return res.status(401).json({
          success: false,
          message: '验证码错误～再试一次吧🥺'
        });
      }
    }
    else {
      return res.status(400).json({
        success: false,
        message: '请输入正确的登录信息✨'
      });
    }
    
    // 生成JWT token
    const token = User.generateToken(user);
    
    // 更新登录状态
    await User.updateLoginStatus(user.id, req.headers['user-agent']);
    
    res.status(200).json({
      success: true,
      message: '登录成功～欢迎回来🥰',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          phone: user.phone,
          email: user.email,
          avatar: user.avatar,
          avatar_frame: user.avatar_frame,
          nickname_decor: user.nickname_decor,
          gender: user.gender,
          birthday: user.birthday,
          signature: user.signature,
          notification_sound: user.notification_sound,
          notify_mute: user.notify_mute,
          font_size: user.font_size,
          effect_strength: user.effect_strength,
          sound_volume: user.sound_volume
        }
      }
    });
  } catch (error) {
    console.error('登录失败:', error.message);
    res.status(500).json({
      success: false,
      message: '登录失败～请稍后重试🥺'
    });
  }
});

// 获取当前用户信息
router.get('/current', authMiddleware, async (req, res) => {
  try {
    const user = await User.getById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在～请重新登录🥺'
      });
    }
    
    res.status(200).json({
      success: true,
      message: '获取用户信息成功✨',
      data: user
    });
  } catch (error) {
    console.error('获取用户信息失败:', error.message);
    res.status(500).json({
      success: false,
      message: '获取用户信息失败～请稍后重试🥺'
    });
  }
});

// 更新用户信息
router.put('/update', authMiddleware, async (req, res) => {
  try {
    const { username, phone, email, avatar, avatar_frame, nickname_decor, gender, birthday, signature } = req.body;
    
    // 检查用户名是否已被其他用户使用
    if (username) {
      const existingUser = await User.getByUsername(username);
      if (existingUser && existingUser.id !== req.user.id) {
        return res.status(400).json({
          success: false,
          message: '用户名已存在啦～换一个可爱的昵称吧✨'
        });
      }
    }
    
    // 检查手机号是否已被其他用户使用
    if (phone) {
      const existingUser = await User.getByPhone(phone);
      if (existingUser && existingUser.id !== req.user.id) {
        return res.status(400).json({
          success: false,
          message: '手机号已被注册啦～换一个吧✨'
        });
      }
    }
    
    // 检查邮箱是否已被其他用户使用
    if (email) {
      const existingUser = await User.getByEmail(email);
      if (existingUser && existingUser.id !== req.user.id) {
        return res.status(400).json({
          success: false,
          message: '邮箱已被注册啦～换一个吧✨'
        });
      }
    }
    
    // 更新用户信息
    const updatedUser = await User.update(req.user.id, {
      username,
      phone,
      email,
      avatar,
      avatar_frame,
      nickname_decor,
      gender,
      birthday,
      signature
    });
    
    res.status(200).json({
      success: true,
      message: '用户信息更新成功✨',
      data: updatedUser
    });
  } catch (error) {
    console.error('更新用户信息失败:', error.message);
    res.status(500).json({
      success: false,
      message: '更新用户信息失败～请稍后重试🥺'
    });
  }
});

// 更新密码
router.put('/update-password', authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    
    // 获取当前用户
    const user = await User.getByUsername(req.user.username);
    
    // 验证旧密码
    const isPasswordValid = await User.verifyPassword(oldPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '旧密码错误～再试一次吧🥺'
      });
    }
    
    // 更新密码
    await User.update(req.user.id, { password: newPassword });
    
    res.status(200).json({
      success: true,
      message: '密码更新成功～要记住新密码哦✨'
    });
  } catch (error) {
    console.error('更新密码失败:', error.message);
    res.status(500).json({
      success: false,
      message: '更新密码失败～请稍后重试🥺'
    });
  }
});

// 获取用户设置
router.get('/settings', authMiddleware, async (req, res) => {
  try {
    const user = await User.getById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在～请重新登录🥺'
      });
    }
    
    const settings = {
      notification_sound: user.notification_sound,
      notify_mute: user.notify_mute,
      font_size: user.font_size,
      effect_strength: user.effect_strength,
      sound_volume: user.sound_volume
    };
    
    res.status(200).json({
      success: true,
      message: '获取用户设置成功✨',
      data: settings
    });
  } catch (error) {
    console.error('获取用户设置失败:', error.message);
    res.status(500).json({
      success: false,
      message: '获取用户设置失败～请稍后重试🥺'
    });
  }
});

// 更新用户设置
router.put('/settings', authMiddleware, async (req, res) => {
  try {
    const { notification_sound, notify_mute, font_size, effect_strength, sound_volume } = req.body;
    
    // 更新用户设置
    const updatedUser = await User.update(req.user.id, {
      notification_sound,
      notify_mute,
      font_size,
      effect_strength,
      sound_volume
    });
    
    const settings = {
      notification_sound: updatedUser.notification_sound,
      notify_mute: updatedUser.notify_mute,
      font_size: updatedUser.font_size,
      effect_strength: updatedUser.effect_strength,
      sound_volume: updatedUser.sound_volume
    };
    
    res.status(200).json({
      success: true,
      message: '用户设置更新成功✨',
      data: settings
    });
  } catch (error) {
    console.error('更新用户设置失败:', error.message);
    res.status(500).json({
      success: false,
      message: '更新用户设置失败～请稍后重试🥺'
    });
  }
});

// 退出登录
router.post('/logout', authMiddleware, async (req, res) => {
  try {
    // 这里可以添加退出登录逻辑，如清除token黑名单等
    res.status(200).json({
      success: true,
      message: '退出登录成功～下次见哦✨'
    });
  } catch (error) {
    console.error('退出登录失败:', error.message);
    res.status(500).json({
      success: false,
      message: '退出登录失败～请稍后重试🥺'
    });
  }
});

module.exports = router;