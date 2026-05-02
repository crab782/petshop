package com.petshop.security.interceptor;

import com.petshop.security.model.MerchantUserDetails;
import lombok.extern.slf4j.Slf4j;
import org.apache.ibatis.executor.Executor;
import org.apache.ibatis.mapping.BoundSql;
import org.apache.ibatis.mapping.MappedStatement;
import org.apache.ibatis.mapping.SqlCommandType;
import org.apache.ibatis.plugin.Invocation;
import org.apache.ibatis.session.ResultHandler;
import org.apache.ibatis.session.RowBounds;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Objects;

/**
 * 数据权限拦截器
 * 自动为商家端查询添加 merchant_id 过滤条件
 */
@Component
@Slf4j
public class DataPermissionInterceptor implements org.apache.ibatis.plugin.Interceptor {
    
    @Override
    public Object intercept(Invocation invocation) throws Throwable {
        Object[] args = invocation.getArgs();
        MappedStatement ms = (MappedStatement) args[0];
        Object parameter = args[1];
        RowBounds rowBounds = (RowBounds) args[2];
        ResultHandler<?> resultHandler = (ResultHandler<?>) args[3];
        Executor executor = (Executor) invocation.getTarget();
        
        if (SqlCommandType.SELECT == ms.getSqlCommandType()) {
            Object currentUser = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            
            if (currentUser instanceof MerchantUserDetails) {
                MerchantUserDetails userDetails = (MerchantUserDetails) currentUser;
                Integer merchantId = userDetails.getMerchantId();
                
                log.debug("数据权限过滤 - 用户：{}, 商家 ID: {}", userDetails.getUsername(), merchantId);
                
                if (merchantId != null) {
                    args[1] = addMerchantIdParameter(parameter, merchantId);
                }
            }
        }
        
        return invocation.proceed();
    }
    
    /**
     * 为查询参数添加 merchant_id
     */
    private Object addMerchantIdParameter(Object parameter, Integer merchantId) {
        if (parameter == null) {
            return merchantId;
        }
        
        if (parameter instanceof java.util.Map) {
            @SuppressWarnings("unchecked")
            java.util.Map<String, Object> map = (java.util.Map<String, Object>) parameter;
            map.putIfAbsent("merchantId", merchantId);
            return map;
        }
        
        return parameter;
    }
    
    @Override
    public Object plugin(Object target) {
        if (target instanceof Executor) {
            return org.apache.ibatis.plugin.Plugin.wrap(target, this);
        }
        return target;
    }
    
    @Override
    public void setProperties(java.util.Properties properties) {
    }
}
