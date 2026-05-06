package com.petshop.service.impl.his;

import com.petshop.service.impl.his.HisExaminationServiceImpl;


import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.HisExaminationApplicationDTO;
import com.petshop.dto.HisExaminationReportGenerateDTO;
import com.petshop.dto.HisExaminationResultDTO;
import com.petshop.entity.HisExaminationApplicationItem;
import com.petshop.entity.HisExaminationItem;
import com.petshop.entity.HisExaminationReport;
import com.petshop.entity.his.HisExaminationApplication;
import com.petshop.entity.his.HisExaminationResult;
import com.petshop.mapper.his.HisExaminationApplicationItemMapper;
import com.petshop.mapper.his.HisExaminationApplicationMapper;
import com.petshop.mapper.his.HisExaminationItemMapper;
import com.petshop.mapper.his.HisExaminationReportMapper;
import com.petshop.mapper.his.HisExaminationResultMapper;
import com.petshop.service.his.HisExaminationService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class HisExaminationServiceImpl implements HisExaminationService {

    @Autowired
    private HisExaminationItemMapper hisExaminationItemMapper;

    @Autowired
    private HisExaminationApplicationMapper hisExaminationApplicationMapper;

    @Autowired
    private HisExaminationApplicationItemMapper hisExaminationApplicationItemMapper;

    @Autowired
    private HisExaminationResultMapper hisExaminationResultMapper;

    @Autowired
    private HisExaminationReportMapper hisExaminationReportMapper;

    @Override
    public Page<HisExaminationItem> getExaminationItems(String itemType, String category, String keyword, Integer pageNum, Integer pageSize) {
        Page<HisExaminationItem> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<HisExaminationItem> wrapper = new LambdaQueryWrapper<>();
        
        if (itemType != null && !itemType.isEmpty()) {
            wrapper.eq(HisExaminationItem::getItemType, itemType);
        }
        if (category != null && !category.isEmpty()) {
            wrapper.eq(HisExaminationItem::getCategory, category);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(HisExaminationItem::getItemName, keyword)
                    .or().like(HisExaminationItem::getItemCode, keyword));
        }
        
        wrapper.orderByAsc(HisExaminationItem::getSortOrder);
        return hisExaminationItemMapper.selectPage(page, wrapper);
    }

    @Override
    public List<HisExaminationItem> getItemsByType(String itemType) {
        LambdaQueryWrapper<HisExaminationItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationItem::getItemType, itemType)
                .orderByAsc(HisExaminationItem::getSortOrder);
        return hisExaminationItemMapper.selectList(wrapper);
    }

    @Override
    public HisExaminationItem getItemDetail(Long itemId) {
        return hisExaminationItemMapper.selectById(itemId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisExaminationApplication createApplication(HisExaminationApplicationDTO applicationDTO,
                                                        Long merchantId, Long doctorId, String doctorName,
                                                        Long departmentId, String departmentName) {
        HisExaminationApplication application = new HisExaminationApplication();
        BeanUtils.copyProperties(applicationDTO, application);
        
        application.setMerchantId(merchantId);
        application.setDoctorId(doctorId);
        application.setDoctorName(doctorName);
        application.setDepartmentId(departmentId);
        application.setDepartmentName(departmentName);
        application.setApplicationNo(generateApplicationNo());
        application.setStatus("pending");
        application.setCreatedAt(LocalDateTime.now());
        
        hisExaminationApplicationMapper.insert(application);
        
        if (applicationDTO.getItemIds() != null && !applicationDTO.getItemIds().isEmpty()) {
            for (Long itemId : applicationDTO.getItemIds()) {
                HisExaminationApplicationItem item = new HisExaminationApplicationItem();
                item.setApplicationId(application.getId());
                item.setItemId(itemId);
                hisExaminationApplicationItemMapper.insert(item);
            }
        }
        
        return application;
    }

    @Override
    public HisExaminationApplication getApplicationDetail(Long applicationId) {
        return hisExaminationApplicationMapper.selectById(applicationId);
    }

    @Override
    public HisExaminationApplication getApplicationByNo(String applicationNo) {
        LambdaQueryWrapper<HisExaminationApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationApplication::getApplicationNo, applicationNo);
        return hisExaminationApplicationMapper.selectOne(wrapper);
    }

    @Override
    public List<HisExaminationApplicationItem> getApplicationItems(Long applicationId) {
        LambdaQueryWrapper<HisExaminationApplicationItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationApplicationItem::getApplicationId, applicationId);
        return hisExaminationApplicationItemMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelApplication(Long applicationId, String cancelReason) {
        HisExaminationApplication application = hisExaminationApplicationMapper.selectById(applicationId);
        if (application == null || "completed".equals(application.getStatus())) {
            return false;
        }
        
        application.setStatus("cancelled");
        application.setCancelReason(cancelReason);
        application.setCancelTime(LocalDateTime.now());
        hisExaminationApplicationMapper.updateById(application);
        
        return true;
    }

    @Override
    public List<HisExaminationApplication> getPendingApplications(Long merchantId) {
        LambdaQueryWrapper<HisExaminationApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationApplication::getMerchantId, merchantId)
                .eq(HisExaminationApplication::getStatus, "pending")
                .orderByAsc(HisExaminationApplication::getCreatedAt);
        return hisExaminationApplicationMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long submitResult(Long applicationId, HisExaminationResultDTO resultDTO,
                              Long examinerId, String examinerName) {
        HisExaminationResult result = new HisExaminationResult();
        BeanUtils.copyProperties(resultDTO, result);
        
        result.setApplicationId(applicationId);
        result.setExaminerId(examinerId);
        result.setExaminerName(examinerName);
        result.setSubmitTime(LocalDateTime.now());
        result.setReviewStatus("pending");
        
        hisExaminationResultMapper.insert(result);
        
        HisExaminationApplication application = hisExaminationApplicationMapper.selectById(applicationId);
        if (application != null) {
            application.setStatus("examined");
            hisExaminationApplicationMapper.updateById(application);
        }
        
        return result.getId();
    }

    @Override
    public List<HisExaminationResult> getResults(Long applicationId) {
        LambdaQueryWrapper<HisExaminationResult> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationResult::getApplicationId, applicationId);
        return hisExaminationResultMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean reviewResult(Long resultId, Long reviewerId, String reviewerName,
                                 boolean approved, String opinion) {
        HisExaminationResult result = hisExaminationResultMapper.selectById(resultId);
        if (result == null) {
            return false;
        }
        
        result.setReviewStatus(approved ? "approved" : "rejected");
        result.setReviewerId(reviewerId);
        result.setReviewerName(reviewerName);
        result.setReviewOpinion(opinion);
        result.setReviewTime(LocalDateTime.now());
        hisExaminationResultMapper.updateById(result);
        
        if (approved) {
            HisExaminationApplication application = hisExaminationApplicationMapper.selectById(result.getApplicationId());
            if (application != null) {
                application.setStatus("reported");
                hisExaminationApplicationMapper.updateById(application);
            }
        }
        
        return true;
    }

    @Override
    public List<HisExaminationResult> getPendingReviewResults(Long merchantId) {
        LambdaQueryWrapper<HisExaminationResult> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationResult::getReviewStatus, "pending")
                .orderByAsc(HisExaminationResult::getSubmitTime);
        return hisExaminationResultMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long generateReport(Long applicationId, HisExaminationReportGenerateDTO generateDTO) {
        HisExaminationReport report = new HisExaminationReport();
        BeanUtils.copyProperties(generateDTO, report);
        
        report.setApplicationId(applicationId);
        report.setReportNo(generateReportNo());
        report.setGenerateTime(LocalDateTime.now());
        report.setStatus("generated");
        
        hisExaminationReportMapper.insert(report);
        
        HisExaminationApplication application = hisExaminationApplicationMapper.selectById(applicationId);
        if (application != null) {
            application.setStatus("completed");
            hisExaminationApplicationMapper.updateById(application);
        }
        
        return report.getId();
    }

    @Override
    public HisExaminationReport getReport(Long reportId) {
        return hisExaminationReportMapper.selectById(reportId);
    }

    @Override
    public HisExaminationReport getReportByNo(String reportNo) {
        LambdaQueryWrapper<HisExaminationReport> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationReport::getReportNo, reportNo);
        return hisExaminationReportMapper.selectOne(wrapper);
    }

    @Override
    public HisExaminationReport getReportByApplicationId(Long applicationId) {
        LambdaQueryWrapper<HisExaminationReport> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationReport::getApplicationId, applicationId);
        return hisExaminationReportMapper.selectOne(wrapper);
    }

    @Override
    public List<HisExaminationReport> getReportsByPetId(Long petId, Long merchantId) {
        LambdaQueryWrapper<HisExaminationReport> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationReport::getPetId, petId);
        if (merchantId != null) {
            wrapper.eq(HisExaminationReport::getMerchantId, merchantId);
        }
        wrapper.orderByDesc(HisExaminationReport::getGenerateTime);
        return hisExaminationReportMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markReportAsPrinted(Long reportId) {
        HisExaminationReport report = hisExaminationReportMapper.selectById(reportId);
        if (report == null) {
            return false;
        }
        
        report.setPrinted(true);
        report.setPrintTime(LocalDateTime.now());
        hisExaminationReportMapper.updateById(report);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markReportAsSent(Long reportId) {
        HisExaminationReport report = hisExaminationReportMapper.selectById(reportId);
        if (report == null) {
            return false;
        }
        
        report.setSent(true);
        report.setSentTime(LocalDateTime.now());
        hisExaminationReportMapper.updateById(report);
        
        return true;
    }

    @Override
    public Integer countApplications(Long merchantId, String status, String startDate, String endDate) {
        LambdaQueryWrapper<HisExaminationApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationApplication::getMerchantId, merchantId);
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(HisExaminationApplication::getStatus, status);
        }
        
        if (startDate != null && endDate != null) {
            wrapper.ge(HisExaminationApplication::getCreatedAt, startDate)
                    .le(HisExaminationApplication::getCreatedAt, endDate);
        }
        
        return Math.toIntExact(hisExaminationApplicationMapper.selectCount(wrapper));
    }

    @Override
    public Integer countCriticalValues(String startDate, String endDate) {
        LambdaQueryWrapper<HisExaminationResult> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationResult::getIsCritical, true);
        
        if (startDate != null && endDate != null) {
            wrapper.ge(HisExaminationResult::getSubmitTime, startDate)
                    .le(HisExaminationResult::getSubmitTime, endDate);
        }
        
        return Math.toIntExact(hisExaminationResultMapper.selectCount(wrapper));
    }

    private String generateApplicationNo() {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int)((Math.random() * 9000) + 1000));
        return "EA" + timestamp + random;
    }

    private String generateReportNo() {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int)((Math.random() * 9000) + 1000));
        return "ER" + timestamp + random;
    }
}
