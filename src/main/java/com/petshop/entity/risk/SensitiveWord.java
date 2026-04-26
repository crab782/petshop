package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 敏感词实体
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@TableName("risk_sensitive_word")
@Schema(description = "敏感词")
public class SensitiveWord {
    @TableId(type = IdType.AUTO)
    @Schema(description = "ID")
    private Long id;

    @Schema(description = "敏感词内容")
    private String word;

    @Schema(description = "敏感词类型：political-政治，porn-色情，violence-暴力，abuse-辱骂，ad-广告，custom-自定义")
    private String wordType;

    @Schema(description = "敏感级别：low-低级，medium-中级，high-高级")
    private String sensitivityLevel;

    @Schema(description = "匹配模式：exact-精确匹配，fuzzy-模糊匹配，regex-正则匹配")
    private String matchPattern;

    @Schema(description = "替换词")
    private String replacement;

    @Schema(description = "启用状态")
    private Boolean enabled;

    @Schema(description = "创建人 ID")
    private Long creatorId;

    @Schema(description = "更新人 ID")
    private Long updaterId;

    @Schema(description = "创建时间")
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
