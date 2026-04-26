package com.petshop.security.annotation;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 数据权限注解
 * 用于标记需要数据权限过滤的方法
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface DataPermission {
    
    /**
     * 数据权限字段名
     * 默认为 merchant_id，用于过滤数据
     */
    String field() default "merchant_id";
    
    /**
     * 是否忽略数据权限（仅管理员可用）
     * 默认 false
     */
    boolean ignore() default false;
    
    /**
     * 自定义过滤条件
     * 例如："status = 'approved'"
     */
    String additionalFilter() default "";
}
