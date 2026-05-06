package com.petshop.service.impl;

import com.petshop.entity.Prescription;
import com.petshop.service.impl.PrescriptionAuditServiceImpl;


import com.petshop.service.PrescriptionAuditService;


import org.springframework.stereotype.Service;
import java.util.List;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PrescriptionAuditServiceImpl implements PrescriptionAuditService {

    @Override
    public List<String> uploadPrescriptionImages(Integer userId, Integer prescriptionId, MultipartFile[] images) {
        return List.of();
    }

    @Override
    public boolean submitForAudit(Integer prescriptionId) {
        return false;
    }

    @Override
    public boolean auditPrescription(Integer prescriptionId, boolean approved, String reason, Integer auditorId) {
        return false;
    }

    @Override
    public String getPrescriptionStatus(Integer prescriptionId) {
        return "";
    }

    @Override
    public List<Prescription> getUserPrescriptions(Integer userId) {
        return List.of();
    }

    @Override
    public List<Prescription> getPendingPrescriptions() {
        return List.of();
    }

    @Override
    public boolean isValidPrescription(Integer prescriptionId) {
        return false;
    }
}
