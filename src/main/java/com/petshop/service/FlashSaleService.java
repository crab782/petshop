package com.petshop.service;

import com.petshop.dto.FlashSaleCreateRequest;
import com.petshop.dto.FlashSaleParticipateRequest;
import com.petshop.entity.FlashSale;

import java.util.List;
import java.util.Map;

public interface FlashSaleService {

    FlashSale createFlashSale(FlashSaleCreateRequest request);

    FlashSale participateFlashSale(Long flashSaleId, FlashSaleParticipateRequest request);

    Map<String, Object> getFlashSaleStatistics(Long flashSaleId);

    List<FlashSale> getActiveFlashSales();
}
