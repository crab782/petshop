package com.petshop.config;

import org.springframework.beans.factory.FactoryBean;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.lang.reflect.Proxy;
import java.util.*;

/**
 * 为 CRM Service 接口创建动态代理实现
 * 返回默认值以允许应用正常启动
 */
public class CrmServiceProxyFactory implements FactoryBean<Object> {

    private final Class<?> serviceInterface;

    public CrmServiceProxyFactory(Class<?> serviceInterface) {
        this.serviceInterface = serviceInterface;
    }

    @Override
    public Object getObject() {
        return Proxy.newProxyInstance(
            serviceInterface.getClassLoader(),
            new Class<?>[]{serviceInterface},
            new CrmServiceInvocationHandler()
        );
    }

    @Override
    public Class<?> getObjectType() {
        return serviceInterface;
    }

    @Override
    public boolean isSingleton() {
        return true;
    }

    private static class CrmServiceInvocationHandler implements InvocationHandler {

        @Override
        public Object invoke(Object proxy, Method method, Object[] args) throws Throwable {
            Class<?> returnType = method.getReturnType();

            // Handle primitive types
            if (returnType == boolean.class) return false;
            if (returnType == int.class) return 0;
            if (returnType == long.class) return 0L;
            if (returnType == double.class) return 0.0;
            if (returnType == float.class) return 0.0f;
            if (returnType == byte.class) return (byte) 0;
            if (returnType == short.class) return (short) 0;
            if (returnType == char.class) return '\u0000';

            // Handle common return types
            if (returnType == String.class) return "";
            if (returnType == List.class) return Collections.emptyList();
            if (returnType == Set.class) return Collections.emptySet();
            if (returnType == Map.class) return Collections.emptyMap();
            if (returnType == Optional.class) return Optional.empty();
            if (returnType.isArray()) return java.lang.reflect.Array.newInstance(returnType.getComponentType(), 0);

            // Handle Page objects (MyBatis-Plus)
            if (returnType.getName().contains("Page")) {
                try {
                    // Try to create a new instance with default constructor
                    return returnType.getDeclaredConstructor().newInstance();
                } catch (Exception e) {
                    // Fallback: try to find a constructor with int, int parameters
                    try {
                        return returnType.getDeclaredConstructor(int.class, int.class).newInstance(1, 10);
                    } catch (Exception ex) {
                        return null;
                    }
                }
            }

            // Handle entity objects - try to create a new instance
            if (!returnType.isInterface() && !Modifier.isAbstract(returnType.getModifiers())) {
                try {
                    return returnType.getDeclaredConstructor().newInstance();
                } catch (Exception e) {
                    // If no default constructor, return null
                    return null;
                }
            }

            // For interfaces or abstract classes, return null
            return null;
        }
    }
}
