package com.petshop.enums;

import lombok.Getter;

@Getter
public enum SendStatus {
    PENDING("pending", "待发送"),
    SENDING("sending", "发送中"),
    SUCCESS("success", "发送成功"),
    FAILED("failed", "发送失败");

    private final String code;
    private final String description;

    SendStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }

    public static SendStatus fromCode(String code) {
        for (SendStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        return PENDING;
    }
}
