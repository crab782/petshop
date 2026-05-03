package com.petshop.service.pms.impl;

import com.petshop.dto.ServiceRecordDTO;
import com.petshop.dto.pms.ServiceProcessCreateRequest;
import com.petshop.entity.pms.PmsServiceException;
import com.petshop.entity.pms.PmsServiceFeedback;
import com.petshop.entity.pms.PmsServiceImprovement;
import com.petshop.entity.pms.PmsServiceProcess;
import com.petshop.entity.pms.PmsServiceQualityCheck;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsServiceExceptionMapper;
import com.petshop.mapper.pms.PmsServiceFeedbackMapper;
import com.petshop.mapper.pms.PmsServiceImprovementMapper;
import com.petshop.mapper.pms.PmsServiceProcessMapper;
import com.petshop.mapper.pms.PmsServiceQualityCheckMapper;
import com.petshop.service.pms.PmsServiceProcessService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class PmsServiceProcessServiceImpl implements PmsServiceProcessService {

    @Autowired
    private PmsServiceProcessMapper pmsServiceProcessMapper;

    @Autowired
    private PmsServiceFeedbackMapper pmsServiceFeedbackMapper;

    @Autowired
    private PmsServiceQualityCheckMapper pmsServiceQualityCheckMapper;

    @Autowired
    private PmsServiceExceptionMapper pmsServiceExceptionMapper;

    @Autowired
    private PmsServiceImprovementMapper pmsServiceImprovementMapper;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public ServiceRecordDTO startService(Integer appointmentId, Integer technicianId, Integer merchantId) {
        log.info("开始服务：appointmentId={}, technicianId={}, merchantId={}", appointmentId, technicianId, merchantId);
        ServiceRecordDTO record = new ServiceRecordDTO();
        record.setAppointmentId(appointmentId);
        record.setTechnicianId(technicianId);
        record.setMerchantId(merchantId);
        record.setStartTime(LocalDateTime.now());
        record.setStatus("in_progress");
        record.setCreatedAt(LocalDateTime.now());
        return record;
    }

    @Override
    public ServiceRecordDTO completeService(Integer recordId, Integer merchantId) {
        log.info("完成服务：recordId={}, merchantId={}", recordId, merchantId);
        ServiceRecordDTO record = new ServiceRecordDTO();
        record.setId(recordId);
        record.setEndTime(LocalDateTime.now());
        record.setStatus("completed");
        record.setUpdatedAt(LocalDateTime.now());
        return record;
    }

    @Override
    public PmsServiceFeedback addFeedback(Integer recordId, String feedbackType, String content, Integer userId, Integer merchantId) {
        log.info("添加服务反馈：recordId={}, feedbackType={}", recordId, feedbackType);
        PmsServiceFeedback feedback = new PmsServiceFeedback();
        feedback.setRecordId(recordId);
        feedback.setFeedbackType(feedbackType);
        feedback.setContent(content);
        feedback.setUserId(userId);
        feedback.setMerchantId(merchantId);
        feedback.setResponseStatus("pending");
        feedback.setCreatedAt(LocalDateTime.now());
        pmsServiceFeedbackMapper.insert(feedback);
        return feedback;
    }

    @Override
    public PmsServiceQualityCheck performQualityCheck(Integer recordId, Integer inspectorId, Integer merchantId) {
        log.info("执行质量检查：recordId={}, inspectorId={}", recordId, inspectorId);
        PmsServiceQualityCheck check = new PmsServiceQualityCheck();
        check.setRecordId(recordId);
        check.setInspectorId(inspectorId);
        check.setMerchantId(merchantId);
        check.setCheckDate(java.time.LocalDate.now());
        check.setStatus("completed");
        check.setCreatedAt(LocalDateTime.now());
        pmsServiceQualityCheckMapper.insert(check);
        return check;
    }

    @Override
    public PmsServiceException reportException(Integer recordId, String exceptionType, String description, Integer reporterId, Integer merchantId) {
        log.info("报告服务异常：recordId={}, exceptionType={}", recordId, exceptionType);
        PmsServiceException exception = new PmsServiceException();
        exception.setRecordId(recordId);
        exception.setExceptionType(exceptionType);
        exception.setDescription(description);
        exception.setReporterId(reporterId);
        exception.setMerchantId(merchantId);
        exception.setReportTime(LocalDateTime.now());
        exception.setStatus("pending");
        exception.setCreatedAt(LocalDateTime.now());
        pmsServiceExceptionMapper.insert(exception);
        return exception;
    }

    @Override
    public PmsServiceImprovement createImprovement(String sourceType, Integer sourceId, String problemDescription, String improvementPlan, Integer merchantId) {
        log.info("创建改进计划：sourceType={}, sourceId={}", sourceType, sourceId);
        PmsServiceImprovement improvement = new PmsServiceImprovement();
        improvement.setSourceType(sourceType);
        improvement.setSourceId(sourceId);
        improvement.setProblemDescription(problemDescription);
        improvement.setImprovementPlan(improvementPlan);
        improvement.setMerchantId(merchantId);
        improvement.setImplementationStatus("pending");
        improvement.setCreatedAt(LocalDateTime.now());
        pmsServiceImprovementMapper.insert(improvement);
        return improvement;
    }

    @Override
    public Map<String, Object> getServiceProcessStats(Integer merchantId, Integer recordId) {
        log.info("获取服务流程统计：merchantId={}, recordId={}", merchantId, recordId);
        Map<String, Object> stats = new HashMap<>();
        stats.put("merchantId", merchantId);
        stats.put("recordId", recordId);
        stats.put("feedbackCount", 0);
        stats.put("exceptionCount", 0);
        stats.put("qualityScore", 0);
        return stats;
    }

    @Override
    public Page<ServiceRecordDTO> listServiceRecords(Integer merchantId, String status, Pageable pageable) {
        log.info("查询服务记录列表：merchantId={}, status={}", merchantId, status);
        List<ServiceRecordDTO> records = new ArrayList<>();
        return new PageImpl<>(records, pageable, 0);
    }

    @Override
    public List<PmsServiceException> getActiveExceptions(Integer merchantId) {
        log.info("获取活跃异常列表：merchantId={}", merchantId);
        LambdaQueryWrapper<PmsServiceException> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceException::getMerchantId, merchantId)
               .eq(PmsServiceException::getStatus, "pending");
        return pmsServiceExceptionMapper.selectList(wrapper);
    }

    @Override
    public List<PmsServiceImprovement> getPendingImprovements(Integer merchantId) {
        log.info("获取待处理改进列表：merchantId={}", merchantId);
        LambdaQueryWrapper<PmsServiceImprovement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceImprovement::getMerchantId, merchantId)
               .eq(PmsServiceImprovement::getImplementationStatus, "pending");
        return pmsServiceImprovementMapper.selectList(wrapper);
    }

    public List<PmsServiceProcess> findByMerchantId(Integer merchantId) {
        log.info("查询商家服务流程列表：merchantId={}", merchantId);
        return pmsServiceProcessMapper.selectByMerchantId(merchantId);
    }

    public List<PmsServiceProcess> findByServiceItemId(Integer serviceItemId) {
        log.info("查询服务项目流程：serviceItemId={}", serviceItemId);
        return pmsServiceProcessMapper.selectByServiceItemId(serviceItemId);
    }

    public PmsServiceProcess findById(Integer id) {
        log.info("查询服务流程：id={}", id);
        return pmsServiceProcessMapper.selectById(id);
    }

    public PmsServiceProcess findByIdWithMerchant(Integer id) {
        log.info("查询服务流程（含商家信息）：id={}", id);
        return pmsServiceProcessMapper.selectByIdWithMerchant(id);
    }

    @Transactional(rollbackFor = Exception.class)
    public PmsServiceProcess create(Integer serviceItemId, ServiceProcessCreateRequest request, Integer merchantId) {
        log.info("创建服务流程：merchantId={}, serviceItemId={}, name={}", merchantId, serviceItemId, request.getName());

        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new BadRequestException("流程名称不能为空");
        }

        if (request.getSteps() == null || request.getSteps().isEmpty()) {
            throw new BadRequestException("流程步骤不能为空");
        }

        PmsServiceProcess process = new PmsServiceProcess();
        process.setMerchantId(merchantId);
        process.setServiceItemId(serviceItemId);
        process.setName(request.getName());
        process.setDescription(request.getDescription());
        
        try {
            String stepsJson = objectMapper.writeValueAsString(request.getSteps());
            process.setSteps(stepsJson);
        } catch (JsonProcessingException e) {
            throw new BadRequestException("流程步骤格式错误");
        }
        
        process.setEstimatedDuration(request.getEstimatedDuration());
        process.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        process.setVersion(request.getVersion() != null ? request.getVersion() : "1.0");
        process.setIsDefault(request.getIsDefault() != null ? request.getIsDefault() : 0);
        process.setCreatedAt(LocalDateTime.now());
        process.setUpdatedAt(LocalDateTime.now());

        pmsServiceProcessMapper.insert(process);
        log.info("服务流程创建成功：id={}", process.getId());

        return process;
    }

    @Transactional(rollbackFor = Exception.class)
    public PmsServiceProcess update(Integer id, ServiceProcessCreateRequest request, Integer merchantId) {
        log.info("更新服务流程：id={}, merchantId={}", id, merchantId);

        PmsServiceProcess existingProcess = findByIdWithMerchant(id);
        if (existingProcess == null) {
            throw new BadRequestException("服务流程不存在");
        }

        if (!existingProcess.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务流程");
        }

        if (request.getName() != null && request.getName().trim().isEmpty()) {
            throw new BadRequestException("流程名称不能为空");
        }

        existingProcess.setName(request.getName());
        existingProcess.setDescription(request.getDescription());
        
        if (request.getSteps() != null && !request.getSteps().isEmpty()) {
            try {
                String stepsJson = objectMapper.writeValueAsString(request.getSteps());
                existingProcess.setSteps(stepsJson);
            } catch (JsonProcessingException e) {
                throw new BadRequestException("流程步骤格式错误");
            }
        }
        
        existingProcess.setEstimatedDuration(request.getEstimatedDuration());
        existingProcess.setStatus(request.getStatus());
        existingProcess.setVersion(request.getVersion());
        existingProcess.setIsDefault(request.getIsDefault());
        existingProcess.setUpdatedAt(LocalDateTime.now());

        pmsServiceProcessMapper.updateById(existingProcess);
        log.info("服务流程更新成功：id={}", id);

        return existingProcess;
    }

    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id, Integer merchantId) {
        log.info("删除服务流程：id={}, merchantId={}", id, merchantId);

        PmsServiceProcess existingProcess = findByIdWithMerchant(id);
        if (existingProcess == null) {
            throw new BadRequestException("服务流程不存在");
        }

        if (!existingProcess.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务流程");
        }

        pmsServiceProcessMapper.deleteById(id);
        log.info("服务流程删除成功：id={}", id);
    }

    @Transactional(rollbackFor = Exception.class)
    public PmsServiceProcess setAsDefault(Integer id, Integer merchantId) {
        log.info("设置默认服务流程：id={}, merchantId={}", id, merchantId);

        PmsServiceProcess process = findByIdWithMerchant(id);
        if (process == null) {
            throw new BadRequestException("服务流程不存在");
        }

        if (!process.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务流程");
        }

        LambdaQueryWrapper<PmsServiceProcess> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceProcess::getMerchantId, merchantId)
               .eq(PmsServiceProcess::getServiceItemId, process.getServiceItemId())
               .eq(PmsServiceProcess::getIsDefault, 1);
        
        PmsServiceProcess currentDefault = pmsServiceProcessMapper.selectOne(wrapper);
        if (currentDefault != null && !currentDefault.getId().equals(id)) {
            currentDefault.setIsDefault(0);
            currentDefault.setUpdatedAt(LocalDateTime.now());
            pmsServiceProcessMapper.updateById(currentDefault);
        }

        process.setIsDefault(1);
        process.setUpdatedAt(LocalDateTime.now());
        pmsServiceProcessMapper.updateById(process);

        log.info("默认服务流程设置成功：id={}", id);
        return process;
    }

    @Override
    public List<PmsServiceProcess> listByServiceItemId(Integer serviceItemId) {
        LambdaQueryWrapper<PmsServiceProcess> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceProcess::getServiceItemId, serviceItemId);
        return pmsServiceProcessMapper.selectList(wrapper);
    }

    @Override
    public List<PmsServiceProcess> listByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<PmsServiceProcess> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceProcess::getMerchantId, merchantId);
        return pmsServiceProcessMapper.selectList(wrapper);
    }
}
