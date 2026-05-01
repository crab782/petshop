package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 公文阅读记录实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_document_read")
@Schema(description = "公文阅读记录")
public class OaDocumentRead {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 公文 ID
     */
    @Schema(description = "公文 ID")
    private Integer documentId;

    /**
     * 阅读人 ID（商家用户 ID）
     */
    @Schema(description = "阅读人 ID")
    private Integer readerId;

    /**
     * 用户 ID
     */
    @Schema(description = "用户 ID")
    private Long userId;

    /**
     * 阅读人姓名
     */
    @Schema(description = "阅读人姓名")
    private String readerName;

    /**
     * 阅读人部门
     */
    @Schema(description = "阅读人部门")
    private String department;

    /**
     * 是否已确认（0-未确认，1-已确认）
     */
    @Schema(description = "是否已确认")
    private Boolean isConfirmed;

    /**
     * 确认时间
     */
    @Schema(description = "确认时间")
    private LocalDateTime confirmedAt;

    /**
     * 阅读时间
     */
    @Schema(description = "阅读时间")
    private LocalDateTime readAt;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
