-- 超可爱手账网页应用数据库表结构设计

-- 创建数据库
CREATE DATABASE IF NOT EXISTS cute_handbook DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE cute_handbook;

-- 1. 用户表 (user)
CREATE TABLE IF NOT EXISTS `user` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
  `username` VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  `phone` VARCHAR(20) UNIQUE COMMENT '手机号',
  `email` VARCHAR(100) UNIQUE COMMENT '邮箱',
  `password` VARCHAR(255) NOT NULL COMMENT '密码（BCrypt加密）',
  `avatar` VARCHAR(255) DEFAULT 'default_avatar.png' COMMENT '头像',
  `avatar_frame` VARCHAR(50) DEFAULT 'default' COMMENT '头像框',
  `nickname_decor` VARCHAR(50) DEFAULT '' COMMENT '昵称装饰',
  `gender` TINYINT DEFAULT 0 COMMENT '性别（0：未知，1：男，2：女）',
  `birthday` DATE COMMENT '生日',
  `signature` VARCHAR(200) DEFAULT '' COMMENT '个性签名',
  `login_time` DATETIME COMMENT '上次登录时间',
  `login_device` VARCHAR(100) COMMENT '登录设备',
  `notification_sound` VARCHAR(50) DEFAULT 'dingdong' COMMENT '通知音效',
  `notify_mute` TINYINT DEFAULT 0 COMMENT '免打扰（0：关闭，1：开启）',
  `font_size` TINYINT DEFAULT 2 COMMENT '字体大小（1-5档）',
  `effect_strength` TINYINT DEFAULT 2 COMMENT '动效强度（1-3档）',
  `sound_volume` TINYINT DEFAULT 5 COMMENT '音效音量（1-10档）',
  `delete_status` TINYINT DEFAULT 0 COMMENT '删除状态（0：正常，1：已删除）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_username` (`username`),
  INDEX `idx_phone` (`phone`),
  INDEX `idx_email` (`email`),
  INDEX `idx_delete_status` (`delete_status`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 2. 用户皮肤表 (user_skin)
CREATE TABLE IF NOT EXISTS `user_skin` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '皮肤ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `skin_type` TINYINT NOT NULL COMMENT '皮肤类型（0：预设，1：自定义）',
  `skin_theme` VARCHAR(50) NOT NULL COMMENT '主题名称',
  `background_path` VARCHAR(255) DEFAULT '' COMMENT '背景图片路径',
  `background_opacity` DECIMAL(3,2) DEFAULT 1.00 COMMENT '背景透明度',
  `main_color` VARCHAR(20) DEFAULT '#FFE6EA' COMMENT '主色调',
  `text_color` VARCHAR(20) DEFAULT '#333333' COMMENT '文字颜色',
  `border_color` VARCHAR(20) DEFAULT '#FF8C94' COMMENT '边框颜色',
  `decor_element` JSON DEFAULT '{}' COMMENT '装饰元素（JSON格式）',
  `scope` TINYINT DEFAULT 0 COMMENT '生效范围（0：全局，1：仅手账内，2：仅情侣手账）',
  `is_couple_sync` TINYINT DEFAULT 0 COMMENT '情侣同步（0：关闭，1：开启）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_skin_type` (`skin_type`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户皮肤表';

-- 3. 皮肤收藏表 (user_skin_collection)
CREATE TABLE IF NOT EXISTS `user_skin_collection` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '收藏ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `skin_id` INT NOT NULL COMMENT '皮肤ID',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`skin_id`) REFERENCES `user_skin` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_user_skin` (`user_id`, `skin_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_skin_id` (`skin_id`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='皮肤收藏表';

-- 4. 手账表 (notebook)
CREATE TABLE IF NOT EXISTS `notebook` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '手账ID',
  `user_id` INT NOT NULL COMMENT '创建者ID',
  `title` VARCHAR(100) NOT NULL COMMENT '手账标题',
  `template_type` VARCHAR(50) DEFAULT 'default' COMMENT '模板类型',
  `skin_id` INT COMMENT '皮肤ID',
  `is_private` TINYINT DEFAULT 0 COMMENT '是否私密（0：公开，1：私密）',
  `is_encrypt` TINYINT DEFAULT 0 COMMENT '是否加密（0：不加密，1：加密）',
  `encrypt_key` VARCHAR(255) COMMENT '加密密钥',
  `allow_comment` TINYINT DEFAULT 1 COMMENT '是否允许评论（0：不允许，1：允许）',
  `page_style` VARCHAR(50) DEFAULT 'default' COMMENT '页码样式',
  `delete_status` TINYINT DEFAULT 0 COMMENT '删除状态（0：正常，1：已删除）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`skin_id`) REFERENCES `user_skin` (`id`) ON DELETE SET NULL,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_skin_id` (`skin_id`),
  INDEX `idx_is_private` (`is_private`),
  INDEX `idx_delete_status` (`delete_status`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='手账表';

-- 5. 手账内容表 (notebook_content)
CREATE TABLE IF NOT EXISTS `notebook_content` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '内容ID',
  `notebook_id` INT NOT NULL COMMENT '手账ID',
  `page_num` INT NOT NULL COMMENT '页码',
  `text_content` LONGTEXT COMMENT '文字内容',
  `text_style` JSON DEFAULT '{}' COMMENT '文字样式（JSON格式）',
  `material_path` JSON DEFAULT '[]' COMMENT '素材路径（JSON数组）',
  `date_style` VARCHAR(50) DEFAULT 'default' COMMENT '日期样式',
  `audio_style` JSON DEFAULT '{}' COMMENT '音频样式（JSON格式）',
  `video_style` JSON DEFAULT '{}' COMMENT '视频样式（JSON格式）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE CASCADE,
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_page_num` (`page_num`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='手账内容表';

-- 6. 手账版本表 (notebook_version)
CREATE TABLE IF NOT EXISTS `notebook_version` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '版本ID',
  `notebook_id` INT NOT NULL COMMENT '手账ID',
  `content` LONGTEXT NOT NULL COMMENT '版本内容（JSON格式）',
  `operator_id` INT NOT NULL COMMENT '操作人ID',
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`operator_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_operator_id` (`operator_id`),
  INDEX `idx_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='手账版本表';

-- 7. 手账标签表 (notebook_tag)
CREATE TABLE IF NOT EXISTS `notebook_tag` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '标签ID',
  `notebook_id` INT NOT NULL COMMENT '手账ID',
  `tag_name` VARCHAR(50) NOT NULL COMMENT '标签名称',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE CASCADE,
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_tag_name` (`tag_name`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='手账标签表';

-- 8. 收藏表 (collection)
CREATE TABLE IF NOT EXISTS `collection` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '收藏ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `notebook_id` INT NOT NULL COMMENT '手账ID',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_user_notebook` (`user_id`, `notebook_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏表';

-- 9. 好友关系表 (friend_relation)
CREATE TABLE IF NOT EXISTS `friend_relation` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '关系ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `friend_id` INT NOT NULL COMMENT '好友ID',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '关系状态（0：申请中，1：已通过，2：已拒绝）',
  `remark` VARCHAR(50) DEFAULT '' COMMENT '好友备注',
  `group_name` VARCHAR(50) DEFAULT '普通好友' COMMENT '好友分组',
  `apply_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
  `create_time` DATETIME DEFAULT NULL COMMENT '通过时间',
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`friend_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_user_friend` (`user_id`, `friend_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_friend_id` (`friend_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_group_name` (`group_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='好友关系表';

-- 10. 情侣关系表 (couple_relation)
CREATE TABLE IF NOT EXISTS `couple_relation` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '情侣关系ID',
  `user1_id` INT NOT NULL COMMENT '用户1ID',
  `user2_id` INT NOT NULL COMMENT '用户2ID',
  `bind_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '绑定时间',
  `is_delete` TINYINT DEFAULT 0 COMMENT '是否解除（0：正常，1：已解除）',
  `delete_time` DATETIME DEFAULT NULL COMMENT '解除时间',
  `couple_skin_sync` TINYINT DEFAULT 0 COMMENT '情侣皮肤同步（0：关闭，1：开启）',
  `anniversary` JSON DEFAULT '[]' COMMENT '纪念日（JSON数组）',
  `remind_days` JSON DEFAULT '[1,3,7]' COMMENT '提前提醒天数（JSON数组）',
  FOREIGN KEY (`user1_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user2_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_couple` (`user1_id`, `user2_id`),
  INDEX `idx_user1_id` (`user1_id`),
  INDEX `idx_user2_id` (`user2_id`),
  INDEX `idx_is_delete` (`is_delete`),
  INDEX `idx_bind_time` (`bind_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='情侣关系表';

-- 11. 情侣涂鸦表 (couple_doodle)
CREATE TABLE IF NOT EXISTS `couple_doodle` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '涂鸦ID',
  `couple_id` INT NOT NULL COMMENT '情侣关系ID',
  `notebook_id` INT NOT NULL COMMENT '手账ID',
  `doodle_track` JSON NOT NULL COMMENT '涂鸦轨迹（JSON格式）',
  `operator_id` INT NOT NULL COMMENT '操作人ID',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (`couple_id`) REFERENCES `couple_relation` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`operator_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_couple_id` (`couple_id`),
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_operator_id` (`operator_id`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='情侣涂鸦表';

-- 12. 情侣统计表 (couple_statistics)
CREATE TABLE IF NOT EXISTS `couple_statistics` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '统计ID',
  `couple_id` INT NOT NULL COMMENT '情侣关系ID',
  `love_days` INT NOT NULL DEFAULT 0 COMMENT '恋爱天数',
  `edit_count_user1` INT NOT NULL DEFAULT 0 COMMENT '用户1编辑次数',
  `edit_count_user2` INT NOT NULL DEFAULT 0 COMMENT '用户2编辑次数',
  `interact_count` INT NOT NULL DEFAULT 0 COMMENT '互动次数',
  `keyword_cloud` JSON DEFAULT '{}' COMMENT '关键词云（JSON格式）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (`couple_id`) REFERENCES `couple_relation` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_couple` (`couple_id`),
  INDEX `idx_couple_id` (`couple_id`),
  INDEX `idx_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='情侣统计表';

-- 13. 回忆胶囊表 (couple_capsule)
CREATE TABLE IF NOT EXISTS `couple_capsule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '胶囊ID',
  `couple_id` INT NOT NULL COMMENT '情侣关系ID',
  `content` LONGTEXT NOT NULL COMMENT '胶囊内容',
  `media_path` VARCHAR(255) DEFAULT '' COMMENT '媒体文件路径',
  `unlock_time` DATETIME NOT NULL COMMENT '解锁时间',
  `is_encrypt` TINYINT DEFAULT 0 COMMENT '是否加密（0：不加密，1：加密）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (`couple_id`) REFERENCES `couple_relation` (`id`) ON DELETE CASCADE,
  INDEX `idx_couple_id` (`couple_id`),
  INDEX `idx_unlock_time` (`unlock_time`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='回忆胶囊表';

-- 14. 情侣打卡表 (couple_checkin)
CREATE TABLE IF NOT EXISTS `couple_checkin` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '打卡ID',
  `couple_id` INT NOT NULL COMMENT '情侣关系ID',
  `checkin_type` VARCHAR(50) NOT NULL COMMENT '打卡类型',
  `checkin_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '打卡时间',
  `achievement` VARCHAR(255) DEFAULT '' COMMENT '解锁成就',
  FOREIGN KEY (`couple_id`) REFERENCES `couple_relation` (`id`) ON DELETE CASCADE,
  INDEX `idx_couple_id` (`couple_id`),
  INDEX `idx_checkin_type` (`checkin_type`),
  INDEX `idx_checkin_time` (`checkin_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='情侣打卡表';

-- 15. 情侣手账历史表 (couple_notebook_history)
CREATE TABLE IF NOT EXISTS `couple_notebook_history` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '历史ID',
  `notebook_id` INT NOT NULL COMMENT '手账ID',
  `content` LONGTEXT NOT NULL COMMENT '历史内容（JSON格式）',
  `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '更新时间',
  `operator_id` INT NOT NULL COMMENT '操作人ID',
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`operator_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_operator_id` (`operator_id`),
  INDEX `idx_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='情侣手账历史表';

-- 16. 用户素材表 (user_material)
CREATE TABLE IF NOT EXISTS `user_material` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '素材ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `material_path` VARCHAR(255) NOT NULL COMMENT '素材路径',
  `category` VARCHAR(50) DEFAULT 'other' COMMENT '素材分类',
  `audit_status` TINYINT DEFAULT 0 COMMENT '审核状态（0：待审核，1：已通过，2：已拒绝）',
  `audit_note` VARCHAR(255) DEFAULT '' COMMENT '审核备注',
  `delete_status` TINYINT DEFAULT 0 COMMENT '删除状态（0：正常，1：已删除）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_category` (`category`),
  INDEX `idx_audit_status` (`audit_status`),
  INDEX `idx_delete_status` (`delete_status`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户素材表';

-- 17. 素材收藏表 (material_collection)
CREATE TABLE IF NOT EXISTS `material_collection` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '收藏ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `material_id` INT NOT NULL COMMENT '素材ID',
  `category_name` VARCHAR(50) DEFAULT '收藏' COMMENT '收藏分类名称',
  `is_top` TINYINT DEFAULT 0 COMMENT '是否置顶（0：不置顶，1：置顶）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`material_id`) REFERENCES `user_material` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_user_material` (`user_id`, `material_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_material_id` (`material_id`),
  INDEX `idx_is_top` (`is_top`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='素材收藏表';

-- 18. 节日素材表 (festival_material)
CREATE TABLE IF NOT EXISTS `festival_material` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '节日素材ID',
  `material_path` VARCHAR(255) NOT NULL COMMENT '素材路径',
  `festival_type` VARCHAR(50) NOT NULL COMMENT '节日类型',
  `valid_start` DATETIME NOT NULL COMMENT '有效期开始时间',
  `valid_end` DATETIME NOT NULL COMMENT '有效期结束时间',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_festival_type` (`festival_type`),
  INDEX `idx_valid_start` (`valid_start`),
  INDEX `idx_valid_end` (`valid_end`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='节日素材表';

-- 19. 分享记录表 (share_record)
CREATE TABLE IF NOT EXISTS `share_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '分享记录ID',
  `notebook_id` INT NOT NULL COMMENT '手账ID',
  `share_user_id` INT NOT NULL COMMENT '分享者ID',
  `receive_user_id` INT NOT NULL COMMENT '接收者ID',
  `permission_type` TINYINT DEFAULT 0 COMMENT '权限类型（0：查看，1：编辑）',
  `share_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '分享时间',
  `view_record` JSON DEFAULT '[]' COMMENT '查看记录（JSON数组）',
  `edit_record` JSON DEFAULT '[]' COMMENT '编辑记录（JSON数组）',
  `is_recall` TINYINT DEFAULT 0 COMMENT '是否撤回（0：未撤回，1：已撤回）',
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`share_user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`receive_user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_share_user_id` (`share_user_id`),
  INDEX `idx_receive_user_id` (`receive_user_id`),
  INDEX `idx_is_recall` (`is_recall`),
  INDEX `idx_share_time` (`share_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分享记录表';

-- 20. 点赞表 (like_record)
CREATE TABLE IF NOT EXISTS `like_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '点赞ID',
  `notebook_id` INT NOT NULL COMMENT '手账ID',
  `user_id` INT NOT NULL COMMENT '点赞用户ID',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '点赞时间',
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_notebook_user` (`notebook_id`, `user_id`),
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='点赞表';

-- 21. 评论表 (comment)
CREATE TABLE IF NOT EXISTS `comment` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '评论ID',
  `notebook_id` INT NOT NULL COMMENT '手账ID',
  `user_id` INT NOT NULL COMMENT '评论用户ID',
  `content` TEXT NOT NULL COMMENT '评论内容',
  `parent_id` INT DEFAULT 0 COMMENT '父评论ID（0：顶级评论）',
  `is_report` TINYINT DEFAULT 0 COMMENT '是否举报（0：正常，1：已举报）',
  `audit_status` TINYINT DEFAULT 0 COMMENT '审核状态（0：待审核，1：已通过，2：已拒绝）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_parent_id` (`parent_id`),
  INDEX `idx_is_report` (`is_report`),
  INDEX `idx_audit_status` (`audit_status`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评论表';

-- 22. 好友互动表 (friend_interact)
CREATE TABLE IF NOT EXISTS `friend_interact` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '互动ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `friend_id` INT NOT NULL COMMENT '好友ID',
  `interact_type` VARCHAR(50) NOT NULL COMMENT '互动类型',
  `content` TEXT COMMENT '互动内容',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '互动时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`friend_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_friend_id` (`friend_id`),
  INDEX `idx_interact_type` (`interact_type`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='好友互动表';

-- 23. 通知表 (notification)
CREATE TABLE IF NOT EXISTS `notification` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '通知ID',
  `user_id` INT NOT NULL COMMENT '接收用户ID',
  `type` VARCHAR(50) NOT NULL COMMENT '通知类型',
  `content` TEXT NOT NULL COMMENT '通知内容',
  `jump_url` VARCHAR(255) DEFAULT '' COMMENT '跳转链接',
  `is_read` TINYINT DEFAULT 0 COMMENT '是否已读（0：未读，1：已读）',
  `is_mute` TINYINT DEFAULT 0 COMMENT '是否免打扰（0：否，1：是）',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_type` (`type`),
  INDEX `idx_is_read` (`is_read`),
  INDEX `idx_is_mute` (`is_mute`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知表';

-- 24. 心情记录表 (mood_record)
CREATE TABLE IF NOT EXISTS `mood_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '心情记录ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `mood_type` VARCHAR(50) NOT NULL COMMENT '心情类型',
  `notebook_id` INT COMMENT '关联手账ID',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`notebook_id`) REFERENCES `notebook` (`id`) ON DELETE SET NULL,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_mood_type` (`mood_type`),
  INDEX `idx_notebook_id` (`notebook_id`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='心情记录表';

-- 25. 回收站表 (recycle_bin)
CREATE TABLE IF NOT EXISTS `recycle_bin` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '回收站ID',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `type` VARCHAR(50) NOT NULL COMMENT '类型（手账/素材）',
  `related_id` INT NOT NULL COMMENT '关联ID',
  `delete_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '删除时间',
  `restore_time` DATETIME DEFAULT NULL COMMENT '恢复时间',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_type` (`type`),
  INDEX `idx_related_id` (`related_id`),
  INDEX `idx_delete_time` (`delete_time`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='回收站表';

-- 初始化数据

-- 插入默认用户（用于测试）
INSERT INTO `user` (`username`, `phone`, `email`, `password`, `avatar`, `avatar_frame`, `nickname_decor`, `gender`, `birthday`, `signature`) 
VALUES ('test_user', '13800138000', 'test@example.com', '$2a$10$eQ5g5Z6eQ7r8t9y0u1i2o3p4a5s6d7f8g9h0j1k2l3m4n5b6v7c8x9z0', 'default_avatar.png', 'default', '', 0, '2000-01-01', '这是一个测试用户✨')
ON DUPLICATE KEY UPDATE update_time = NOW();

-- 插入默认皮肤
INSERT INTO `user_skin` (`user_id`, `skin_type`, `skin_theme`, `main_color`, `text_color`, `border_color`, `scope`, `is_couple_sync`) 
VALUES (1, 0, '樱花物语', '#FFE6EA', '#333333', '#FF8C94', 0, 0),
       (1, 0, '小熊软糖', '#FFF4D2', '#333333', '#FFD700', 0, 0),
       (1, 0, '奶油甜点', '#F0E6FF', '#333333', '#DDA0DD', 0, 0)
ON DUPLICATE KEY UPDATE update_time = NOW();

-- 插入默认手账
INSERT INTO `notebook` (`user_id`, `title`, `template_type`, `is_private`, `allow_comment`, `page_style`) 
VALUES (1, '我的第一本手账', 'default', 0, 1, 'default')
ON DUPLICATE KEY UPDATE update_time = NOW();

-- 插入默认手账内容
INSERT INTO `notebook_content` (`notebook_id`, `page_num`, `text_content`, `text_style`) 
VALUES (1, 1, '这是我的第一页手账内容✨', '{"fontSize": 16, "fontColor": "#333333", "fontFamily": "Comic Neue"}')
ON DUPLICATE KEY UPDATE update_time = NOW();

-- 插入默认手账标签
INSERT INTO `notebook_tag` (`notebook_id`, `tag_name`) 
VALUES (1, '日常'), (1, '可爱')
ON DUPLICATE KEY UPDATE update_time = NOW();

-- 插入默认节日素材
INSERT INTO `festival_material` (`material_path`, `festival_type`, `valid_start`, `valid_end`) 
VALUES ('festival/spring_festival.png', '春节', '2025-01-01', '2025-12-31'),
       ('festival/valentine.png', '情人节', '2025-01-01', '2025-12-31'),
       ('festival/christmas.png', '圣诞节', '2025-01-01', '2025-12-31')
ON DUPLICATE KEY UPDATE update_time = NOW();

-- 插入默认敏感词列表
CREATE TABLE IF NOT EXISTS `sensitive_words` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `word` VARCHAR(50) NOT NULL UNIQUE,
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `sensitive_words` (`word`) VALUES
('敏感词1'), ('敏感词2'), ('敏感词3')
ON DUPLICATE KEY UPDATE id = id;