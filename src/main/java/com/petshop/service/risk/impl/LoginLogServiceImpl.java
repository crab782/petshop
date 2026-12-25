package com.petshop.service.risk.impl;

import com.petshop.service.risk.LoginLogService;

import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.LoginRecordRequest;
import com.petshop.dto.risk.LoginRecordDTO;
import com.petshop.entity.risk.LoginLog;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class LoginLogServiceImpl implements LoginLogService {

    @Override
    public LoginLog create(LoginRecordRequest request) {
        return null;
    }

    @Override
    public LoginLog getById(Long id) {
        return null;
    }

    @Override
    public PageResult<LoginLog> getPage(LoginRecordRequest request) {
        return null;
    }

    @Override
    public List<LoginLog> getAll() {
        return List.of();
    }

    @Override
    public List<LoginLog> getByUserId(Long userId) {
        return List.of();
    }

    @Override
    public List<LoginLog> getByIp(String ip) {
        return List.of();
    }

    @Override
    public List<LoginLog> getFailedLogins() {
        return List.of();
    }

    @Override
    public List<Map<String, Object>> countByStatus() {
        return List.of();
    }

    @Override
    public Long countTotal() {
        return 0L;
    }

    @Override
    public Long countFailed() {
        return 0L;
    }

    @Override
    public PageResult<LoginLog> getList(Integer page, Integer size, Long userId, String username, String loginStatus, String startTime, String endTime, String ipAddress) {
        return null;
    }

    @Override
    public PageResult<LoginLog> getAbnormalList(Integer page, Integer size, String abnormalType, String startTime, String endTime) {
        return null;
    }

}