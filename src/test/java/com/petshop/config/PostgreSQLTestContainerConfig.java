package com.petshop.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.testcontainers.containers.PostgreSQLContainer;

import javax.sql.DataSource;

@TestConfiguration
public class PostgreSQLTestContainerConfig {
    private static final PostgreSQLContainer<?> postgresContainer;
    
    static {
        postgresContainer = new PostgreSQLContainer<>("postgres:18")
            .withDatabaseName("petshop_test")
            .withUsername("test")
            .withPassword("test");
        postgresContainer.start();
    }
    
    @Bean
    @Primary
    public DataSource dataSource() {
        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(postgresContainer.getJdbcUrl());
        config.setUsername(postgresContainer.getUsername());
        config.setPassword(postgresContainer.getPassword());
        config.setDriverClassName(postgresContainer.getDriverClassName());
        return new HikariDataSource(config);
    }
}
