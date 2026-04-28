package com.petshop.enums;

import lombok.Getter;

@Getter
public enum MessageType {
    SYSTEM("system", "系统消息"),
    ORDER("order", "订单消息"),
    PAYMENT("payment", "支付消息"),
    APPOINTMENT("appointment", "预约消息"),
    PROMOTION("promotion", "促销消息"),
    REMINDER("reminder", "提醒消息"),
    MARKETING("marketing", "营销消息");

    private final String code;
    private final String description;

    MessageType(String code, String description) {
        this.code = code;
        this.description = description;
    }

    public static MessageType fromCode(String code) {
        for (MessageType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return SYSTEM;
    }
}
