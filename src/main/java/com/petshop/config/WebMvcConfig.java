package com.petshop.config;

import com.petshop.interceptor.ApiAuditInterceptor;
import com.petshop.interceptor.LoginAuditInterceptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 拦截器配置
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Autowired
    private ApiAuditInterceptor apiAuditInterceptor;

    @Autowired
    private LoginAuditInterceptor loginAuditInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        // API 审计拦截器
        registry.addInterceptor(apiAuditInterceptor)
                .addPathPatterns("/api/**")
                .excludePathPatterns(
                        "/api/auth/**",
                        "/api/public/**",
                        "/api/actuator/**"
                )
                .order(1);

        // 登录审计拦截器
        registry.addInterceptor(loginAuditInterceptor)
                .addPathPatterns("/api/auth/login/**")
                .order(2);
    }
}
