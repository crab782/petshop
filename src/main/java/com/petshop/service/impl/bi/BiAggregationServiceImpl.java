package com.petshop.service.impl.bi;

import com.petshop.service.bi.impl.BiAggregationServiceImpl;


import com.petshop.service.bi.BiAggregationService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;

@Service
public class BiAggregationServiceImpl implements BiAggregationService {

    @Override
    public void aggregateDailyStats() {
        // TODO: implement
    }

    @Override
    public void aggregateDailyStats(java.time.LocalDate date) {
        // TODO: implement
    }

    @Override
    public void aggregateMonthlyStats() {
        // TODO: implement
    }

    @Override
    public void aggregateMonthlyStats(java.time.YearMonth month) {
        // TODO: implement
    }

    @Override
    public void aggregateMerchantStats() {
        // TODO: implement
    }

    @Override
    public void aggregateServiceStats() {
        // TODO: implement
    }

    @Override
    public void aggregateProductStats() {
        // TODO: implement
    }

    @Override
    public void clearDailyStats(java.time.LocalDate date) {
        // TODO: implement
    }

    @Override
    public void clearMonthlyStats(java.time.YearMonth month) {
        // TODO: implement
    }
}
