package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Prescription;
import com.petshop.entity.PrescriptionItem;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.PrescriptionItemMapper;
import com.petshop.mapper.PrescriptionMapper;
import com.petshop.service.PrescriptionService;
import jakarta.annotation.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PrescriptionServiceImpl implements PrescriptionService {

    @Resource
    private PrescriptionMapper prescriptionMapper;

    @Resource
    private PrescriptionItemMapper prescriptionItemMapper;

    @Override
    public Prescription create(Prescription prescription) {
        if (prescription.getPrescriptionDate() == null) {
            prescription.setPrescriptionDate(LocalDate.now());
        }
        if (prescription.getStatus() == null) {
            prescription.setStatus("pending");
        }
        if (prescription.getTotalAmount() == null) {
            prescription.setTotalAmount(BigDecimal.ZERO);
        }
        prescriptionMapper.insert(prescription);
        return prescription;
    }

    @Override
    public Prescription findById(Integer id) {
        Prescription prescription = prescriptionMapper.selectById(id);
        if (prescription == null) {
            throw new ResourceNotFoundException("处方", "id", id);
        }
        return prescription;
    }

    @Override
    public List<Prescription> findByMedicalRecordId(Integer medicalRecordId) {
        return prescriptionMapper.selectByMedicalRecordId(medicalRecordId);
    }

    @Override
    public List<Prescription> findByDoctorId(Integer doctorId) {
        return prescriptionMapper.selectByDoctorId(doctorId);
    }

    @Override
    public Page<Prescription> findAll(int page, int size) {
        Page<Prescription> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Prescription> wrapper = new LambdaQueryWrapper<Prescription>()
                .orderByDesc(Prescription::getCreatedAt);
        return prescriptionMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Page<Prescription> searchByStatus(String status, int page, int size) {
        Page<Prescription> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Prescription> wrapper = new LambdaQueryWrapper<Prescription>()
                .eq(Prescription::getStatus, status)
                .orderByDesc(Prescription::getCreatedAt);
        return prescriptionMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Prescription update(Prescription prescription) {
        Prescription existing = findById(prescription.getId());
        prescriptionMapper.updateById(prescription);
        return prescription;
    }

    @Override
    public void delete(Integer id) {
        Prescription prescription = findById(id);
        prescriptionMapper.deleteById(id);
    }

    @Override
    @Transactional
    public Prescription createWithItems(Prescription prescription, List<PrescriptionItem> items) {
        if (prescription.getPrescriptionDate() == null) {
            prescription.setPrescriptionDate(LocalDate.now());
        }
        prescription.setStatus("pending");
        prescriptionMapper.insert(prescription);

        BigDecimal totalAmount = BigDecimal.ZERO;

        if (items != null && !items.isEmpty()) {
            for (PrescriptionItem item : items) {
                item.setPrescriptionId(prescription.getId());
                if (item.getPrice() == null) {
                    item.setPrice(BigDecimal.ZERO);
                }
                prescriptionItemMapper.insert(item);

                if (item.getPrice() != null && item.getQuantity() != null) {
                    totalAmount = totalAmount.add(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
                }
            }
        }

        prescription.setTotalAmount(totalAmount);
        prescriptionMapper.updateById(prescription);

        prescription.setItems(items);
        return prescription;
    }

    @Override
    @Transactional
    public Prescription approvePrescription(Integer prescriptionId) {
        Prescription prescription = findById(prescriptionId);
        if (!"pending".equals(prescription.getStatus())) {
            throw new BadRequestException("只有待审核状态的处方才能审批");
        }
        prescription.setStatus("approved");
        prescriptionMapper.updateById(prescription);
        return prescription;
    }

    @Override
    @Transactional
    public Prescription rejectPrescription(Integer prescriptionId) {
        Prescription prescription = findById(prescriptionId);
        if (!"pending".equals(prescription.getStatus())) {
            throw new BadRequestException("只有待审核状态的处方才能驳回");
        }
        prescription.setStatus("rejected");
        prescriptionMapper.updateById(prescription);
        return prescription;
    }

    @Override
    @Transactional
    public Prescription completePrescription(Integer prescriptionId) {
        Prescription prescription = findById(prescriptionId);
        if (!"approved".equals(prescription.getStatus())) {
            throw new BadRequestException("只有已审批状态的处方才能完成");
        }
        prescription.setStatus("completed");
        prescriptionMapper.updateById(prescription);
        return prescription;
    }

    @Override
    public List<PrescriptionItem> getPrescriptionItems(Integer prescriptionId) {
        findById(prescriptionId);
        return prescriptionItemMapper.selectByPrescriptionId(prescriptionId);
    }

    @Override
    public BigDecimal calculateTotalAmount(Integer prescriptionId) {
        List<PrescriptionItem> items = getPrescriptionItems(prescriptionId);
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (PrescriptionItem item : items) {
            if (item.getPrice() != null && item.getQuantity() != null) {
                totalAmount = totalAmount.add(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            }
        }
        return totalAmount;
    }

    @Override
    public Map<String, Object> getPrescriptionDetail(Integer prescriptionId) {
        Prescription prescription = findById(prescriptionId);
        List<PrescriptionItem> items = getPrescriptionItems(prescriptionId);

        Map<String, Object> result = new HashMap<>();
        result.put("prescription", prescription);
        result.put("items", items);
        result.put("totalAmount", calculateTotalAmount(prescriptionId));
        return result;
    }

    @Override
    public Map<String, Object> getPrescriptionsByMedicalRecord(Integer medicalRecordId, int page, int size) {
        Page<Prescription> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Prescription> wrapper = new LambdaQueryWrapper<Prescription>()
                .eq(Prescription::getMedicalRecordId, medicalRecordId)
                .orderByDesc(Prescription::getPrescriptionDate);
        Page<Prescription> resultPage = prescriptionMapper.selectPage(pageParam, wrapper);

        Map<String, Object> result = new HashMap<>();
        result.put("data", resultPage.getRecords());
        result.put("total", resultPage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) resultPage.getTotal() / size));
        return result;
    }

    @Override
    @Transactional
    public int batchUpdateStatus(List<Integer> ids, String status) {
        int count = 0;
        for (Integer id : ids) {
            Prescription prescription = prescriptionMapper.selectById(id);
            if (prescription != null) {
                prescription.setStatus(status);
                prescriptionMapper.updateById(prescription);
                count++;
            }
        }
        return count;
    }
}
