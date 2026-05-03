package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.FlashOrderDTO;
import com.petshop.dto.FlashSaleCreateRequest;
import com.petshop.dto.FlashSaleDTO;
import com.petshop.dto.FlashSaleParticipateRequest;
import com.petshop.entity.FlashSale;

import java.util.List;
import java.util.Map;

public interface FlashSaleService {

    FlashSale createFlashSale(FlashSaleCreateRequest request);

    FlashSaleDTO createFlashSale(FlashSaleDTO request);

    FlashSale participateFlashSale(Long flashSaleId, FlashSaleParticipateRequest request);

    Map<String, Object> getFlashSaleStatistics(Long flashSaleId);

    Map<String, Object> getFlashSaleStatistics(Integer flashSaleId);

    List<FlashSale> getActiveFlashSales();

    List<FlashSaleDTO> getActiveFlashSalesDTO();

    Page<FlashSaleDTO> getFlashSales(int page, int pageSize);

    Page<FlashSaleDTO> searchFlashSales(Integer merchantId, String keyword, String status, int page, int pageSize);

    FlashSaleDTO getFlashSaleById(Integer id);

    FlashSaleDTO updateFlashSale(FlashSaleDTO flashSaleDTO);

    void deleteFlashSale(Integer id);

    void batchDeleteFlashSales(List<Integer> ids);

    FlashSaleDTO startFlashSale(Integer id);

    FlashSaleDTO endFlashSale(Integer id);

    FlashOrderDTO placeFlashOrder(Integer id, Integer userId, Integer quantity);

    List<FlashOrderDTO> getFlashOrders(Integer id);

    Page<FlashOrderDTO> getFlashOrderHistory(Integer userId, int page, int pageSize);
}
