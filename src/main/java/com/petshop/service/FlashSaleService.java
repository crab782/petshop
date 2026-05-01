package com.petshop.service;

import com.petshop.dto.FlashSaleCreateRequest;
import com.petshop.dto.FlashSaleParticipateRequest;
import com.petshop.dto.FlashOrderDTO;
import com.petshop.dto.FlashSaleDTO;
import com.petshop.entity.FlashSale;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface FlashSaleService {

    FlashSale createFlashSale(FlashSaleCreateRequest request);

    FlashSale participateFlashSale(Long flashSaleId, FlashSaleParticipateRequest request);

    Map<String, Object> getFlashSaleStatistics(Long flashSaleId);

    Map<String, Object> getFlashSaleStatistics(Integer flashSaleId);

    List<FlashSale> getActiveFlashSales();

    FlashOrderDTO placeFlashOrder(Integer flashSaleId, Integer userId, Integer quantity);

    List<FlashOrderDTO> getFlashOrders(Integer flashSaleId);

    Page<FlashOrderDTO> getFlashOrderHistory(Integer userId, Pageable pageable);

    Page<FlashSaleDTO> getFlashSales(Pageable pageable);

    Page<FlashSaleDTO> searchFlashSales(Integer merchantId, String keyword, String status, Pageable pageable);

    FlashSaleDTO getFlashSaleById(Integer id);

    FlashSaleDTO createFlashSale(FlashSaleDTO flashSaleDTO);

    FlashSaleDTO updateFlashSale(FlashSaleDTO flashSaleDTO);

    void deleteFlashSale(Integer id);

    void batchDeleteFlashSales(List<Integer> ids);

    FlashSaleDTO startFlashSale(Integer id);

    FlashSaleDTO endFlashSale(Integer id);

    List<FlashSaleDTO> getActiveFlashSaleDTOs();
}
