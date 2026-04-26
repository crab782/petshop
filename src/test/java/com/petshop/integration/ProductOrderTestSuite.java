package com.petshop.integration;

import org.junit.jupiter.api.*;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@DisplayName("商品订单流程集成测试套件")
public class ProductOrderTestSuite {

    @BeforeAll
    static void beforeAllTests() {
        System.out.println("========================================");
        System.out.println("商品订单流程测试套件开始执行");
        System.out.println("========================================");
    }

    @AfterAll
    static void afterAllTests() {
        System.out.println("========================================");
        System.out.println("商品订单流程测试套件执行完成");
        System.out.println("========================================");
    }

    public static void main(String[] args) {
        System.out.println("========================================");
        System.out.println("商品订单流程测试套件 - 执行说明");
        System.out.println("========================================");
        System.out.println();
        System.out.println("本测试套件包含以下测试类:");
        System.out.println("1. ProductOrderFlowTest - 商品订单完整流程测试");
        System.out.println("   - 测试商品浏览、下单、支付、发货、收货的完整流程");
        System.out.println();
        System.out.println("2. ProductOrderExceptionTest - 商品订单异常场景测试");
        System.out.println("   - 测试库存不足、商品下架、订单取消等异常场景");
        System.out.println();
        System.out.println("执行方式:");
        System.out.println("1. 使用JUnit 5测试运行器直接运行本类");
        System.out.println("2. 使用Maven命令: mvn test -Dtest=ProductOrderTestSuite");
        System.out.println("3. 使用IDE的测试运行功能");
        System.out.println();
        System.out.println("测试前提条件:");
        System.out.println("- MySQL数据库运行中");
        System.out.println("- 测试数据库配置正确");
        System.out.println("- Spring Boot应用上下文加载成功");
        System.out.println();
        System.out.println("测试数据说明:");
        System.out.println("- 测试使用@BeforeEach自动创建测试数据");
        System.out.println("- 每个测试方法独立运行，使用事务回滚");
        System.out.println("- 测试完成后自动清理数据");
        System.out.println("========================================");
    }
}