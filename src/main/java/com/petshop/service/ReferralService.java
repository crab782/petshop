package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Referral;

import java.util.List;
import java.util.Map;

public interface ReferralService {

    Referral create(Referral referral);

    Referral findById(Integer id);

    List<Referral> findByMedicalRecordId(Integer medicalRecordId);

    List<Referral> findByDepartment(Integer departmentId);

    List<Referral> findByFromDepartment(Integer fromDepartmentId);

    List<Referral> findByToDepartment(Integer toDepartmentId);

    Page<Referral> findAll(int page, int size);

    Page<Referral> searchByStatus(String status, int page, int size);

    Referral update(Referral referral);

    void delete(Integer id);

    Referral createReferral(Integer medicalRecordId, Integer fromDepartmentId, 
                            Integer toDepartmentId, String reason);

    Referral acceptReferral(Integer referralId);

    Referral rejectReferral(Integer referralId, String reason);

    Referral completeReferral(Integer referralId);

    Referral setPendingStatus(Integer referralId);

    Map<String, Object> getReferralDetail(Integer referralId);

    Map<String, Object> getReferralsByMedicalRecord(Integer medicalRecordId, int page, int size);

    Map<String, Object> getReferralsByDepartment(Integer departmentId, int page, int size);

    int batchUpdateStatus(List<Integer> ids, String status);

    long countByStatus(String status);

    long countByDepartment(Integer departmentId);
}
