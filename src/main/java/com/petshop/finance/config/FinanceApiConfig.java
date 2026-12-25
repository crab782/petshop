package com.petshop.finance.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

import java.util.concurrent.Executor;
import java.util.concurrent.Executors;

@Configuration
@EnableConfigurationProperties({
        InsuranceApiConfig.class,
        InstallmentApiConfig.class,
        CreditApiConfig.class
})
public class FinanceApiConfig {

    @Bean
    @Primary
    public RestTemplate financeRestTemplate() {
        RestTemplate restTemplate = new RestTemplate();
        return restTemplate;
    }

    @Bean
    public Executor financeAsyncExecutor() {
        return Executors.newFixedThreadPool(5);
    }
}
