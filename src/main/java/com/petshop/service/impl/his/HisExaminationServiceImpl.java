package com.petshop.service.impl.his;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.HisExaminationApplicationDTO;
import com.petshop.dto.HisExaminationReportGenerateDTO;
import com.petshop.dto.HisExaminationResultDTO;
import com.petshop.entity.HisExaminationApplicationItem;
import com.petshop.entity.HisExaminationItem;
import com.petshop.entity.HisExaminationReport;
import com.petshop.entity.Merchant;
import com.petshop.entity.Pet;
import com.petshop.entity.his.HisExaminationApplication;
import com.petshop.entity.his.HisExaminationResult;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.*;
import com.petshop.mapper.his.HisExaminationApplicationMapper;
import com.petshop.mapper.his.HisExaminationResultMapper;
import com.petshop.mapper.his.HisExaminationReportMapper;
import com.petshop.service.his.HisExaminationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * HIS 检查检验服务实现类
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HisExaminationServiceImpl implements HisExaminationService {

    private final HisExaminationItemMapper examinationItemMapper;
    private final HisExaminationApplicationMapper applicationMapper;
    private final HisExaminationApplicationItemMapper applicationItemMapper;
    private final HisExaminationResultMapper resultMapper;
    private final HisExaminationReportMapper reportMapper;
    private final PetMapper petMapper;
    private final MerchantMapper merchantMapper;

    @Override
    public Page<HisExaminationItem> getExaminationItems(String itemType, String category, String keyword, Integer pageNum, Integer pageSize) {
        Page<HisExaminationItem> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<HisExaminationItem> wrapper = new LambdaQueryWrapper<>();
        
        wrapper.eq(HisExaminationItem::getStatus, 1);
        
        if (itemType != null && !itemType.isEmpty()) {
            wrapper.eq(HisExaminationItem::getItemType, itemType);
        }
        
        if (category != null && !category.isEmpty()) {
            wrapper.eq(HisExaminationItem::getCategory, category);
        }
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(HisExaminationItem::getItemCode, keyword)
                    .or().like(HisExaminationItem::getItemName, keyword));
        }
        
        wrapper.orderByAsc(HisExaminationItem::getSort, HisExaminationItem::getItemCode);
        
        return examinationItemMapper.selectPage(page, wrapper);
    }

    @Override
    public List<HisExaminationItem> getItemsByType(String itemType) {
        LambdaQueryWrapper<HisExaminationItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationItem::getItemType, itemType)
               .eq(HisExaminationItem::getStatus, 1)
               .orderByAsc(HisExaminationItem::getSort, HisExaminationItem::getItemCode);
        return examinationItemMapper.selectList(wrapper);
    }

    @Override
    public HisExaminationItem getItemDetail(Long itemId) {
        HisExaminationItem item = examinationItemMapper.selectById(itemId);
        if (item == null) {
            throw new BusinessException("检查项目不存在");
        }
        return item;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisExaminationApplication createApplication(HisExaminationApplicationDTO applicationDTO,
                                                        Long merchantId, Long doctorId, String doctorName,
                                                        Long departmentId, String departmentName) {
        // 获取宠物信息
        Pet pet = petMapper.selectById(applicationDTO.getPetId());
        if (pet == null) {
            throw new BusinessException("宠物不存在");
        }

        // 创建申请单
        HisExaminationApplication application = new HisExaminationApplication();
        String applicationNo = generateApplicationNo(merchantId);
        application.setApplicationNo(applicationNo);
        application.setMerchantId(merchantId);
        application.setVisitId(applicationDTO.getVisitId());
        application.setPetId(applicationDTO.getPetId());
        application.setPetName(pet.getName());
        application.setPetType(pet.getType());
        application.setPetAge(pet.getAge());
        application.setPetGender(pet.getGender());
        application.setPetWeight(pet.getWeight());
        application.setDoctorId(doctorId);
        application.setDoctorName(doctorName);
        application.setDepartmentId(departmentId);
        application.setDepartmentName(departmentName);
        application.setClinicalDiagnosis(applicationDTO.getClinicalDiagnosis());
        application.setClinicalSymptoms(applicationDTO.getClinicalSymptoms());
        application.setApplicationType(applicationDTO.getApplicationType());
        application.setApplicationStatus("PENDING");
        application.setPriority(applicationDTO.getPriority());
        application.setExaminationNotes(applicationDTO.getExaminationNotes());
        application.setPaymentStatus("UNPAID");

        applicationMapper.insert(application);

        // 创建申请项目明细
        if (!CollectionUtils.isEmpty(applicationDTO.getItems())) {
            List<HisExaminationApplicationItem> items = new ArrayList<>();
            BigDecimal totalAmount = BigDecimal.ZERO;

            for (HisExaminationApplicationDTO.ApplicationItemDTO itemDTO : applicationDTO.getItems()) {
                HisExaminationItem examinationItem = examinationItemMapper.selectById(itemDTO.getExaminationItemId());
                if (examinationItem == null) {
                    throw new BusinessException("检查项目不存在：ID=" + itemDTO.getExaminationItemId());
                }

                HisExaminationApplicationItem item = new HisExaminationApplicationItem();
                item.setApplicationId(application.getId());
                item.setExaminationItemId(itemDTO.getExaminationItemId());
                item.setItemCode(examinationItem.getItemCode());
                item.setItemName(examinationItem.getItemName());
                item.setItemType(examinationItem.getItemType());
                item.setPrice(examinationItem.getReferencePrice());
                item.setQuantity(itemDTO.getQuantity() != null ? itemDTO.getQuantity() : 1);
                item.setSubtotal(examinationItem.getReferencePrice().multiply(
                        BigDecimal.valueOf(item.getQuantity())));
                item.setSpecimenType(examinationItem.getSpecimenType());
                item.setExaminationRequirement(itemDTO.getExaminationRequirement());
                item.setExecutionStatus("PENDING");
                item.setExecutionDepartmentId(itemDTO.getExecutionDepartmentId());

                items.add(item);
                totalAmount = totalAmount.add(item.getSubtotal());
            }

            // 批量插入申请项目
            for (HisExaminationApplicationItem item : items) {
                applicationItemMapper.insert(item);
            }

            // 更新申请单总金额
            application.setTotalAmount(totalAmount);
            applicationMapper.updateById(application);
        }

        log.info("创建检查申请成功，申请单号：{}", applicationNo);
        return application;
    }

    @Override
    public HisExaminationApplication getApplicationDetail(Long applicationId) {
        HisExaminationApplication application = applicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException("检查申请不存在");
        }
        return application;
    }

    @Override
    public HisExaminationApplication getApplicationByNo(String applicationNo) {
        LambdaQueryWrapper<HisExaminationApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationApplication::getApplicationNo, applicationNo);
        return applicationMapper.selectOne(wrapper);
    }

    @Override
    public List<HisExaminationApplicationItem> getApplicationItems(Long applicationId) {
        LambdaQueryWrapper<HisExaminationApplicationItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationApplicationItem::getApplicationId, applicationId)
               .orderByAsc(HisExaminationApplicationItem::getId);
        return applicationItemMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelApplication(Long applicationId, String cancelReason) {
        HisExaminationApplication application = applicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException("检查申请不存在");
        }

        if ("COMPLETED".equals(application.getApplicationStatus())) {
            throw new BusinessException("已完成的申请不能取消");
        }

        application.setApplicationStatus("CANCELLED");
        application.setCancelReason(cancelReason);
        application.setCancelTime(LocalDateTime.now());
        applicationMapper.updateById(application);

        // 更新申请项目状态
        LambdaQueryWrapper<HisExaminationApplicationItem> itemWrapper = new LambdaQueryWrapper<>();
        itemWrapper.eq(HisExaminationApplicationItem::getApplicationId, applicationId);
        List<HisExaminationApplicationItem> items = applicationItemMapper.selectList(itemWrapper);
        for (HisExaminationApplicationItem item : items) {
            item.setExecutionStatus("CANCELLED");
            applicationItemMapper.updateById(item);
        }

        log.info("取消检查申请成功，申请 ID: {}", applicationId);
        return true;
    }

    @Override
    public List<HisExaminationApplication> getPendingApplications(Long merchantId) {
        return applicationMapper.selectPendingApplications(merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long submitResult(Long applicationId, HisExaminationResultDTO resultDTO,
                             Long examinerId, String examinerName) {
        HisExaminationApplication application = applicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException("检查申请不存在");
        }

        // 获取申请项目
        List<HisExaminationApplicationItem> items = getApplicationItems(applicationId);
        if (CollectionUtils.isEmpty(items)) {
            throw new BusinessException("申请项目为空");
        }

        // 为每个项目创建结果记录
        Long resultId = null;
        for (HisExaminationApplicationItem item : items) {
            HisExaminationResult result = new HisExaminationResult();
            result.setApplicationId(applicationId);
            result.setApplicationNo(application.getApplicationNo());
            result.setExaminationItemId(item.getExaminationItemId());
            result.setItemName(item.getItemName());
            result.setItemType(item.getItemType());
            result.setPetId(application.getPetId());
            result.setPetName(application.getPetName());
            result.setExaminerId(examinerId);
            result.setExaminerName(examinerName);

            // 如果是第一个项目，使用传入的结果数据，否则使用空数据
            if (resultId == null) {
                result.setResultData(resultDTO.getResultData());
                result.setResultDescription(resultDTO.getResultDescription());
                result.setResultConclusion(resultDTO.getResultConclusion());
                result.setIsCritical(resultDTO.getIsCritical() != null && resultDTO.getIsCritical());
                result.setCriticalValueNote(resultDTO.getCriticalValueNote());
                resultId = result.getId();
            } else {
                result.setResultData(null);
                result.setResultDescription(null);
                result.setResultConclusion(null);
                result.setIsCritical(false);
                result.setCriticalValueNote(null);
            }

            // 判断结果状态
            if (result.getIsCritical()) {
                result.setResultStatus("CRITICAL");
            } else if (resultDTO.getResultData() != null && resultDTO.getResultData().contains("\"flag\":\"ABNORMAL\"")) {
                result.setResultStatus("ABNORMAL");
            } else {
                result.setResultStatus("NORMAL");
            }

            result.setReviewStatus("PENDING");
            result.setResultRecordTime(LocalDateTime.now());
            result.setSpecimenCollectionTime(application.getSpecimenCollectionTime());
            result.setSpecimenReceiveTime(application.getSpecimenReceiveTime());

            resultMapper.insert(result);

            // 更新申请执行状态
            item.setExecutionStatus("COMPLETED");
            item.setOperatorId(examinerId);
            item.setOperatorName(examinerName);
            item.setExecutionTime(LocalDateTime.now());
            applicationItemMapper.updateById(item);
        }

        // 更新申请单状态
        application.setApplicationStatus("COMPLETED");
        application.setCompleteTime(LocalDateTime.now());
        applicationMapper.updateById(application);

        log.info("录入检查结果成功，申请 ID: {}", applicationId);
        return resultId;
    }

    @Override
    public List<HisExaminationResult> getResults(Long applicationId) {
        return resultMapper.selectByApplicationId(applicationId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean reviewResult(Long resultId, Long reviewerId, String reviewerName,
                                boolean approved, String opinion) {
        HisExaminationResult result = resultMapper.selectById(resultId);
        if (result == null) {
            throw new BusinessException("检查结果不存在");
        }

        result.setReviewerId(reviewerId);
        result.setReviewerName(reviewerName);
        result.setReviewTime(LocalDateTime.now());
        result.setReviewStatus(approved ? "APPROVED" : "REJECTED");
        result.setReviewOpinion(opinion);

        resultMapper.updateById(result);

        log.info("审核检查结果成功，结果 ID: {}, 审核结果：{}", resultId, approved ? "通过" : "驳回");
        return true;
    }

    @Override
    public List<HisExaminationResult> getPendingReviewResults(Long merchantId) {
        return resultMapper.selectPendingReview(merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long generateReport(Long applicationId, HisExaminationReportGenerateDTO generateDTO) {
        // 获取申请单
        HisExaminationApplication application = applicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException("检查申请不存在");
        }

        // 获取申请项目
        List<HisExaminationApplicationItem> items = getApplicationItems(applicationId);
        if (CollectionUtils.isEmpty(items)) {
            throw new BusinessException("申请项目为空");
        }

        // 获取检查结果
        List<HisExaminationResult> results = getResults(applicationId);
        if (CollectionUtils.isEmpty(results)) {
            throw new BusinessException("检查结果为空");
        }

        // 获取宠物详细信息
        Pet pet = petMapper.selectById(application.getPetId());
        
        // 获取商家信息
        Merchant merchant = merchantMapper.selectById(application.getMerchantId());

        // 为每个项目生成报告
        Long reportId = null;
        for (HisExaminationApplicationItem item : items) {
            HisExaminationResult result = results.stream()
                    .filter(r -> r.getExaminationItemId().equals(item.getExaminationItemId()))
                    .findFirst()
                    .orElse(null);

            if (result == null) {
                continue;
            }

            HisExaminationReport report = new HisExaminationReport();
            String reportNo = generateReportNo(application.getMerchantId());
            report.setReportNo(reportNo);
            report.setApplicationId(applicationId);
            report.setApplicationNo(application.getApplicationNo());
            report.setMerchantId(application.getMerchantId());
            report.setMerchantName(merchant != null ? merchant.getName() : "");
            report.setVisitId(application.getVisitId());
            report.setPetId(application.getPetId());
            report.setPetName(application.getPetName());
            report.setPetType(application.getPetType());
            report.setPetBreed(pet != null ? pet.getBreed() : "");
            report.setPetAge(application.getPetAge());
            report.setPetGender(application.getPetGender());
            report.setPetWeight(pet != null ? pet.getWeight() != null ? pet.getWeight().doubleValue() : null : null);
            report.setExaminationItemId(item.getExaminationItemId());
            report.setItemName(item.getItemName());
            report.setItemType(item.getItemType());
            report.setClinicalDiagnosis(application.getClinicalDiagnosis());
            report.setClinicalSymptoms(application.getClinicalSymptoms());
            report.setSpecimenType(item.getSpecimenType());
            report.setSpecimenCollectionTime(application.getSpecimenCollectionTime());
            report.setSpecimenReceiveTime(application.getSpecimenReceiveTime());
            report.setExaminerId(result.getExaminerId());
            report.setExaminerName(result.getExaminerName());
            report.setExaminationTime(LocalDateTime.now());
            report.setResultData(result.getResultData());
            report.setResultDescription(result.getResultDescription());
            report.setResultConclusion(result.getResultConclusion());
            report.setSuggestions(generateDTO.getSuggestions());
            report.setResultStatus(result.getResultStatus());
            report.setReportDoctorId(generateDTO.getReportDoctorId());
            report.setReportDoctorName(generateDTO.getReportDoctorName());
            report.setReportTime(LocalDateTime.now());
            report.setReviewerId(generateDTO.getReviewerId());
            report.setReviewerName(generateDTO.getReviewerName());
            report.setReviewTime(LocalDateTime.now());
            report.setReportStatus("FINAL");
            report.setIsPrinted(false);
            report.setIsSent(false);

            reportMapper.insert(report);
            
            if (reportId == null) {
                reportId = report.getId();
            }
        }

        log.info("生成检查报告成功，申请 ID: {}", applicationId);
        return reportId;
    }

    @Override
    public HisExaminationReport getReport(Long reportId) {
        HisExaminationReport report = reportMapper.selectById(reportId);
        if (report == null) {
            throw new BusinessException("检查报告不存在");
        }
        return report;
    }

    @Override
    public HisExaminationReport getReportByNo(String reportNo) {
        LambdaQueryWrapper<HisExaminationReport> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationReport::getReportNo, reportNo);
        return reportMapper.selectOne(wrapper);
    }

    @Override
    public HisExaminationReport getReportByApplicationId(Long applicationId) {
        LambdaQueryWrapper<HisExaminationReport> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationReport::getApplicationId, applicationId)
               .orderByDesc(HisExaminationReport::getReportTime);
        return reportMapper.selectOne(wrapper);
    }

    @Override
    public List<HisExaminationReport> getReportsByPetId(Long petId, Long merchantId) {
        return reportMapper.selectByPetId(petId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markReportAsPrinted(Long reportId) {
        HisExaminationReport report = reportMapper.selectById(reportId);
        if (report == null) {
            throw new BusinessException("检查报告不存在");
        }

        report.setIsPrinted(true);
        report.setPrintTime(LocalDateTime.now());
        reportMapper.updateById(report);

        log.info("标记报告已打印，报告 ID: {}", reportId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markReportAsSent(Long reportId) {
        HisExaminationReport report = reportMapper.selectById(reportId);
        if (report == null) {
            throw new BusinessException("检查报告不存在");
        }

        report.setIsSent(true);
        report.setSendTime(LocalDateTime.now());
        reportMapper.updateById(report);

        log.info("标记报告已发送，报告 ID: {}", reportId);
        return true;
    }

    @Override
    public Integer countApplications(Long merchantId, String status, String startDate, String endDate) {
        return applicationMapper.countByStatus(merchantId, status, startDate, endDate);
    }

    @Override
    public Integer countCriticalValues(String startDate, String endDate) {
        return resultMapper.countCriticalValues(startDate, endDate);
    }

    /**
     * 生成申请单号
     */
    private String generateApplicationNo(Long merchantId) {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "EA" + merchantId + dateStr + uuid;
    }

    /**
     * 生成报告编号
     */
    private String generateReportNo(Long merchantId) {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "ER" + merchantId + dateStr + uuid;
    }
}
