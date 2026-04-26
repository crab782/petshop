package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ViolationRequest;
import com.petshop.entity.pms.PmsViolationRecord;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * 违规记录服务接口
 * 用于记录和处理商家服务违规行为
 */
public interface PmsViolationRecordService extends IService<PmsViolationRecord> {

    /**
     * 分页查询违规记录列表
     *
     * @param merchantId 商家 ID
     * @param serviceId 服务 ID
     * @param violationType 违规类型
     * @param status 处理状态
     * @param pageable 分页参数
     * @return 违规记录列表分页数据
     */
    Page<PmsViolationRecord> listViolations(Integer merchantId, Integer serviceId, String violationType, String status, Pageable pageable);

    /**
     * 根据 ID 查询违规记录详情
     *
     * @param id 违规记录 ID
     * @return 违规记录详情
     */
    PmsViolationRecord getById(Integer id);

    /**
     * 创建违规记录
     *
     * @param request 违规请求
     * @return 创建的违规记录
     */
    PmsViolationRecord create(ViolationRequest request);

    /**
     * 处理违规记录
     *
     * @param id 违规记录 ID
     * @param penaltyType 处罚类型
     * @param penaltyAmount 罚款金额
     * @param handlerId 处理人 ID
     * @return 更新后的违规记录
     */
    PmsViolationRecord handleViolation(Integer id, String penaltyType, BigDecimal penaltyAmount, Integer handlerId);

    /**
     * 更新违规记录状态
     *
     * @param id 违规记录 ID
     * @param status 状态
     */
    void updateStatus(Integer id, String status);

    /**
     * 关闭违规记录
     *
     * @param id 违规记录 ID
     * @param handlerId 处理人 ID
     */
    void closeViolation(Integer id, Integer handlerId);

    /**
     * 批量处理违规记录
     *
     * @param ids 违规记录 ID 列表
     * @param penaltyType 处罚类型
     * @param penaltyAmount 罚款金额
     * @param handlerId 处理人 ID
     */
    void batchHandle(List<Integer> ids, String penaltyType, BigDecimal penaltyAmount, Integer handlerId);

    /**
     * 统计商家违规次数
     *
     * @param merchantId 商家 ID
     * @param status 状态
     * @return 违规次数
     */
    long countByMerchantId(Integer merchantId, String status);

    /**
     * 统计违规类型分布
     *
     * @param merchantId 商家 ID
     * @return 违规类型 - 次数映射
     */
    java.util.Map<String, Long> countByViolationType(Integer merchantId);

    /**
     * 查询待处理的违规记录
     *
     * @return 待处理违规记录列表
     */
    List<PmsViolationRecord> listPendingViolations();

    /**
     * 查询商家的违规历史
     *
     * @param merchantId 商家 ID
     * @param limit 返回数量限制
     * @return 违规记录列表
     */
    List<PmsViolationRecord> getViolationHistory(Integer merchantId, int limit);

    /**
     * 检查商家是否有严重违规记录
     *
     * @param merchantId 商家 ID
     * @return 是否有严重违规
     */
    boolean hasSeriousViolation(Integer merchantId);
}
