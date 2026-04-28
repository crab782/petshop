package com.petshop.enums;

import lombok.Getter;

@Getter
public enum MessageChannel {
    IN_APP("in_app", "站内信"),
    EMAIL("email", "邮件"),
    SMS("sms", "短信");

    private final String code;
    private final String description;

    MessageChannel(String code, String description) {
        this.code = code;
        this.description = description;
    }

    public static MessageChannel fromCode(String code) {
        for (MessageChannel channel : values()) {
            if (channel.getCode().equals(code)) {
                return channel;
            }
        }
        return IN_APP;
    }
}
