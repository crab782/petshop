package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiAggregationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiAggregationServiceImpl implements BiAggregationService {

    @Override
    public void aggregateDailyStats() {
        log.info("聚合每日统计数据");
        aggregateDailyStats(LocalDate.now());
    }

    @Override
    public void aggregateDailyStats(LocalDate date) {
        log.info("聚合每日统计数据：date={}", date);
    }

    @Override
    public void aggregateMonthlyStats() {
        log.info("聚合每月统计数据");
        aggregateMonthlyStats(YearMonth.now());
    }

    @Override
    public void aggregateMonthlyStats(YearMonth month) {
        log.info("聚合每月统计数据：month={}", month);
    }

    @Override
    public void aggregateMerchantStats() {
        log.info("聚合商家统计数据");
    }

    @Override
    public void aggregateServiceStats() {
        log.info("聚合服务统计数据");
    }

    @Override
    public void aggregateProductStats() {
        log.info("聚合商品统计数据");
    }

    @Override
    public void clearDailyStats(LocalDate date) {
        log.info("清除每日统计数据：date={}", date);
    }

    @Override
    public void clearMonthlyStats(YearMonth month) {
        log.info("清除每月统计数据：month={}", month);
    }
}
