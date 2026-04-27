package com.petshop.annotation;

import java.lang.annotation.*;

@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RiskAuditLog {
    
    String contentType() default "";
    
    String contentIdParam() default "";
    
    String action() default "";
    
    String reason() default "";
    
    boolean recordDetails() default true;
}
