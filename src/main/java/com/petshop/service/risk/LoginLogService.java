package com.petshop.service.risk;

import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.LoginRecordRequest;
import com.petshop.dto.risk.LoginRecordDTO;
import com.petshop.entity.risk.LoginLog;

import java.util.List;
import java.util.Map;

public interface LoginLogService {
    LoginLog create(LoginRecordRequest request);
    LoginLog getById(Long id);
    PageResult<LoginLog> getPage(LoginRecordRequest request);
    List<LoginLog> getAll();
    List<LoginLog> getByUserId(Long userId);
    List<LoginLog> getByIp(String ip);
    List<LoginLog> getFailedLogins();
    List<Map<String, Object>> countByStatus();
    Long countTotal();
    Long countFailed();
}
