package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 图片审核黑名单请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "图片审核黑名单请求")
public class ImageBlacklistRequest {

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "图片哈希值")
    private String imageHash;

    @Schema(description = "图片 URL")
    private String imageUrl;

    @Schema(description = "黑名单类型")
    private String blacklistType;

    @Schema(description = "拉黑原因")
    private String reason;

    @Schema(description = "实体类型")
    private String entityType;

    @Schema(description = "实体 ID")
    private Integer entityId;

    @Schema(description = "操作人 ID")
    private Integer operatorId;

    @Schema(description = "过期时间")
    private LocalDateTime expiresAt;

    @Schema(description = "状态")
    private String status;

    @Schema(description = "关键字搜索")
    private String keyword;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建黑名单记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建黑名单记录请求")
    public static class CreateRequest {
        @NotBlank(message = "图片哈希不能为空")
        @Size(max = 64, message = "图片哈希不能超过 64 字符")
        private String imageHash;

        @Size(max = 500, message = "图片 URL 不能超过 500 字符")
        private String imageUrl;

        @NotBlank(message = "黑名单类型不能为空")
        @Pattern(regexp = "^(abuse|dirty_environment|illegal|fake|other)$", message = "黑名单类型无效")
        private String blacklistType;

        @NotBlank(message = "拉黑原因不能为空")
        @Size(max = 500, message = "拉黑原因不能超过 500 字符")
        private String reason;

        @NotBlank(message = "实体类型不能为空")
        @Pattern(regexp = "^(user|merchant|product|service)$", message = "实体类型无效")
        private String entityType;

        @NotNull(message = "实体 ID 不能为空")
        private Integer entityId;

        private Integer operatorId;

        private LocalDateTime expiresAt;
    }

    /**
     * 更新黑名单记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新黑名单记录请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(abuse|dirty_environment|illegal|fake|other)$", message = "黑名单类型无效")
        private String blacklistType;

        @Size(max = 500, message = "拉黑原因不能超过 500 字符")
        private String reason;

        @Pattern(regexp = "^(active|expired|removed)$", message = "状态无效")
        private String status;

        private LocalDateTime expiresAt;
    }

    /**
     * 批量操作请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量操作请求")
    public static class BatchOperationRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "操作类型不能为空")
        @Pattern(regexp = "^(activate|expire|remove|delete)$", message = "操作类型无效")
        private String operation;
    }

    /**
     * 检查图片是否在黑名单中请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "检查黑名单请求")
    public static class CheckRequest {
        @NotBlank(message = "图片哈希不能为空")
        private String imageHash;
    }
}
