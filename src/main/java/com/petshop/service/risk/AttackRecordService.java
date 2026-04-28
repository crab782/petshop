package com.petshop.service.risk;

import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.AttackRecordRequest;
import com.petshop.dto.risk.AttackRecordDTO;
import com.petshop.entity.risk.AttackRecord;

import java.util.List;
import java.util.Map;

public interface AttackRecordService {
    AttackRecord create(AttackRecordRequest request);
    AttackRecord update(AttackRecordRequest request);
    void delete(Long id);
    AttackRecord getById(Long id);
    PageResult<AttackRecord> getPage(AttackRecordRequest request);
    List<AttackRecord> getAll();
    List<AttackRecord> getByType(String attackType);
    List<AttackRecord> getByIp(String ip);
    List<AttackRecord> getByStatus(String status);
    void blockIp(String ip, String reason);
    void unblockIp(String ip);
    List<Map<String, Object>> countByType();
    Long countTotal();
}
