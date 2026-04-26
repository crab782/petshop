package com.petshop.service;

import com.petshop.dto.FlashOrderDTO;
import com.petshop.dto.FlashSaleDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface FlashSaleService {
    
    FlashSaleDTO getFlashSaleById(Integer id);
    
    List<FlashSaleDTO> getAllFlashSales();
    
    Page<FlashSaleDTO> getFlashSales(Pageable pageable);
    
    Page<FlashSaleDTO> searchFlashSales(Integer merchantId, String keyword, String status, Pageable pageable);
    
    FlashSaleDTO createFlashSale(FlashSaleDTO flashSaleDTO);
    
    FlashSaleDTO updateFlashSale(FlashSaleDTO flashSaleDTO);
    
    void deleteFlashSale(Integer id);
    
    void batchDeleteFlashSales(List<Integer> ids);
    
    FlashSaleDTO startFlashSale(Integer id);
    
    FlashSaleDTO endFlashSale(Integer id);
    
    FlashOrderDTO placeFlashOrder(Integer flashId, Integer userId, Integer quantity);
    
    List<FlashOrderDTO> getFlashOrders(Integer flashId);
    
    Map<String, Object> getFlashSaleStatistics(Integer flashId);
    
    Page<FlashOrderDTO> getFlashOrderHistory(Integer userId, Pageable pageable);
    
    List<FlashSaleDTO> getActiveFlashSales();
}
