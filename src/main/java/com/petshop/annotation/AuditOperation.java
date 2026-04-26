package com.petshop.annotation;

import java.lang.annotation.*;

/**
 * 审计操作注解
 */
@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface AuditOperation {

    /**
     * 操作模块
     */
    String module() default "";

    /**
     * 操作类型（CREATE, UPDATE, DELETE, QUERY, EXPORT, IMPORT 等）
     */
    String type() default "OTHER";

    /**
     * 操作描述
     */
    String description() default "";

    /**
     * 操作目标 ID（支持 SpEL 表达式）
     */
    String targetId() default "";

    /**
     * 操作目标名称（支持 SpEL 表达式）
     */
    String targetName() default "";

    /**
     * 是否记录请求参数
     */
    boolean recordParams() default true;

    /**
     * 是否记录响应数据
     */
    boolean recordResponse() default false;

    /**
     * 是否记录数据变更（前后对比）
     */
    boolean recordDiff() default false;
}
