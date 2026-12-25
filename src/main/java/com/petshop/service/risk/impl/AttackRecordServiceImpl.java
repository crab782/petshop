package com.petshop.service.risk.impl;

import com.petshop.service.risk.AttackRecordService;

import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.AttackRecordRequest;
import com.petshop.dto.risk.AttackRecordDTO;
import com.petshop.entity.risk.AttackRecord;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class AttackRecordServiceImpl implements AttackRecordService {

    @Override
    public AttackRecord create(AttackRecordRequest request) {
        return null;
    }

    @Override
    public AttackRecord update(AttackRecordRequest request) {
        return null;
    }

    @Override
    public void delete(Long id) {
        // TODO
    }

    @Override
    public AttackRecord getById(Long id) {
        return null;
    }

    @Override
    public PageResult<AttackRecord> getPage(AttackRecordRequest request) {
        return null;
    }

    @Override
    public List<AttackRecord> getAll() {
        return List.of();
    }

    @Override
    public List<AttackRecord> getByType(String attackType) {
        return List.of();
    }

    @Override
    public List<AttackRecord> getByIp(String ip) {
        return List.of();
    }

    @Override
    public List<AttackRecord> getByStatus(String status) {
        return List.of();
    }

    @Override
    public void blockIp(String ip, String reason) {
        // TODO
    }

    @Override
    public void unblockIp(String ip) {
        // TODO
    }

    @Override
    public List<Map<String, Object>> countByType() {
        return List.of();
    }

    @Override
    public Long countTotal() {
        return 0L;
    }

    @Override
    public PageResult<AttackRecord> getList(Integer page, Integer size, String attackType, String interceptStatus, String riskLevel, String startTime, String endTime) {
        return null;
    }

    @Override
    public AttackRecord getDetail(Long id) {
        return null;
    }

    @Override
    public void blockIp(String ip, Integer blockDuration, String reason) {
        // TODO
    }

}