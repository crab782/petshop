package com.petshop.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.testcontainers.containers.MySQLContainer;

import javax.sql.DataSource;

@TestConfiguration
public class MySQLTestContainerConfig {
    private static final MySQLContainer<?> mysqlContainer;
    
    static {
        mysqlContainer = new MySQLContainer<>("mysql:8.0")
            .withDatabaseName("petshop_test")
            .withUsername("test")
            .withPassword("test");
        mysqlContainer.start();
    }
    
    @Bean
    @Primary
    public DataSource dataSource() {
        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(mysqlContainer.getJdbcUrl());
        config.setUsername(mysqlContainer.getUsername());
        config.setPassword(mysqlContainer.getPassword());
        config.setDriverClassName(mysqlContainer.getDriverClassName());
        return new HikariDataSource(config);
    }
}
