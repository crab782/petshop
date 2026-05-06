package com.petshop.config;

import com.baomidou.mybatisplus.annotation.DbType;
import com.baomidou.mybatisplus.core.MybatisConfiguration;
import com.baomidou.mybatisplus.core.config.GlobalConfig;
import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;
import com.baomidou.mybatisplus.extension.plugins.MybatisPlusInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.PaginationInnerInterceptor;
import com.baomidou.mybatisplus.extension.spring.MybatisSqlSessionFactoryBean;
import org.apache.ibatis.reflection.MetaObject;
import org.apache.ibatis.session.SqlSessionFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

import javax.sql.DataSource;
import java.time.LocalDateTime;

@Configuration
public class MybatisPlusConfig {

    @Value("${spring.datasource.url}")
    private String datasourceUrl;

    private final DatabaseProperties databaseProperties;

    public MybatisPlusConfig(DatabaseProperties databaseProperties) {
        this.databaseProperties = databaseProperties;
    }

    @Bean
    public MybatisPlusInterceptor mybatisPlusInterceptor() {
        MybatisPlusInterceptor interceptor = new MybatisPlusInterceptor();
        DbType dbType = determineDbType();
        interceptor.addInnerInterceptor(new PaginationInnerInterceptor(dbType));
        return interceptor;
    }

    private DbType determineDbType() {
        if (databaseProperties != null && databaseProperties.isExplicitTypeConfigured()) {
            DatabaseType explicitType = databaseProperties.getDatabaseType();
            if (explicitType != null) {
                return mapToMybatisDbType(explicitType);
            }
        }
        
        DatabaseType detectedType = DatabaseType.fromUrl(datasourceUrl);
        if (detectedType != null) {
            return mapToMybatisDbType(detectedType);
        }
        
        return DbType.MYSQL;
    }

    private DbType mapToMybatisDbType(DatabaseType type) {
        return switch (type) {
            case POSTGRESQL -> DbType.POSTGRE_SQL;
            case H2 -> DbType.H2;
            case MYSQL -> DbType.MYSQL;
        };
    }

    @Bean
    public MetaObjectHandler metaObjectHandler() {
        return new MetaObjectHandler() {
            @Override
            public void insertFill(MetaObject metaObject) {
                this.strictInsertFill(metaObject, "createdAt", LocalDateTime.class, LocalDateTime.now());
                this.strictInsertFill(metaObject, "updatedAt", LocalDateTime.class, LocalDateTime.now());
            }

            @Override
            public void updateFill(MetaObject metaObject) {
                this.strictUpdateFill(metaObject, "updatedAt", LocalDateTime.class, LocalDateTime.now());
            }
        };
    }

    @Bean
    public SqlSessionFactory sqlSessionFactory(DataSource dataSource) throws Exception {
        MybatisSqlSessionFactoryBean factory = new MybatisSqlSessionFactoryBean();
        factory.setDataSource(dataSource);
        
        GlobalConfig globalConfig = new GlobalConfig();
        GlobalConfig.DbConfig dbConfig = new GlobalConfig.DbConfig();
        
        DatabaseType dbType = getDatabaseType();
        if (dbType == DatabaseType.POSTGRESQL || dbType == DatabaseType.H2) {
            dbConfig.setColumnFormat("\"%s\"");
            dbConfig.setTableFormat("\"%s\"");
        } else {
            dbConfig.setColumnFormat("`%s`");
            dbConfig.setTableFormat("`%s`");
        }
        
        globalConfig.setDbConfig(dbConfig);
        factory.setGlobalConfig(globalConfig);
        
        MybatisConfiguration configuration = new MybatisConfiguration();
        configuration.setMapUnderscoreToCamelCase(true);
        factory.setConfiguration(configuration);
        
        PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
        factory.setMapperLocations(resolver.getResources("classpath*:mapper/**/*.xml"));
        
        return factory.getObject();
    }

    private DatabaseType getDatabaseType() {
        if (databaseProperties != null && databaseProperties.isExplicitTypeConfigured()) {
            DatabaseType explicitType = databaseProperties.getDatabaseType();
            if (explicitType != null) {
                return explicitType;
            }
        }
        
        DatabaseType detectedType = DatabaseType.fromUrl(datasourceUrl);
        if (detectedType != null) {
            return detectedType;
        }
        
        return DatabaseType.MYSQL;
    }
}
