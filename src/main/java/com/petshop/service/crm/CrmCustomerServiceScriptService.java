package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmCustomerServiceScript;

import java.util.List;
import java.util.Map;

public interface CrmCustomerServiceScriptService {

    CrmCustomerServiceScript getScriptById(Integer id);

    Page<CrmCustomerServiceScript> getScripts(Integer page, Integer size, String category, Boolean isActive, String keyword);

    List<CrmCustomerServiceScript> getAllActiveScripts();

    CrmCustomerServiceScript createScript(CrmCustomerServiceScript script);

    CrmCustomerServiceScript updateScript(CrmCustomerServiceScript script);

    void deleteScript(Integer id);

    void batchDeleteScripts(List<Integer> ids);

    CrmCustomerServiceScript updateScriptStatus(Integer scriptId, Boolean isActive);

    void incrementUsageCount(Integer scriptId);

    List<CrmCustomerServiceScript> searchScriptsByKeyword(String keyword);

    Map<String, Object> getScriptStatistics();
}
