package com.petshop.service.pms.impl;

import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsTechnician;
import com.petshop.entity.pms.PmsTechnicianSkill;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.pms.PmsTechnicianMapper;
import com.petshop.mapper.pms.PmsTechnicianSkillMapper;
import com.petshop.service.pms.PmsTechnicianService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class PmsTechnicianServiceImpl implements PmsTechnicianService {

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PmsTechnicianMapper technicianMapper;

    @Autowired
    private PmsTechnicianSkillMapper skillMapper;

    @Override
    public List<TechnicianDTO> findByMerchantId(Integer merchantId) {
        log.info("查询商家技师列表：merchantId={}", merchantId);
        List<PmsTechnician> technicians = technicianMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnician>()
                .eq(PmsTechnician::getMerchantId, merchantId)
                .orderByDesc(PmsTechnician::getCreatedAt)
        );
        return technicians.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public TechnicianDTO findById(Integer id) {
        log.info("查询技师详情：id={}", id);
        PmsTechnician technician = technicianMapper.selectById(id);
        if (technician == null) {
            throw new BusinessException("技师不存在");
        }
        return convertToDTO(technician);
    }

    @Override
    @Transactional
    public TechnicianDTO create(Integer merchantId, TechnicianCreateRequest request) {
        log.info("创建技师：merchantId={}, employeeNo={}", merchantId, request.getEmployeeNo());

        PmsTechnician existing = technicianMapper.selectOne(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnician>()
                .eq(PmsTechnician::getMerchantId, merchantId)
                .eq(PmsTechnician::getEmployeeNo, request.getEmployeeNo())
        );
        if (existing != null) {
            throw new BusinessException("员工编号已存在");
        }

        PmsTechnician technician = new PmsTechnician();
        technician.setMerchantId(merchantId);
        technician.setEmployeeNo(request.getEmployeeNo());
        technician.setName(request.getName());
        technician.setTechnicianType(request.getTechnicianType());
        technician.setLevel(request.getLevel() != null ? request.getLevel() : "junior");
        technician.setPhone(request.getPhone());
        technician.setEmail(request.getEmail());
        technician.setAvatar(request.getAvatar());
        technician.setBio(request.getBio());
        technician.setWorkStatus(request.getWorkStatus());
        technician.setHireDate(request.getHireDate());
        technician.setCommissionRate(request.getCommissionRate() != null ? request.getCommissionRate() : java.math.BigDecimal.ZERO);
        technician.setBaseSalary(request.getBaseSalary() != null ? request.getBaseSalary() : java.math.BigDecimal.ZERO);
        technician.setTotalServices(0);
        technician.setTotalRevenue(java.math.BigDecimal.ZERO);
        technician.setAvgRating(java.math.BigDecimal.ZERO);

        if (request.getSpecialization() != null) {
            try {
                technician.setSpecialization(objectMapper.writeValueAsString(request.getSpecialization()));
            } catch (JsonProcessingException e) {
                log.warn("序列化专长失败：{}", e.getMessage());
            }
        }
        if (request.getCertificates() != null) {
            try {
                technician.setCertificates(objectMapper.writeValueAsString(request.getCertificates()));
            } catch (JsonProcessingException e) {
                log.warn("序列化资质证书失败：{}", e.getMessage());
            }
        }

        technicianMapper.insert(technician);
        log.info("技师创建成功：id={}", technician.getId());
        return convertToDTO(technician);
    }

    @Override
    @Transactional
    public TechnicianDTO update(Integer id, Integer merchantId, TechnicianUpdateRequest request) {
        log.info("更新技师信息：id={}, merchantId={}", id, merchantId);
        PmsTechnician technician = technicianMapper.selectById(id);
        if (technician == null) {
            throw new BusinessException("技师不存在");
        }
        if (!technician.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权访问其他商家的技师");
        }

        if (request.getName() != null) technician.setName(request.getName());
        if (request.getTechnicianType() != null) technician.setTechnicianType(request.getTechnicianType());
        if (request.getLevel() != null) technician.setLevel(request.getLevel());
        if (request.getPhone() != null) technician.setPhone(request.getPhone());
        if (request.getEmail() != null) technician.setEmail(request.getEmail());
        if (request.getAvatar() != null) technician.setAvatar(request.getAvatar());
        if (request.getBio() != null) technician.setBio(request.getBio());
        if (request.getWorkStatus() != null) technician.setWorkStatus(request.getWorkStatus());
        if (request.getResignationDate() != null) technician.setResignationDate(request.getResignationDate());
        if (request.getCommissionRate() != null) technician.setCommissionRate(request.getCommissionRate());
        if (request.getBaseSalary() != null) technician.setBaseSalary(request.getBaseSalary());

        technicianMapper.updateById(technician);
        log.info("技师信息更新成功：id={}", id);
        return convertToDTO(technician);
    }

    @Override
    @Transactional
    public void delete(Integer id, Integer merchantId) {
        log.info("删除技师：id={}, merchantId={}", id, merchantId);
        PmsTechnician technician = technicianMapper.selectById(id);
        if (technician == null) {
            throw new BusinessException("技师不存在");
        }
        if (!technician.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权删除其他商家的技师");
        }

        technicianMapper.deleteById(id);
        log.info("技师删除成功：id={}", id);
    }

    @Override
    public List<TechnicianSkillDTO> getTechnicianSkills(Integer technicianId, Integer merchantId) {
        log.info("查询技师技能：technicianId={}, merchantId={}", technicianId, merchantId);
        List<PmsTechnicianSkill> skills = skillMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianSkill>()
                .eq(PmsTechnicianSkill::getTechnicianId, technicianId)
                .eq(PmsTechnicianSkill::getMerchantId, merchantId)
        );
        return skills.stream().map(this::convertSkillToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public List<TechnicianSkillDTO> updateTechnicianSkills(Integer technicianId, Integer merchantId, List<TechnicianSkillUpdateRequest> skills) {
        log.info("更新技师技能：technicianId={}, merchantId={}, skills={}", technicianId, merchantId, skills.size());
        
        skillMapper.delete(new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianSkill>()
            .eq(PmsTechnicianSkill::getTechnicianId, technicianId)
            .eq(PmsTechnicianSkill::getMerchantId, merchantId));

        List<TechnicianSkillDTO> result = new ArrayList<>();
        if (skills != null) {
            for (TechnicianSkillUpdateRequest skillReq : skills) {
                PmsTechnicianSkill skill = new PmsTechnicianSkill();
                skill.setMerchantId(merchantId);
                skill.setTechnicianId(technicianId);
                skill.setSkillCategory(skillReq.getSkillCategory() != null ? skillReq.getSkillCategory() : "general");
                skill.setSkillLevel(skillReq.getSkillLevel());
                skill.setCertification(skillReq.getCertification());
                skill.setCertifiedDate(skillReq.getCertifiedDate());
                skill.setExpiryDate(skillReq.getExpiryDate());
                skill.setStatus(skillReq.getStatus() != null ? skillReq.getStatus() : 1);
                skillMapper.insert(skill);
                result.add(convertSkillToDTO(skill));
            }
        }
        return result;
    }

    @Override
    public TechnicianStatsDTO getTechnicianStats(Integer technicianId, Integer merchantId) {
        log.info("查询技师统计：technicianId={}, merchantId={}", technicianId, merchantId);
        PmsTechnician technician = technicianMapper.selectById(technicianId);
        if (technician == null || !technician.getMerchantId().equals(merchantId)) {
            throw new BusinessException("技师不存在");
        }

        TechnicianStatsDTO stats = new TechnicianStatsDTO();
        stats.setTechnicianId(technicianId);
        stats.setTechnicianName(technician.getName());
        stats.setTotalServices(technician.getTotalServices());
        stats.setTotalRevenue(technician.getTotalRevenue());
        stats.setAvgRating(technician.getAvgRating());
        
        return stats;
    }

    @Override
    public List<TechnicianStatsDTO> getAllTechniciansStats(Integer merchantId) {
        log.info("查询所有技师统计：merchantId={}", merchantId);
        List<PmsTechnician> technicians = technicianMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnician>()
                .eq(PmsTechnician::getMerchantId, merchantId)
        );
        return technicians.stream().map(t -> {
            TechnicianStatsDTO stats = new TechnicianStatsDTO();
            stats.setTechnicianId(t.getId());
            stats.setTechnicianName(t.getName());
            stats.setTotalServices(t.getTotalServices());
            stats.setTotalRevenue(t.getTotalRevenue());
            stats.setAvgRating(t.getAvgRating());
            return stats;
        }).collect(Collectors.toList());
    }

    private TechnicianDTO convertToDTO(PmsTechnician technician) {
        TechnicianDTO dto = new TechnicianDTO();
        dto.setId(technician.getId());
        dto.setMerchantId(technician.getMerchantId());
        dto.setUserId(technician.getUserId());
        dto.setEmployeeNo(technician.getEmployeeNo());
        dto.setName(technician.getName());
        dto.setTechnicianType(technician.getTechnicianType());
        dto.setLevel(technician.getLevel());
        dto.setPhone(technician.getPhone());
        dto.setEmail(technician.getEmail());
        dto.setAvatar(technician.getAvatar());
        dto.setBio(technician.getBio());
        dto.setWorkStatus(technician.getWorkStatus());
        dto.setHireDate(technician.getHireDate());
        dto.setResignationDate(technician.getResignationDate());
        dto.setCommissionRate(technician.getCommissionRate());
        dto.setBaseSalary(technician.getBaseSalary());
        dto.setTotalServices(technician.getTotalServices());
        dto.setTotalRevenue(technician.getTotalRevenue());
        dto.setAvgRating(technician.getAvgRating());
        return dto;
    }

    private TechnicianSkillDTO convertSkillToDTO(PmsTechnicianSkill skill) {
        TechnicianSkillDTO dto = new TechnicianSkillDTO();
        dto.setId(skill.getId());
        dto.setTechnicianId(skill.getTechnicianId());
        dto.setSkillCategory(skill.getSkillCategory());
        dto.setSkillLevel(skill.getSkillLevel());
        dto.setCertification(skill.getCertification());
        dto.setCertifiedDate(skill.getCertifiedDate() != null ? skill.getCertifiedDate().toString() : null);
        dto.setExpiryDate(skill.getExpiryDate() != null ? skill.getExpiryDate().toString() : null);
        dto.setStatus(skill.getStatus());
        return dto;
    }
}
