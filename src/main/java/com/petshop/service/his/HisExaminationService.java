package com.petshop.service.his;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.HisExaminationApplicationDTO;
import com.petshop.dto.HisExaminationReportGenerateDTO;
import com.petshop.dto.HisExaminationResultDTO;
import com.petshop.entity.HisExaminationApplicationItem;
import com.petshop.entity.HisExaminationItem;
import com.petshop.entity.HisExaminationReport;
import com.petshop.entity.his.HisExaminationApplication;
import com.petshop.entity.his.HisExaminationResult;

import java.util.List;

/**
 * HIS 检查检验管理服务接口
 *
 * @author Petshop
 * @since 2026-04-26
 */
public interface HisExaminationService {

    // ==================== 检查项目管理 ====================

    /**
     * 获取检查项目列表
     *
     * @param itemType 项目类型
     * @param category 项目分类
     * @param keyword  搜索关键字
     * @param pageNum  页码
     * @param pageSize 每页大小
     * @return 检查项目分页列表
     */
    Page<HisExaminationItem> getExaminationItems(String itemType, String category, String keyword, Integer pageNum, Integer pageSize);

    /**
     * 根据类型获取检查项目列表
     *
     * @param itemType 项目类型
     * @return 检查项目列表
     */
    List<HisExaminationItem> getItemsByType(String itemType);

    /**
     * 获取检查项目详情
     *
     * @param itemId 项目 ID
     * @return 检查项目详情
     */
    HisExaminationItem getItemDetail(Long itemId);

    // ==================== 检查申请管理 ====================

    /**
     * 创建检查申请
     *
     * @param applicationDTO 检查申请 DTO
     * @param merchantId     商家 ID
     * @param doctorId       医生 ID
     * @param doctorName     医生名称
     * @param departmentId   科室 ID
     * @param departmentName 科室名称
     * @return 检查申请详情
     */
    HisExaminationApplication createApplication(HisExaminationApplicationDTO applicationDTO,
                                                 Long merchantId, Long doctorId, String doctorName,
                                                 Long departmentId, String departmentName);

    /**
     * 获取检查申请详情
     *
     * @param applicationId 申请 ID
     * @return 检查申请详情
     */
    HisExaminationApplication getApplicationDetail(Long applicationId);

    /**
     * 根据申请单号获取申请详情
     *
     * @param applicationNo 申请单号
     * @return 检查申请详情
     */
    HisExaminationApplication getApplicationByNo(String applicationNo);

    /**
     * 获取申请项目列表
     *
     * @param applicationId 申请 ID
     * @return 申请项目列表
     */
    List<HisExaminationApplicationItem> getApplicationItems(Long applicationId);

    /**
     * 取消检查申请
     *
     * @param applicationId 申请 ID
     * @param cancelReason  取消原因
     * @return 是否成功
     */
    boolean cancelApplication(Long applicationId, String cancelReason);

    /**
     * 获取待检查申请列表
     *
     * @param merchantId 商家 ID
     * @return 待检查申请列表
     */
    List<HisExaminationApplication> getPendingApplications(Long merchantId);

    // ==================== 检查结果管理 ====================

    /**
     * 录入检查结果
     *
     * @param applicationId 申请 ID
     * @param resultDTO     检查结果 DTO
     * @param examinerId    检查医生 ID
     * @param examinerName  检查医生名称
     * @return 检查结果 ID
     */
    Long submitResult(Long applicationId, HisExaminationResultDTO resultDTO,
                      Long examinerId, String examinerName);

    /**
     * 获取检查结果
     *
     * @param applicationId 申请 ID
     * @return 检查结果列表
     */
    List<HisExaminationResult> getResults(Long applicationId);

    /**
     * 审核检查结果
     *
     * @param resultId     结果 ID
     * @param reviewerId   审核医生 ID
     * @param reviewerName 审核医生名称
     * @param approved     是否通过
     * @param opinion      审核意见
     * @return 是否成功
     */
    boolean reviewResult(Long resultId, Long reviewerId, String reviewerName,
                         boolean approved, String opinion);

    /**
     * 获取待审核结果列表
     *
     * @param merchantId 商家 ID
     * @return 待审核结果列表
     */
    List<HisExaminationResult> getPendingReviewResults(Long merchantId);

    // ==================== 检查报告管理 ====================

    /**
     * 生成检查报告
     *
     * @param applicationId 申请 ID
     * @param generateDTO   报告生成 DTO
     * @return 报告 ID
     */
    Long generateReport(Long applicationId, HisExaminationReportGenerateDTO generateDTO);

    /**
     * 获取检查报告
     *
     * @param reportId 报告 ID
     * @return 检查报告详情
     */
    HisExaminationReport getReport(Long reportId);

    /**
     * 根据报告编号获取报告
     *
     * @param reportNo 报告编号
     * @return 检查报告详情
     */
    HisExaminationReport getReportByNo(String reportNo);

    /**
     * 根据申请 ID 获取报告
     *
     * @param applicationId 申请 ID
     * @return 检查报告
     */
    HisExaminationReport getReportByApplicationId(Long applicationId);

    /**
     * 获取患者的报告列表
     *
     * @param petId      宠物 ID
     * @param merchantId 商家 ID
     * @return 报告列表
     */
    List<HisExaminationReport> getReportsByPetId(Long petId, Long merchantId);

    /**
     * 标记报告已打印
     *
     * @param reportId 报告 ID
     * @return 是否成功
     */
    boolean markReportAsPrinted(Long reportId);

    /**
     * 标记报告已发送
     *
     * @param reportId 报告 ID
     * @return 是否成功
     */
    boolean markReportAsSent(Long reportId);

    // ==================== 统计查询 ====================

    /**
     * 统计申请数量
     *
     * @param merchantId 商家 ID
     * @param status     申请状态
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 申请数量
     */
    Integer countApplications(Long merchantId, String status, String startDate, String endDate);

    /**
     * 统计危急值数量
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 危急值数量
     */
    Integer countCriticalValues(String startDate, String endDate);
}
