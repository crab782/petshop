package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Referral;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.ReferralMapper;
import com.petshop.service.ReferralService;
import jakarta.annotation.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReferralServiceImpl implements ReferralService {

    @Resource
    private ReferralMapper referralMapper;

    @Override
    public Referral create(Referral referral) {
        if (referral.getReferralDate() == null) {
            referral.setReferralDate(LocalDate.now());
        }
        if (referral.getStatus() == null) {
            referral.setStatus("pending");
        }
        referralMapper.insert(referral);
        return referral;
    }

    @Override
    public Referral findById(Integer id) {
        Referral referral = referralMapper.selectById(id);
        if (referral == null) {
            throw new ResourceNotFoundException("转诊", "id", id);
        }
        return referral;
    }

    @Override
    public List<Referral> findByMedicalRecordId(Integer medicalRecordId) {
        return referralMapper.selectByMedicalRecordId(medicalRecordId);
    }

    @Override
    public List<Referral> findByDepartment(Integer departmentId) {
        LambdaQueryWrapper<Referral> wrapper = new LambdaQueryWrapper<Referral>()
                .and(w -> w.eq(Referral::getFromDepartmentId, departmentId)
                        .or()
                        .eq(Referral::getToDepartmentId, departmentId))
                .orderByDesc(Referral::getReferralDate);
        return referralMapper.selectList(wrapper);
    }

    @Override
    public List<Referral> findByFromDepartment(Integer fromDepartmentId) {
        LambdaQueryWrapper<Referral> wrapper = new LambdaQueryWrapper<Referral>()
                .eq(Referral::getFromDepartmentId, fromDepartmentId)
                .orderByDesc(Referral::getReferralDate);
        return referralMapper.selectList(wrapper);
    }

    @Override
    public List<Referral> findByToDepartment(Integer toDepartmentId) {
        LambdaQueryWrapper<Referral> wrapper = new LambdaQueryWrapper<Referral>()
                .eq(Referral::getToDepartmentId, toDepartmentId)
                .orderByDesc(Referral::getReferralDate);
        return referralMapper.selectList(wrapper);
    }

    @Override
    public Page<Referral> findAll(int page, int size) {
        Page<Referral> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Referral> wrapper = new LambdaQueryWrapper<Referral>()
                .orderByDesc(Referral::getCreatedAt);
        return referralMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Page<Referral> searchByStatus(String status, int page, int size) {
        Page<Referral> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Referral> wrapper = new LambdaQueryWrapper<Referral>()
                .eq(Referral::getStatus, status)
                .orderByDesc(Referral::getCreatedAt);
        return referralMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Referral update(Referral referral) {
        Referral existing = findById(referral.getId());
        referralMapper.updateById(referral);
        return referral;
    }

    @Override
    public void delete(Integer id) {
        Referral referral = findById(id);
        referralMapper.deleteById(id);
    }

    @Override
    @Transactional
    public Referral createReferral(Integer medicalRecordId, Integer fromDepartmentId,
                                    Integer toDepartmentId, String reason) {
        if (fromDepartmentId.equals(toDepartmentId)) {
            throw new BadRequestException("转出科室和转入科室不能相同");
        }

        Referral referral = new Referral();
        referral.setMedicalRecordId(medicalRecordId);
        referral.setFromDepartmentId(fromDepartmentId);
        referral.setToDepartmentId(toDepartmentId);
        referral.setReason(reason);
        referral.setReferralDate(LocalDate.now());
        referral.setStatus("pending");

        referralMapper.insert(referral);
        return referral;
    }

    @Override
    @Transactional
    public Referral acceptReferral(Integer referralId) {
        Referral referral = findById(referralId);
        if (!"pending".equals(referral.getStatus())) {
            throw new BadRequestException("只有待处理的转诊才能接受");
        }
        referral.setStatus("accepted");
        referralMapper.updateById(referral);
        return referral;
    }

    @Override
    @Transactional
    public Referral rejectReferral(Integer referralId, String reason) {
        Referral referral = findById(referralId);
        if (!"pending".equals(referral.getStatus()) && !"accepted".equals(referral.getStatus())) {
            throw new BadRequestException("只有待处理或已接受的转诊才能拒绝");
        }
        referral.setStatus("rejected");
        if (reason != null && !reason.isEmpty()) {
            String existingReason = referral.getReason();
            if (existingReason != null && !existingReason.isEmpty()) {
                referral.setReason(existingReason + " [拒绝原因: " + reason + "]");
            } else {
                referral.setReason("拒绝原因: " + reason);
            }
        }
        referralMapper.updateById(referral);
        return referral;
    }

    @Override
    @Transactional
    public Referral completeReferral(Integer referralId) {
        Referral referral = findById(referralId);
        if (!"accepted".equals(referral.getStatus())) {
            throw new BadRequestException("只有已接受的转诊才能完成");
        }
        referral.setStatus("completed");
        referralMapper.updateById(referral);
        return referral;
    }

    @Override
    @Transactional
    public Referral setPendingStatus(Integer referralId) {
        Referral referral = findById(referralId);
        referral.setStatus("pending");
        referralMapper.updateById(referral);
        return referral;
    }

    @Override
    public Map<String, Object> getReferralDetail(Integer referralId) {
        Referral referral = findById(referralId);

        Map<String, Object> result = new HashMap<>();
        result.put("referral", referral);
        result.put("status", referral.getStatus());
        return result;
    }

    @Override
    public Map<String, Object> getReferralsByMedicalRecord(Integer medicalRecordId, int page, int size) {
        Page<Referral> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Referral> wrapper = new LambdaQueryWrapper<Referral>()
                .eq(Referral::getMedicalRecordId, medicalRecordId)
                .orderByDesc(Referral::getReferralDate);
        Page<Referral> resultPage = referralMapper.selectPage(pageParam, wrapper);

        Map<String, Object> result = new HashMap<>();
        result.put("data", resultPage.getRecords());
        result.put("total", resultPage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) resultPage.getTotal() / size));
        return result;
    }

    @Override
    public Map<String, Object> getReferralsByDepartment(Integer departmentId, int page, int size) {
        Page<Referral> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Referral> wrapper = new LambdaQueryWrapper<Referral>()
                .and(w -> w.eq(Referral::getFromDepartmentId, departmentId)
                        .or()
                        .eq(Referral::getToDepartmentId, departmentId))
                .orderByDesc(Referral::getReferralDate);
        Page<Referral> resultPage = referralMapper.selectPage(pageParam, wrapper);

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
            Referral referral = referralMapper.selectById(id);
            if (referral != null) {
                referral.setStatus(status);
                referralMapper.updateById(referral);
                count++;
            }
        }
        return count;
    }

    @Override
    public long countByStatus(String status) {
        LambdaQueryWrapper<Referral> wrapper = new LambdaQueryWrapper<Referral>()
                .eq(Referral::getStatus, status);
        return referralMapper.selectCount(wrapper);
    }

    @Override
    public long countByDepartment(Integer departmentId) {
        LambdaQueryWrapper<Referral> wrapper = new LambdaQueryWrapper<Referral>()
                .and(w -> w.eq(Referral::getFromDepartmentId, departmentId)
                        .or()
                        .eq(Referral::getToDepartmentId, departmentId));
        return referralMapper.selectCount(wrapper);
    }
}
