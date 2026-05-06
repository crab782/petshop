package com.petshop.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "database")
public class DatabaseProperties {

    private String type;

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public DatabaseType getDatabaseType() {
        if (type == null || type.trim().isEmpty()) {
            return null;
        }
        return DatabaseType.fromCode(type);
    }

    public boolean isExplicitTypeConfigured() {
        return type != null && !type.trim().isEmpty();
    }
}
