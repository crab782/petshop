package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.DocumentType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 公文实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_document")
@Schema(description = "公文")
public class OaDocument {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 商家 ID
     */
    @Schema(description = "商家 ID")
    private Long merchantId;

    /**
     * 创建人 ID
     */
    @Schema(description = "创建人 ID")
    private Long creatorId;

    /**
     * 公文标题
     */
    @Schema(description = "公文标题")
    private String title;

    /**
     * 公文内容
     */
    @Schema(description = "公文内容")
    private String content;

    /**
     * 公文类型
     */
    @Schema(description = "公文类型")
    private DocumentType type;

    /**
     * 公文编号
     */
    @Schema(description = "公文编号")
    private String documentNo;

    /**
     * 发布人 ID（商家用户 ID）
     */
    @Schema(description = "发布人 ID")
    private Integer publisherId;

    /**
     * 发布人姓名
     */
    @Schema(description = "发布人姓名")
    private String publisherName;

    /**
     * 发布部门
     */
    @Schema(description = "发布部门")
    private String department;

    /**
     * 公文状态
     */
    @Schema(description = "公文状态")
    private String status;

    /**
     * 附件 URL
     */
    @Schema(description = "附件 URL")
    private String attachmentUrl;

    /**
     * 阅读人数
     */
    @Schema(description = "阅读人数")
    private Integer readCount;

    /**
     * 是否需要确认（0-不需要，1-需要）
     */
    @Schema(description = "是否需要确认")
    private Boolean needConfirm;

    /**
     * 确认人数
     */
    @Schema(description = "确认人数")
    private Integer confirmCount;

    /**
     * 发布时间
     */
    @Schema(description = "发布时间")
    private LocalDateTime publishedAt;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
