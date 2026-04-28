package com.petshop.enums;

import lombok.Getter;

@Getter
public enum MessageStatus {
    PENDING("pending", "待发送"),
    SENT("sent", "已发送"),
    DELIVERED("delivered", "已送达"),
    READ("read", "已读"),
    FAILED("failed", "发送失败");

    private final String code;
    private final String description;

    MessageStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }

    public static MessageStatus fromCode(String code) {
        for (MessageStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        return PENDING;
    }
}
