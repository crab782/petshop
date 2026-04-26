package com.petshop.security.annotation;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 权限验证注解
 * 用于标记需要特定权限才能访问的方法
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RequirePermission {
    
    /**
     * 需要的权限代码数组（OR 关系，满足其一即可）
     * 例如：["service:create", "service:edit", "service:delete"]
     */
    String[] value() default {};
    
    /**
     * 需要的角色数组（OR 关系，满足其一即可）
     * 例如：["owner", "manager", "staff"]
     */
    String[] roles() default {};
    
    /**
     * 是否需要同时满足权限和角色（AND 关系）
     * 默认 false，表示满足权限或角色之一即可
     */
    boolean requireAll() default false;
    
    /**
     * 错误消息
     */
    String message() default "权限不足，无法访问该资源";
}
