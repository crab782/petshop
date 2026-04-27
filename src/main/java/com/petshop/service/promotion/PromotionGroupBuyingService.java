package com.petshop.service.promotion;

import com.petshop.dto.promotion.PromotionGroupBuyingDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

/**
 * 拼团活动服务接口
 */
public interface PromotionGroupBuyingService {

    /**
     * 根据 ID 获取拼团活动
     */
    PromotionGroupBuyingDTO getById(Integer id);

    /**
     * 获取商家所有拼团活动
     */
    List<PromotionGroupBuyingDTO> getByMerchantId(Integer merchantId);

    /**
     * 分页获取拼团活动列表
     */
    Page<PromotionGroupBuyingDTO> getAll(Pageable pageable);

    /**
     * 搜索拼团活动
     */
    Page<PromotionGroupBuyingDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable);

    /**
     * 创建拼团活动
     */
    PromotionGroupBuyingDTO create(PromotionGroupBuyingDTO dto);

    /**
     * 更新拼团活动
     */
    PromotionGroupBuyingDTO update(PromotionGroupBuyingDTO dto);

    /**
     * 删除拼团活动
     */
    void delete(Integer id);

    /**
     * 批量删除拼团活动
     */
    void batchDelete(List<Integer> ids);

    /**
     * 开始活动
     */
    PromotionGroupBuyingDTO start(Integer id);

    /**
     * 结束活动
     */
    PromotionGroupBuyingDTO end(Integer id);

    /**
     * 参与拼团
     */
    Map<String, Object> joinGroupBuying(Integer groupId, Integer userId, Integer quantity, String groupNo);

    /**
     * 获取拼团订单
     */
    List<Map<String, Object>> getGroupOrders(Integer groupId);

    /**
     * 获取拼团统计
     */
    Map<String, Object> getStatistics(Integer groupId);

    /**
     * 检查拼团是否成功
     */
    void checkGroupSuccess(Integer groupNo);

    /**
     * 处理拼团失败退款
     */
    void handleGroupFailure(Integer groupNo);
}
