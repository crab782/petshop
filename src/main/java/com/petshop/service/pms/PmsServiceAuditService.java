package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ServiceAuditRequest;
import com.petshop.entity.pms.PmsServiceAudit;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * 服务审核服务接口
 */
public interface PmsServiceAuditService {

    /**
     * 分页查询服务审核列表
     *
     * @param merchantId 商家 ID
     * @param status 审核状态
     * @param auditType 审核类型
     * @param pageable 分页参数
     * @return 审核列表分页数据
     */
    Page<PmsServiceAudit> listAuditRecords(Integer merchantId, String status, String auditType, Pageable pageable);

    /**
     * 根据 ID 查询审核记录
     *
     * @param id 审核 ID
     * @return 审核记录
     */
    PmsServiceAudit getById(Integer id);

    /**
     * 创建服务审核记录
     *
     * @param request 审核请求
     * @param merchantId 商家 ID
     * @return 审核记录
     */
    PmsServiceAudit create(ServiceAuditRequest request, Integer merchantId);

    /**
     * 审核服务（平台管理员使用）
     *
     * @param id 审核 ID
     * @param status 审核状态
     * @param reason 审核原因
     * @param auditorId 审核人 ID
     */
    void audit(Integer id, String status, String reason, Integer auditorId);

    /**
     * 查询待审核记录数量
     *
     * @param merchantId 商家 ID
     * @return 待审核数量
     */
    long countPendingAudits(Integer merchantId);

    /**
     * 批量审核
     *
     * @param ids 审核 ID 列表
     * @param status 审核状态
     * @param reason 审核原因
     * @param auditorId 审核人 ID
     */
    void batchAudit(List<Integer> ids, String status, String reason, Integer auditorId);
}
