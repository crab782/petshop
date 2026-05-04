package com.petshop.config;

import org.springframework.beans.BeansException;
import org.springframework.beans.factory.config.ConfigurableListableBeanFactory;
import org.springframework.beans.factory.support.AbstractBeanDefinition;
import org.springframework.beans.factory.support.BeanDefinitionBuilder;
import org.springframework.beans.factory.support.BeanDefinitionRegistry;
import org.springframework.beans.factory.support.BeanDefinitionRegistryPostProcessor;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Service;

import java.io.File;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

/**
 * 自动为缺失的 CRM Service 接口创建动态代理实现
 * 这样即使某些 Service 没有实现类，应用也能正常启动
 */
@Configuration
public class MissingCrmServiceRegistrar implements BeanDefinitionRegistryPostProcessor {

    @Override
    public void postProcessBeanDefinitionRegistry(BeanDefinitionRegistry registry) throws BeansException {
        // List of CRM service interfaces that may be missing implementations
        String[] crmServiceInterfaces = {
            "com.petshop.service.crm.CrmCustomerServiceSatisfactionService",
            "com.petshop.service.crm.CrmCustomerServiceScriptService",
            "com.petshop.service.crm.CrmCustomerServiceTicketService",
            "com.petshop.service.crm.CrmMemberBenefitService",
            "com.petshop.service.crm.CrmMemberLevelService",
            "com.petshop.service.crm.CrmMemberPointsService",
            "com.petshop.service.crm.CrmMemberStatisticsService",
            "com.petshop.service.crm.CrmReputationIncentiveService",
            "com.petshop.service.crm.CrmReputationReviewService",
            "com.petshop.service.crm.CrmReputationStatisticsService",
            "com.petshop.service.crm.CrmUserBehaviorService",
            "com.petshop.service.crm.CrmUserProfileService",
            "com.petshop.service.crm.CrmUserRiskService",
            "com.petshop.service.crm.CrmUserTagService"
        };

        for (String interfaceName : crmServiceInterfaces) {
            try {
                Class<?> serviceInterface = Class.forName(interfaceName);
                String beanName = serviceInterface.getSimpleName();
                // Convert to camelCase for bean name
                beanName = Character.toLowerCase(beanName.charAt(0)) + beanName.substring(1);
                
                // Check if bean already exists
                if (!registry.containsBeanDefinition(beanName)) {
                    // Create a factory bean that will generate the proxy
                    BeanDefinitionBuilder builder = BeanDefinitionBuilder
                        .genericBeanDefinition(CrmServiceProxyFactory.class)
                        .addConstructorArgValue(serviceInterface);
                    
                    registry.registerBeanDefinition(beanName, builder.getBeanDefinition());
                }
            } catch (ClassNotFoundException e) {
                // Interface doesn't exist, skip
            }
        }
    }

    @Override
    public void postProcessBeanFactory(ConfigurableListableBeanFactory beanFactory) throws BeansException {
        // No-op
    }
}
