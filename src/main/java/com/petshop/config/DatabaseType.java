package com.petshop.config;

public enum DatabaseType {
    MYSQL("mysql", "MySQL", "com.mysql.cj.jdbc.Driver", "org.hibernate.dialect.MySQLDialect"),
    
    POSTGRESQL("postgresql", "PostgreSQL", "org.postgresql.Driver", "org.hibernate.dialect.PostgreSQLDialect"),
    
    H2("h2", "H2 Database", "org.h2.Driver", "org.hibernate.dialect.H2Dialect");

    private final String code;
    private final String name;
    private final String driverClassName;
    private final String dialect;

    DatabaseType(String code, String name, String driverClassName, String dialect) {
        this.code = code;
        this.name = name;
        this.driverClassName = driverClassName;
        this.dialect = dialect;
    }

    public String getCode() {
        return code;
    }

    public String getName() {
        return name;
    }

    public String getDriverClassName() {
        return driverClassName;
    }

    public String getDialect() {
        return dialect;
    }

    public static DatabaseType fromCode(String code) {
        if (code == null || code.trim().isEmpty()) {
            return null;
        }
        for (DatabaseType type : values()) {
            if (type.code.equalsIgnoreCase(code)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Unknown database type: " + code);
    }

    public static DatabaseType fromUrl(String url) {
        if (url == null || url.trim().isEmpty()) {
            return null;
        }
        if (url.contains("mysql")) {
            return MYSQL;
        } else if (url.contains("postgresql") || url.contains("postgres")) {
            return POSTGRESQL;
        } else if (url.contains("h2")) {
            return H2;
        }
        return null;
    }
}
