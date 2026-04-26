package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Prescription;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.PrescriptionMapper;
import com.petshop.service.PrescriptionAuditService;
import com.petshop.service.FileUploadService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.Resource;
import java.io.IOException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class PrescriptionAuditServiceImpl implements PrescriptionAuditService {

    @Resource
    private PrescriptionMapper prescriptionMapper;

    @Resource
    private FileUploadService fileUploadService;

    @Override
    @Transactional
    public List<String> uploadPrescriptionImages(Integer userId, Integer prescriptionId, MultipartFile[] images) {
        if (images == null || images.length == 0) {
            throw new BusinessException("处方图片不能为空");
        }

        List<String> imageUrls = new ArrayList<>();
        for (MultipartFile image : images) {
            try {
                String imageUrl = fileUploadService.uploadFile(image, "prescriptions/" + userId);
                imageUrls.add(imageUrl);
            } catch (IOException e) {
                throw new BusinessException("图片上传失败：" + e.getMessage());
            }
        }

        return imageUrls;
    }

    @Override
    @Transactional
    public boolean submitForAudit(Integer prescriptionId) {
        Prescription prescription = prescriptionMapper.selectById(prescriptionId);
        if (prescription == null) {
            throw new BusinessException("处方不存在");
        }

        if ("approved".equals(prescription.getStatus())) {
            throw new BusinessException("处方已审核通过，无需重复提交");
        }

        if ("rejected".equals(prescription.getStatus())) {
            prescription.setStatus("pending");
            prescriptionMapper.updateById(prescription);
            return true;
        }

        prescription.setStatus("pending");
        prescriptionMapper.updateById(prescription);
        return true;
    }

    @Override
    @Transactional
    public boolean auditPrescription(Integer prescriptionId, boolean approved, String reason, Integer auditorId) {
        Prescription prescription = prescriptionMapper.selectById(prescriptionId);
        if (prescription == null) {
            throw new BusinessException("处方不存在");
        }

        if (!"pending".equals(prescription.getStatus())) {
            throw new BusinessException("处方状态不允许审核");
        }

        if (approved) {
            prescription.setStatus("approved");
        } else {
            prescription.setStatus("rejected");
        }

        prescriptionMapper.updateById(prescription);
        return true;
    }

    @Override
    public String getPrescriptionStatus(Integer prescriptionId) {
        Prescription prescription = prescriptionMapper.selectById(prescriptionId);
        if (prescription == null) {
            return null;
        }
        return prescription.getStatus();
    }

    @Override
    public List<Prescription> getUserPrescriptions(Integer userId) {
        LambdaQueryWrapper<Prescription> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Prescription::getDoctorId, userId)
               .orderByDesc(Prescription::getPrescriptionDate);
        
        return prescriptionMapper.selectList(wrapper);
    }

    @Override
    public List<Prescription> getPendingPrescriptions() {
        LambdaQueryWrapper<Prescription> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Prescription::getStatus, "pending")
               .orderByAsc(Prescription::getCreatedAt);
        
        return prescriptionMapper.selectList(wrapper);
    }

    @Override
    public boolean isValidPrescription(Integer prescriptionId) {
        Prescription prescription = prescriptionMapper.selectById(prescriptionId);
        if (prescription == null) {
            return false;
        }

        if (!"approved".equals(prescription.getStatus())) {
            return false;
        }

        if (prescription.getPrescriptionDate() == null) {
            return false;
        }

        LocalDate today = LocalDate.now();
        long daysDiff = java.time.temporal.ChronoUnit.DAYS.between(prescription.getPrescriptionDate(), today);
        
        return daysDiff <= 30;
    }
}
