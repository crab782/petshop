package com.petshop.config;

import org.springframework.boot.web.servlet.MultipartConfigFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.unit.DataSize;

import jakarta.servlet.MultipartConfigElement;

/**
 * 文件上传安全配置
 * 限制文件大小和请求大小，防止文件上传攻击
 */
@Configuration
public class FileUploadSecurityConfig {

    /**
     * 文件上传配置
     */
    @Bean
    public MultipartConfigElement multipartConfigElement() {
        MultipartConfigFactory factory = new MultipartConfigFactory();
        
        // 单个文件最大大小：50MB
        factory.setMaxFileSize(DataSize.ofMegabytes(50));
        
        // 请求最大大小：100MB
        factory.setMaxRequestSize(DataSize.ofMegabytes(100));
        
        // 文件大小阈值：超过 1MB 写入磁盘
        factory.setFileSizeThreshold(DataSize.ofMegabytes(1));
        
        return factory.createMultipartConfig();
    }
}
