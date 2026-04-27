package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 多语言内容实体类
 */
@Data
@TableName("i18n_content")
public class I18nContent {

    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 实体类型（如product, service, merchant等）
     */
    private String entityType;

    /**
     * 实体ID
     */
    private Long entityId;

    /**
     * 字段名称
     */
    private String fieldName;

    /**
     * 语言代码（如zh-CN, en-US, ja-JP等）
     */
    private String languageCode;

    /**
     * 翻译内容
     */
    private String content;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
