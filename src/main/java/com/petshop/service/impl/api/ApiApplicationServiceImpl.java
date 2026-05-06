package com.petshop.service.impl.api;

import com.petshop.entity.api.ApiApplication;
import com.petshop.service.api.impl.ApiApplicationServiceImpl;


import com.petshop.dto.api.ApiApplicationAuditRequest;
import com.petshop.dto.api.ApiApplicationRequest;
import com.petshop.service.api.ApiApplicationService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ApiApplicationServiceImpl implements ApiApplicationService {

    @Override
    public ApiApplication createApplication(ApiApplicationRequest request, Integer userId, String ownerType) {
        return null;
    }

    @Override
    public ApiApplication auditApplication(Integer applicationId, ApiApplicationAuditRequest request, Integer auditorId) {
        return null;
    }

    @Override
    public ApiApplication getApplicationById(Integer applicationId) {
        return null;
    }

    @Override
    public List<ApiApplication> getApplicationsByOwnerId(Integer ownerId, String ownerType) {
        return List.of();
    }

    @Override
    public List<ApiApplication> getPendingApplications() {
        return List.of();
    }

    @Override
    public boolean updateApplicationStatus(Integer applicationId, String status) {
        return false;
    }

    @Override
    public List<ApiApplication> getApplicationsByStatus(String status) {
        return List.of();
    }
}
