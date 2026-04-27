package com.petshop.service.promotion;

import com.petshop.dto.promotion.PromotionFlashSaleDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

/**
 * 秒杀活动服务接口
 */
public interface PromotionFlashSaleService {

    /**
     * 根据 ID 获取秒杀活动
     */
    PromotionFlashSaleDTO getById(Integer id);

    /**
     * 获取商家所有秒杀活动
     */
    List<PromotionFlashSaleDTO> getByMerchantId(Integer merchantId);

    /**
     * 分页获取秒杀活动列表
     */
    Page<PromotionFlashSaleDTO> getAll(Pageable pageable);

    /**
     * 搜索秒杀活动
     */
    Page<PromotionFlashSaleDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable);

    /**
     * 创建秒杀活动
     */
    PromotionFlashSaleDTO create(PromotionFlashSaleDTO dto);

    /**
     * 更新秒杀活动
     */
    PromotionFlashSaleDTO update(PromotionFlashSaleDTO dto);

    /**
     * 删除秒杀活动
     */
    void delete(Integer id);

    /**
     * 批量删除秒杀活动
     */
    void batchDelete(List<Integer> ids);

    /**
     * 开始活动
     */
    PromotionFlashSaleDTO start(Integer id);

    /**
     * 结束活动
     */
    PromotionFlashSaleDTO end(Integer id);

    /**
     * 参与秒杀
     */
    Map<String, Object> joinFlashSale(Integer flashId, Integer userId, Integer quantity);

    /**
     * 获取秒杀订单
     */
    List<Map<String, Object>> getFlashOrders(Integer flashId);

    /**
     * 获取秒杀统计
     */
    Map<String, Object> getStatistics(Integer flashId);

    /**
     * 获取进行中的秒杀
     */
    List<PromotionFlashSaleDTO> getActiveFlashSales();
}
