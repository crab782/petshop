package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Schema(description = "灰度发布创建请求")
public class GrayReleaseRequest {

    @Schema(description = "灰度发布名称", required = true)
    private String name;

    @Schema(description = "灰度发布描述")
    private String description;

    @Schema(description = "服务名称", required = true)
    private String serviceName;

    @Schema(description = "版本号", required = true)
    private String version;

    @Schema(description = "灰度比例(0-100)", required = true)
    private Integer grayRatio;

    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    private LocalDateTime endTime;

    @Schema(description = "创建者ID")
    private Integer creatorId;

    @Schema(description = "灰度规则列表")
    private List<GrayRuleRequest> rules;

    @Schema(description = "白名单用户列表")
    private List<GrayWhitelistRequest> whitelist;

    @Data
    @Schema(description = "灰度规则请求")
    public static class GrayRuleRequest {
        
        @Schema(description = "规则类型: region(地区), user_level(用户等级), device(设备类型)")
        private String ruleType;

        @Schema(description = "规则键")
        private String ruleKey;

        @Schema(description = "规则值")
        private String ruleValue;

        @Schema(description = "操作符: eq(等于), ne(不等于), in(包含), not_in(不包含)")
        private String operator;

        @Schema(description = "优先级")
        private Integer priority;
    }

    @Data
    @Schema(description = "灰度白名单请求")
    public static class GrayWhitelistRequest {
        
        @Schema(description = "用户ID")
        private Integer userId;

        @Schema(description = "用户类型: user(普通用户), merchant(商家), admin(管理员)")
        private String userType;

        @Schema(description = "加入原因")
        private String reason;
    }
}
