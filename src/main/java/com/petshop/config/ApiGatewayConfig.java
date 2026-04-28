package com.petshop.config;

import com.petshop.interceptor.ApiGatewayInterceptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ApiGatewayConfig implements WebMvcConfigurer {

    @Autowired
    private ApiGatewayInterceptor apiGatewayInterceptor;

    @Value("${api.gateway.path-patterns:/api/gateway/**}")
    private String[] pathPatterns;

    @Value("${api.gateway.exclude-patterns:/api/gateway/public/**,/api/gateway/health}")
    private String[] excludePatterns;

    @Value("${api.gateway.order:0}")
    private int order;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(apiGatewayInterceptor)
                .addPathPatterns(pathPatterns)
                .excludePathPatterns(excludePatterns)
                .order(order);
    }
}
