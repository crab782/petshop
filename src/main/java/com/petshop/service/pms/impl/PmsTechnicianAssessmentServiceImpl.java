package com.petshop.service.pms.impl;

import com.petshop.dto.pms.TechnicianAssessmentCreateRequest;
import com.petshop.dto.pms.TechnicianAssessmentDTO;
import com.petshop.entity.pms.PmsTechnician;
import com.petshop.entity.pms.PmsTechnicianAssessment;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.pms.PmsTechnicianAssessmentMapper;
import com.petshop.mapper.pms.PmsTechnicianMapper;
import com.petshop.service.pms.PmsTechnicianAssessmentService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
public class PmsTechnicianAssessmentServiceImpl implements PmsTechnicianAssessmentService {

    @Autowired
    private PmsTechnicianAssessmentMapper assessmentMapper;

    @Autowired
    private PmsTechnicianMapper technicianMapper;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public List<TechnicianAssessmentDTO> findByMerchantId(Integer merchantId) {
        log.info("查询商家考核记录：merchantId={}", merchantId);
        List<PmsTechnicianAssessment> assessments = assessmentMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianAssessment>()
                .eq(PmsTechnicianAssessment::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianAssessment::getAssessmentDate)
        );
        return assessments.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public List<TechnicianAssessmentDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        log.info("查询技师考核记录：technicianId={}, merchantId={}", technicianId, merchantId);
        List<PmsTechnicianAssessment> assessments = assessmentMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianAssessment>()
                .eq(PmsTechnicianAssessment::getTechnicianId, technicianId)
                .eq(PmsTechnicianAssessment::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianAssessment::getAssessmentDate)
        );
        return assessments.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TechnicianAssessmentDTO create(Integer merchantId, TechnicianAssessmentCreateRequest request) {
        log.info("创建考核记录：merchantId={}, technicianId={}", merchantId, request.getTechnicianId());

        PmsTechnician technician = technicianMapper.selectById(request.getTechnicianId());
        if (technician == null || !technician.getMerchantId().equals(merchantId)) {
            throw new BusinessException("技师不存在");
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        Integer assessorId = null;
        if (authentication != null && authentication.getPrincipal() instanceof com.petshop.security.model.MerchantUserDetails) {
            assessorId = ((com.petshop.security.model.MerchantUserDetails) authentication.getPrincipal()).getUserId();
        }

        try {
            PmsTechnicianAssessment assessment = new PmsTechnicianAssessment();
            assessment.setMerchantId(merchantId);
            assessment.setTechnicianId(request.getTechnicianId());
            assessment.setAssessmentType(request.getAssessmentType());
            assessment.setAssessmentPeriod(request.getAssessmentPeriod());
            assessment.setAssessmentDate(request.getAssessmentDate());
            assessment.setKpiScores(objectMapper.writeValueAsString(request.getKpiScores()));
            assessment.setTotalScore(request.getTotalScore());
            assessment.setPerformanceLevel(request.getPerformanceLevel());
            assessment.setBonusAmount(request.getBonusAmount() != null ? request.getBonusAmount() : java.math.BigDecimal.ZERO);
            assessment.setFeedback(request.getFeedback());
            assessment.setImprovementPlan(request.getImprovementPlan());
            assessment.setAssessorId(assessorId != null ? assessorId : 0);
            assessment.setStatus(1);

            assessmentMapper.insert(assessment);
            log.info("考核记录创建成功：id={}", assessment.getId());
            return convertToDTO(assessment);
        } catch (Exception e) {
            log.error("创建考核记录失败：{}", e.getMessage(), e);
            throw new BusinessException("创建考核记录失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional
    public void delete(Integer id, Integer merchantId) {
        log.info("删除考核记录：id={}, merchantId={}", id, merchantId);
        PmsTechnicianAssessment assessment = assessmentMapper.selectById(id);
        if (assessment == null) {
            throw new BusinessException("考核记录不存在");
        }
        if (!assessment.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权删除其他商家的考核记录");
        }

        assessmentMapper.deleteById(id);
        log.info("考核记录删除成功：id={}", id);
    }

    private TechnicianAssessmentDTO convertToDTO(PmsTechnicianAssessment assessment) {
        TechnicianAssessmentDTO dto = new TechnicianAssessmentDTO();
        dto.setId(assessment.getId());
        dto.setTechnicianId(assessment.getTechnicianId());
        dto.setAssessmentType(assessment.getAssessmentType());
        dto.setAssessmentPeriod(assessment.getAssessmentPeriod());
        dto.setAssessmentDate(assessment.getAssessmentDate());
        dto.setTotalScore(assessment.getTotalScore());
        dto.setPerformanceLevel(assessment.getPerformanceLevel());
        dto.setBonusAmount(assessment.getBonusAmount());
        dto.setFeedback(assessment.getFeedback());
        dto.setImprovementPlan(assessment.getImprovementPlan());
        dto.setAssessorId(assessment.getAssessorId());
        dto.setStatus(assessment.getStatus());

        try {
            if (assessment.getKpiScores() != null) {
                dto.setKpiScores(objectMapper.readValue(assessment.getKpiScores(), Object.class));
            }
        } catch (Exception e) {
            log.warn("解析 KPI 评分失败：{}", e.getMessage());
        }

        PmsTechnician technician = technicianMapper.selectById(assessment.getTechnicianId());
        if (technician != null) {
            dto.setTechnicianName(technician.getName());
        }

        return dto;
    }
}
