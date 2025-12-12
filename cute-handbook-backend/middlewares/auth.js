const User = require('../models/user');

/**
 * 认证中间件
 * 验证JWT token，保护需要登录的路由
 */
const authMiddleware = async (req, res, next) => {
  try {
    // 从请求头获取token
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '登录过期啦～重新抱抱我登录吧🥺',
        code: 'UNAUTHORIZED'
      });
    }
    
    // 提取token
    const token = authHeader.split(' ')[1];
    
    // 验证token
    const decoded = await User.verifyToken(token);
    
    // 检查用户是否存在
    const user = await User.getById(decoded.id);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户不存在～请重新登录🥺',
        code: 'USER_NOT_FOUND'
      });
    }
    
    // 检查用户是否已被删除
    if (user.delete_status === 1) {
      return res.status(401).json({
        success: false,
        message: '账号已被删除～请重新注册🥺',
        code: 'USER_DELETED'
      });
    }
    
    // 将用户信息挂载到请求对象上
    req.user = decoded;
    next();
  } catch (error) {
    console.error('认证失败:', error.message);
    
    let message = '登录过期啦～重新抱抱我登录吧🥺';
    let code = 'UNAUTHORIZED';
    
    if (error.name === 'TokenExpiredError') {
      message = '登录过期啦～重新抱抱我登录吧🥺';
      code = 'TOKEN_EXPIRED';
    } else if (error.name === 'JsonWebTokenError') {
      message = '登录信息有误～请重新登录🥺';
      code = 'INVALID_TOKEN';
    }
    
    res.status(401).json({
      success: false,
      message,
      code
    });
  }
};

/**
 * 可选认证中间件
 * 不强制要求登录，但如果有有效的token，会将用户信息挂载到请求对象上
 */
const optionalAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = await User.verifyToken(token);
      const user = await User.getById(decoded.id);
      
      if (user && user.delete_status === 0) {
        req.user = decoded;
      }
    }
    
    next();
  } catch (error) {
    // 认证失败不影响后续请求
    next();
  }
};

module.exports = authMiddleware;
module.exports.optionalAuth = optionalAuthMiddleware;