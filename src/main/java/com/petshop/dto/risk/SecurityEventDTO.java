package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 安全事件 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "安全事件信息")
public class SecurityEventDTO {

    @Schema(description = "事件 ID")
    private Long id;

    @Schema(description = "事件类型：login-登录安全，data-数据安全，system-系统安全，network-网络安全，attack-攻击事件")
    private String eventType;

    @Schema(description = "事件级别：low-低级，medium-中级，high-高级，critical-紧急")
    private String eventLevel;

    @Schema(description = "事件标题")
    private String eventTitle;

    @Schema(description = "事件描述")
    private String eventDescription;

    @Schema(description = "影响范围：user-单个用户，merchant-单个商家，system-系统级，platform-平台级")
    private String impactScope;

    @Schema(description = "受影响用户数")
    private Integer affectedUsers;

    @Schema(description = "攻击源 IP")
    private String attackSourceIp;

    @Schema(description = "攻击源地点")
    private String attackSourceLocation;

    @Schema(description = "目标对象类型")
    private String targetType;

    @Schema(description = "目标对象 ID")
    private Long targetId;

    @Schema(description = "事件状态：pending-待处理，investigating-调查中，mitigating-缓解中，resolved-已解决，closed-已关闭")
    private String eventStatus;

    @Schema(description = "处理人 ID")
    private Long processorId;

    @Schema(description = "处理时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime processTime;

    @Schema(description = "处理说明")
    private String processNote;

    @Schema(description = "事件发生时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime occurTime;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 事件详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class EventDetail {
        @Schema(description = "事件证据")
        private String evidence;

        @Schema(description = "事件影响评估")
        private String impactAssessment;

        @Schema(description = "处理建议")
        private String suggestedAction;

        @Schema(description = "技术细节")
        private String technicalDetails;
    }
}
