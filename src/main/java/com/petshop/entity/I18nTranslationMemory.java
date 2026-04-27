package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 翻译记忆库实体类
 */
@Data
@TableName("i18n_translation_memory")
public class I18nTranslationMemory {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String sourceLanguage;

    private String targetLanguage;

    private String sourceText;

    private String targetText;

    private String contentType;

    private String context;

    private BigDecimal matchQuality;

    private Integer usageCount;

    private LocalDateTime lastUsedAt;

    private Long createdBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
