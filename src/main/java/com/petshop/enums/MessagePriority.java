package com.petshop.enums;

import lombok.Getter;

@Getter
public enum MessagePriority {
    LOW(1, "低"),
    NORMAL(2, "普通"),
    HIGH(3, "高"),
    URGENT(4, "紧急");

    private final int level;
    private final String description;

    MessagePriority(int level, String description) {
        this.level = level;
        this.description = description;
    }

    public int getLevel() { return level; }
    public String getDescription() { return description; }

    public static MessagePriority fromLevel(int level) {
        for (MessagePriority priority : values()) {
            if (priority.getLevel() == level) {
                return priority;
            }
        }
        return NORMAL;
    }
}
