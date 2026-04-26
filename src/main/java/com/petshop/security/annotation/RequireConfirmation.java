package com.petshop.security.annotation;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 二次确认注解
 * 用于标记需要二次确认的敏感操作
 */
@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RequireConfirmation {

    /**
     * 确认提示消息
     */
    String message() default "确定要执行此操作吗？";

    /**
     * 操作类型
     */
    String operationType() default "SENSITIVE_OPERATION";

    /**
     * 是否需要验证码
     */
    boolean requireCaptcha() default false;

    /**
     * 需要密码验证
     */
    boolean requirePassword() default false;
}
