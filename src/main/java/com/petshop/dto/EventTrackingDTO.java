package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class EventTrackingDTO {

    @NotBlank(message = "事件ID不能为空")
    private String eventId;

    @NotBlank(message = "事件名称不能为空")
    @Pattern(regexp = "^[a-zA-Z0-9_]+$", message = "事件名称只能包含字母、数字和下划线")
    private String eventName;

    private String eventCategory;

    private Long userId;

    @NotBlank(message = "会话ID不能为空")
    private String sessionId;

    @NotBlank(message = "设备ID不能为空")
    private String deviceId;

    @Size(max = 512, message = "页面URL长度不能超过512个字符")
    private String pageUrl;

    @Size(max = 256, message = "页面标题长度不能超过256个字符")
    private String pageTitle;

    @Size(max = 512, message = "来源URL长度不能超过512个字符")
    private String referrer;

    private String deviceType;

    private String os;

    private String browser;

    private String screenResolution;

    @NotNull(message = "时间戳不能为空")
    private Long timestamp;

    private List<EventPropertyDTO> properties;
}
