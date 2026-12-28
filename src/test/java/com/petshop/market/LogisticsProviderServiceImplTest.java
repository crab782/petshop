package com.petshop.market;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.LogisticsProvider;
import com.petshop.service.market.impl.LogisticsProviderServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("market 模块 LogisticsProviderServiceImpl 单元测试（stub 行为）")
class LogisticsProviderServiceImplTest {

    private LogisticsProviderServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new LogisticsProviderServiceImpl();
    }

    private void assertStub(ApiResponse<?> response, String method) {
        assertThat(response).as(method).isNotNull();
        assertThat(response.getCode()).as(method + " code").isEqualTo(200);
        assertThat(response.isSuccess()).as(method + " success").isTrue();
        // ApiResponse.success(null) 命中 success(String message) 重载，message 为 null
        assertThat(response.getMessage()).as(method + " message").isNull();
        assertThat(response.getData()).as(method + " data").isNull();
    }

    @Test
    @DisplayName("分页查询物流商返回成功空数据")
    void getProviderPageReturnsEmptySuccess() {
        assertStub(service.getProviderPage("顺丰", 1, 1, 1, 10), "getProviderPage");
    }

    @Test
    @DisplayName("物流商详情返回成功空数据")
    void getProviderDetailReturnsEmptySuccess() {
        assertStub(service.getProviderDetail(1L), "getProviderDetail");
    }

    @Test
    @DisplayName("提交物流商申请返回成功空数据")
    void submitApplicationReturnsEmptySuccess() {
        LogisticsProvider provider = new LogisticsProvider();
        assertStub(service.submitApplication(provider), "submitApplication");
    }

    @Test
    @DisplayName("审核物流商返回成功空数据")
    void auditProviderReturnsEmptySuccess() {
        assertStub(service.auditProvider(1L, 1, "通过"), "auditProvider");
    }

    @Test
    @DisplayName("更新物流商状态返回成功空数据")
    void updateProviderStatusReturnsEmptySuccess() {
        assertStub(service.updateProviderStatus(1L, 2), "updateProviderStatus");
    }

    @Test
    @DisplayName("删除物流商返回成功空数据")
    void deleteProviderReturnsEmptySuccess() {
        assertStub(service.deleteProvider(1L), "deleteProvider");
    }

    @Test
    @DisplayName("查询可用物流商返回成功空数据")
    void getAvailableProvidersReturnsEmptySuccess() {
        assertStub(service.getAvailableProviders(1, "北京"), "getAvailableProviders");
    }

    @Test
    @DisplayName("自动分配物流商返回成功空数据")
    void autoAssignProviderReturnsEmptySuccess() {
        assertStub(service.autoAssignProvider(1L, "地址", 1), "autoAssignProvider");
    }

    @Test
    @DisplayName("计算运费返回成功空数据")
    void calculateShippingFeeReturnsEmptySuccess() {
        assertStub(service.calculateShippingFee(1L, BigDecimal.ONE, "北京"), "calculateShippingFee");
    }

    @Test
    @DisplayName("物流商统计返回成功空数据")
    void getProviderStatisticsReturnsEmptySuccess() {
        assertStub(service.getProviderStatistics(1L), "getProviderStatistics");
    }

    @Test
    @DisplayName("物流商排行返回成功空数据")
    void getProviderRankingReturnsEmptySuccess() {
        assertStub(service.getProviderRanking("rating", 10), "getProviderRanking");
    }

    @Test
    @DisplayName("更新物流商评分返回成功空数据")
    void updateProviderRatingReturnsEmptySuccess() {
        assertStub(service.updateProviderRating(1L, new BigDecimal("4.5")), "updateProviderRating");
    }

    @Test
    @DisplayName("冷链物流商列表返回成功空数据")
    void getColdChainProvidersReturnsEmptySuccess() {
        assertStub(service.getColdChainProviders(), "getColdChainProviders");
    }

    @Test
    @DisplayName("货到付款物流商列表返回成功空数据")
    void getCodProvidersReturnsEmptySuccess() {
        assertStub(service.getCodProviders(), "getCodProviders");
    }

    @Test
    @DisplayName("物流商对比返回成功空数据")
    void compareProvidersReturnsEmptySuccess() {
        assertStub(service.compareProviders(List.of(1L, 2L)), "compareProviders");
    }
}
