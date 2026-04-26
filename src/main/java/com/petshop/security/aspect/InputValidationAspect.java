package com.petshop.security.aspect;

import com.petshop.exception.BusinessException;
import com.petshop.security.util.XssUtils;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;

/**
 * 输入验证切面
 * 拦截所有请求，验证输入是否包含 XSS 攻击
 */
@Aspect
@Component
@Slf4j
public class InputValidationAspect {

    @Pointcut("within(@org.springframework.web.bind.annotation.RestController *)")
    public void restControllerPointcut() {
    }

    @Before("restControllerPointcut()")
    public void validateInput(JoinPoint joinPoint) {
        ServletRequestAttributes attributes = 
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        
        if (attributes == null) {
            return;
        }

        HttpServletRequest request = attributes.getRequest();
        String method = request.getMethod();
        
        if (!"GET".equalsIgnoreCase(method)) {
            Object[] args = joinPoint.getArgs();
            for (Object arg : args) {
                if (arg instanceof String) {
                    String strArg = (String) arg;
                    if (XssUtils.containsXss(strArg)) {
                        log.warn("检测到潜在的 XSS 攻击：{}", strArg.substring(0, Math.min(100, strArg.length())));
                        throw new BusinessException("输入包含非法内容");
                    }
                } else if (arg instanceof Map) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> mapArg = (Map<String, Object>) arg;
                    for (Object value : mapArg.values()) {
                        if (value instanceof String) {
                            String strValue = (String) value;
                            if (XssUtils.containsXss(strValue)) {
                                log.warn("检测到潜在的 XSS 攻击：{}", strValue.substring(0, Math.min(100, strValue.length())));
                                throw new BusinessException("输入包含非法内容");
                            }
                        }
                    }
                }
            }
        }
    }
}
