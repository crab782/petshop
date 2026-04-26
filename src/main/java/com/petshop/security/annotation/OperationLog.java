package com.petshop.security.annotation;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 操作日志注解
 * 用于标记需要记录操作日志的方法
 */
@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface OperationLog {

    /**
     * 操作类型
     */
    String operationType() default "OPERATION";

    /**
     * 操作对象类型
     */
    String objectType() default "";

    /**
     * 操作对象 ID 的参数名
     */
    String objectIdParam() default "id";

    /**
     * 操作描述
     */
    String description() default "";

    /**
     * 是否记录操作前数据
     */
    boolean recordBefore() default false;

    /**
     * 是否记录操作后数据
     */
    boolean recordAfter() default false;
}
