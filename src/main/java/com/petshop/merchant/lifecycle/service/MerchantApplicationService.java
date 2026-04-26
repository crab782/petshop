package com.petshop.merchant.lifecycle.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MerchantApplication;
import com.petshop.merchant.lifecycle.dto.MerchantApplicationRequest;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 商户入驻申请服务接口
 * <p>
 * 提供商户入驻申请的相关业务操作，包括提交申请、查询申请、更新申请、撤回申请、审核申请等功能
 * </p>
 *
 * @author PetShop
 * @since 2026-04-26
 */
public interface MerchantApplicationService extends IService<MerchantApplication> {

    /**
     * 提交商户入驻申请
     * <p>
     * 接收商户入驻申请请求，生成申请编号，创建申请记录
     * </p>
     *
     * @param request 商户入驻申请请求 DTO
     * @return 创建的商户入驻申请实体
     * @throws IllegalArgumentException 当请求参数不合法时抛出
     */
    MerchantApplication submitApplication(MerchantApplicationRequest request);

    /**
     * 根据 ID 查询商户入驻申请
     * <p>
     * 通过申请 ID 查询申请详情
     * </p>
     *
     * @param id 申请 ID
     * @return 商户入驻申请实体，不存在则返回 null
     */
    MerchantApplication getApplicationById(Long id);

    /**
     * 根据用户 ID 查询申请列表
     * <p>
     * 查询指定用户提交的所有入驻申请，按创建时间降序排列
     * </p>
     *
     * @param userId 用户 ID
     * @return 商户入驻申请列表
     */
    List<MerchantApplication> getApplicationByUserId(Long userId);

    /**
     * 更新商户入驻申请
     * <p>
     * 在审核前允许修改申请信息，已审核通过的申请不允许修改
     * </p>
     *
     * @param request 商户入驻申请请求 DTO
     * @return 更新后的商户入驻申请实体
     * @throws IllegalArgumentException 当申请不存在或已审核时抛出
     */
    MerchantApplication updateApplication(MerchantApplicationRequest request);

    /**
     * 撤回商户入驻申请
     * <p>
     * 允许申请人在审核前撤回申请，已审核的申请不允许撤回
     * </p>
     *
     * @param id 申请 ID
     * @param reason 撤回原因
     * @return 撤回后的商户入驻申请实体
     * @throws IllegalArgumentException 当申请不存在或已审核时抛出
     */
    MerchantApplication withdrawApplication(Long id, String reason);

    /**
     * 审核商户入驻申请
     * <p>
     * 平台管理员对商户入驻申请进行审核，可审核通过或拒绝
     * 审核通过后会创建对应的商户账户
     * </p>
     *
     * @param id 申请 ID
     * @param status 审核状态：approved-通过，rejected-拒绝
     * @param rejectionReason 拒绝原因（审核拒绝时必填）
     * @param reviewerId 审核人 ID
     * @return 审核后的商户入驻申请实体
     * @throws IllegalArgumentException 当申请不存在、状态不合法或审核重复时抛出
     */
    MerchantApplication reviewApplication(Long id, String status, String rejectionReason, Long reviewerId);

    /**
     * 搜索商户入驻申请（分页）
     * <p>
     * 根据多条件搜索商户入驻申请，支持按状态、商户类型、时间范围等条件筛选
     * </p>
     *
     * @param params 搜索参数 Map，支持的键：
     *               - status: 申请状态
     *               - merchantType: 商户类型
     *               - keyword: 关键字（商户名称、联系人姓名、手机号）
     *               - startDate: 开始日期
     *               - endDate: 结束日期
     * @param page 页码（从 1 开始）
     * @param size 每页大小
     * @return 分页查询结果
     */
    Page<MerchantApplication> searchApplications(Map<String, Object> params, int page, int size);

    /**
     * 根据申请编号查询
     * <p>
     * 通过申请编号查询申请详情
     * </p>
     *
     * @param applicationNo 申请编号
     * @return 商户入驻申请实体，不存在则返回 null
     */
    MerchantApplication getApplicationByNo(String applicationNo);

    /**
     * 查询待审核的申请列表
     * <p>
     * 查询所有状态为 pending 的申请，按提交时间升序排列
     * </p>
     *
     * @param page 页码（从 1 开始）
     * @param size 每页大小
     * @return 分页查询结果
     */
    Page<MerchantApplication> getPendingApplications(int page, int size);

    /**
     * 查询已审核通过的申请列表
     * <p>
     * 查询所有状态为 approved 的申请，按审核时间降序排列
     * </p>
     *
     * @param page 页码（从 1 开始）
     * @param size 每页大小
     * @return 分页查询结果
     */
    Page<MerchantApplication> getApprovedApplications(int page, int size);

    /**
     * 查询已拒绝的申请列表
     * <p>
     * 查询所有状态为 rejected 的申请，按审核时间降序排列
     * </p>
     *
     * @param page 页码（从 1 开始）
     * @param size 每页大小
     * @return 分页查询结果
     */
    Page<MerchantApplication> getRejectedApplications(int page, int size);

    /**
     * 统计各状态申请数量
     * <p>
     * 统计待审核、已通过、已拒绝的申请数量
     * </p>
     *
     * @return 统计结果 Map，包含以下键：
     *         - pending: 待审核数量
     *         - approved: 已通过数量
     *         - rejected: 已拒绝数量
     *         - total: 总数量
     */
    Map<String, Long> countApplicationsByStatus();

    /**
     * 批量审核申请
     * <p>
     * 批量审核多个商户入驻申请，所有申请必须都是待审核状态
     * </p>
     *
     * @param ids 申请 ID 列表
     * @param status 审核状态：approved-通过，rejected-拒绝
     * @param rejectionReason 拒绝原因（审核拒绝时必填）
     * @param reviewerId 审核人 ID
     * @return 成功审核的申请数量
     * @throws IllegalArgumentException 当申请不存在、状态不合法或包含已审核申请时抛出
     */
    int batchReviewApplications(List<Long> ids, String status, String rejectionReason, Long reviewerId);
}
