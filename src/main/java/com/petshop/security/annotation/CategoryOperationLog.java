package com.petshop.security.annotation;

import java.lang.annotation.*;

@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface CategoryOperationLog {

    String operationType();

    String targetType();

    String targetIdParam() default "id";

    String description() default "";
}
