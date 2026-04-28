package com.petshop.security.annotation;

import java.lang.annotation.*;

/**
 * 当前用户注解
 * 用于方法参数上，自动注入当前登录用户的 ID
 */
@Target(ElementType.PARAMETER)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface CurrentUser {
}
