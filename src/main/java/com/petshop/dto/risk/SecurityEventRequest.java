package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 安全事件请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "安全事件请求")
public class SecurityEventRequest {

    @Schema(description = "事件 ID")
    private Long id;

    @Schema(description = "事件类型：login-登录安全，data-数据安全，system-系统安全，network-网络安全，attack-攻击事件")
    @Pattern(regexp = "^(login|data|system|network|attack)$", message = "事件类型无效")
    private String eventType;

    @Schema(description = "事件级别：low-低级，medium-中级，high-高级，critical-紧急")
    @Pattern(regexp = "^(low|medium|high|critical)$", message = "事件级别无效")
    private String eventLevel;

    @Schema(description = "事件状态：pending-待处理，investigating-调查中，mitigating-缓解中，resolved-已解决，closed-已关闭")
    @Pattern(regexp = "^(pending|investigating|mitigating|resolved|closed)$", message = "事件状态无效")
    private String eventStatus;

    @Schema(description = "影响范围：user-单个用户，merchant-单个商家，system-系统级，platform-平台级")
    @Pattern(regexp = "^(user|merchant|system|platform)$", message = "影响范围无效")
    private String impactScope;

    @Schema(description = "开始时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建安全事件请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建安全事件请求")
    public static class CreateRequest {
        @NotBlank(message = "事件类型不能为空")
        private String eventType;

        @NotBlank(message = "事件级别不能为空")
        private String eventLevel;

        @NotBlank(message = "事件标题不能为空")
        private String eventTitle;

        @NotBlank(message = "事件描述不能为空")
        private String eventDescription;

        @NotBlank(message = "影响范围不能为空")
        private String impactScope;

        private Integer affectedUsers;
        private String attackSourceIp;
        private String targetType;
        private Long targetId;
    }

    /**
     * 更新安全事件请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新安全事件请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|investigating|mitigating|resolved|closed)$", message = "事件状态无效")
        private String eventStatus;

        @Size(max = 2000, message = "处理说明不能超过 2000 字符")
        private String processNote;

        private Long processorId;
    }

    /**
     * 批量处理请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量处理请求")
    public static class BatchProcessRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "事件状态不能为空")
        private String eventStatus;

        @NotNull(message = "处理人 ID 不能为空")
        private Long processorId;

        private String processNote;
    }
}
