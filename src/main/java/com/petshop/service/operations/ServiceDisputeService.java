package com.petshop.service.operations;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.DisputeProcess;
import com.petshop.entity.ServiceDispute;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 服务纠纷管理 Service 接口
 */
public interface ServiceDisputeService extends IService<ServiceDispute> {

    /**
     * 分页查询服务纠纷列表
     *
     * @param merchantId  商家 ID
     * @param userId      用户 ID
     * @param status      纠纷状态
     * @param disputeType 纠纷类型
     * @param pageNum     页码
     * @param pageSize    每页大小
     * @return 服务纠纷分页数据
     */
    ApiResponse<Map<String, Object>> getServiceDisputePage(Long merchantId, Long userId, Integer status, Integer disputeType, Integer pageNum, Integer pageSize);

    /**
     * 查询服务纠纷详情
     *
     * @param id 纠纷 ID
     * @return 服务纠纷详情
     */
    ApiResponse<ServiceDispute> getServiceDisputeDetail(Long id);

    /**
     * 创建服务纠纷记录
     *
     * @param serviceDispute 服务纠纷信息
     * @return 创建的服务纠纷
     */
    ApiResponse<ServiceDispute> createServiceDispute(ServiceDispute serviceDispute);

    /**
     * 更新服务纠纷
     *
     * @param serviceDispute 服务纠纷信息
     * @return 更新结果
     */
    ApiResponse<String> updateServiceDispute(ServiceDispute serviceDispute);

    /**
     * 删除服务纠纷
     *
     * @param id 纠纷 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteServiceDispute(Long id);

    /**
     * 受理纠纷
     *
     * @param id       纠纷 ID
     * @param handlerId 处理人 ID
     * @param opinion  处理意见
     * @return 处理结果
     */
    ApiResponse<String> acceptDispute(Long id, Long handlerId, String opinion);

    /**
     * 处理纠纷
     *
     * @param id         纠纷 ID
     * @param handlerId  处理人 ID
     * @param result     处理结果：1-协商成功，2-仲裁成功，3-仲裁失败
     * @param refundAmount 退款金额
     * @param compensationAmount 赔偿金额
     * @param description 处理说明
     * @return 处理结果
     */
    ApiResponse<String> handleDispute(Long id, Long handlerId, Integer result,
                                      BigDecimal refundAmount,
                                      BigDecimal compensationAmount,
                                      String description);

    /**
     * 取消纠纷
     *
     * @param id      纠纷 ID
     * @param userId  用户 ID
     * @param reason  取消原因
     * @return 处理结果
     */
    ApiResponse<String> cancelDispute(Long id, Long userId, String reason);

    /**
     * 添加处理流程记录
     *
     * @param disputeProcess 处理流程信息
     * @return 处理结果
     */
    ApiResponse<String> addProcessRecord(DisputeProcess disputeProcess);

    /**
     * 查询纠纷处理流程
     *
     * @param disputeId 纠纷 ID
     * @return 处理流程列表
     */
    ApiResponse<List<DisputeProcess>> getProcessRecords(Long disputeId);

    /**
     * 查询待处理纠纷
     *
     * @return 待处理纠纷列表
     */
    ApiResponse<List<ServiceDispute>> getPendingDisputes();

    /**
     * 统计纠纷数据
     *
     * @param merchantId 商家 ID
     * @return 统计数据
     */
    ApiResponse<Map<String, Object>> getDisputeStatistics(Long merchantId);

    /**
     * 分配处理人
     *
     * @param id 纠纷 ID
     * @param handlerId 处理人 ID
     * @param handlerName 处理人姓名
     * @param handlerType 处理人类型：1-客服，2-仲裁员
     * @return 处理结果
     */
    ApiResponse<String> assignHandler(Long id, Long handlerId, String handlerName, Integer handlerType);

    /**
     * 审核纠纷
     *
     * @param id 纠纷 ID
     * @param auditorId 审核人 ID
     * @param auditResult 审核结果：1-通过，2-驳回
     * @param auditOpinion 审核意见
     * @return 处理结果
     */
    ApiResponse<String> auditDispute(Long id, Long auditorId, Integer auditResult, String auditOpinion);

    /**
     * 协调纠纷
     *
     * @param id 纠纷 ID
     * @param handlerId 处理人 ID
     * @param mediationResult 协调结果：1-协商成功，2-协商失败
     * @param mediationOpinion 协调意见
     * @param refundAmount 退款金额
     * @return 处理结果
     */
    ApiResponse<String> mediateDispute(Long id, Long handlerId, Integer mediationResult,
                                       String mediationOpinion, BigDecimal refundAmount);

    /**
     * 仲裁纠纷
     *
     * @param id 纠纷 ID
     * @param arbitratorId 仲裁员 ID
     * @param arbitrationResult 仲裁结果：1-支持用户，2-支持商家，3-部分支持
     * @param arbitrationOpinion 仲裁意见
     * @param refundAmount 退款金额
     * @param compensationAmount 赔偿金额
     * @return 处理结果
     */
    ApiResponse<String> arbitrateDispute(Long id, Long arbitratorId, Integer arbitrationResult,
                                         String arbitrationOpinion, BigDecimal refundAmount,
                                         BigDecimal compensationAmount);

    /**
     * 商家回应纠纷
     *
     * @param id 纠纷 ID
     * @param merchantId 商家 ID
     * @param response 回应内容
     * @param responseAttachments 回应附件（JSON 数组）
     * @return 处理结果
     */
    ApiResponse<String> merchantResponse(Long id, Long merchantId, String response, String responseAttachments);

    /**
     * 用户确认处理结果
     *
     * @param id 纠纷 ID
     * @param userId 用户 ID
     * @param satisfaction 满意度（1-5）
     * @return 处理结果
     */
    ApiResponse<String> confirmResult(Long id, Long userId, Integer satisfaction);

    /**
     * 关闭纠纷
     *
     * @param id 纠纷 ID
     * @param operatorId 操作人 ID
     * @param closeReason 关闭原因
     * @return 处理结果
     */
    ApiResponse<String> closeDispute(Long id, Long operatorId, String closeReason);

    /**
     * 批量分配处理人
     *
     * @param ids 纠纷 ID 列表
     * @param handlerId 处理人 ID
     * @param handlerName 处理人姓名
     * @return 处理结果
     */
    ApiResponse<String> batchAssignHandler(List<Long> ids, Long handlerId, String handlerName);

    /**
     * 查询商家纠纷列表
     *
     * @param merchantId 商家 ID
     * @param status 纠纷状态
     * @return 纠纷列表
     */
    ApiResponse<List<ServiceDispute>> getMerchantDisputes(Long merchantId, Integer status);

    /**
     * 查询用户纠纷列表
     *
     * @param userId 用户 ID
     * @param status 纠纷状态
     * @return 纠纷列表
     */
    ApiResponse<List<ServiceDispute>> getUserDisputes(Long userId, Integer status);
}
