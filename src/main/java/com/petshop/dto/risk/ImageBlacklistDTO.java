package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 图片审核黑名单 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "图片审核黑名单信息")
public class ImageBlacklistDTO {

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "图片哈希值")
    private String imageHash;

    @Schema(description = "图片 URL")
    private String imageUrl;

    @Schema(description = "黑名单类型：abuse/dirty_environment/illegal/fake/other")
    private String blacklistType;

    @Schema(description = "拉黑原因")
    private String reason;

    @Schema(description = "实体类型：user/merchant/product/service")
    private String entityType;

    @Schema(description = "实体 ID")
    private Integer entityId;

    @Schema(description = "操作人 ID")
    private Integer operatorId;

    @Schema(description = "过期时间")
    private LocalDateTime expiresAt;

    @Schema(description = "状态：active/expired/removed")
    private String status;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
