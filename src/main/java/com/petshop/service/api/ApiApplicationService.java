package com.petshop.service.api;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.api.ApiApplicationAuditRequest;
import com.petshop.dto.api.ApiApplicationRequest;
import com.petshop.entity.api.ApiApplication;

import java.util.List;

public interface ApiApplicationService extends IService<ApiApplication> {

    ApiApplication createApplication(ApiApplicationRequest request, Integer userId, String ownerType);

    ApiApplication auditApplication(Integer applicationId, ApiApplicationAuditRequest request, Integer auditorId);

    ApiApplication getApplicationById(Integer applicationId);

    List<ApiApplication> getApplicationsByOwnerId(Integer ownerId, String ownerType);

    List<ApiApplication> getPendingApplications();

    boolean updateApplicationStatus(Integer applicationId, String status);

    List<ApiApplication> getApplicationsByStatus(String status);
}
