package com.petshop;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@MapperScan({"com.petshop.mapper", "com.petshop.orderhub.mapper", "com.petshop.finance.mapper", "com.petshop.merchant.lifecycle.mapper"})
@EnableScheduling
public class PetManagementSystemApplication {
    public static void main(String[] args) {
        SpringApplication.run(PetManagementSystemApplication.class, args);
        System.out.println("启动成功");
    }
}
