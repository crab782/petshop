package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmCustomerServiceScript;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmCustomerServiceScriptMapper;
import com.petshop.service.crm.CrmCustomerServiceScriptService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmCustomerServiceScriptServiceImpl implements CrmCustomerServiceScriptService {

    @Resource
    private CrmCustomerServiceScriptMapper scriptMapper;

    @Override
    public CrmCustomerServiceScript getScriptById(Integer id) {
        CrmCustomerServiceScript script = scriptMapper.selectById(id);
        if (script == null) {
            throw new ResourceNotFoundException("话术不存在");
        }
        return script;
    }

    @Override
    public Page<CrmCustomerServiceScript> getScripts(Integer page, Integer size, String category, Boolean isActive, String keyword) {
        Page<CrmCustomerServiceScript> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmCustomerServiceScript> wrapper = new LambdaQueryWrapper<>();
        
        if (category != null && !category.isEmpty()) {
            wrapper.eq(CrmCustomerServiceScript::getCategory, category);
        }
        
        if (isActive != null) {
            wrapper.eq(CrmCustomerServiceScript::getIsActive, isActive);
        }
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmCustomerServiceScript::getTitle, keyword)
                    .or().like(CrmCustomerServiceScript::getContent, keyword)
                    .or().like(CrmCustomerServiceScript::getKeywords, keyword));
        }
        
        wrapper.orderByAsc(CrmCustomerServiceScript::getSortOrder);
        return scriptMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public List<CrmCustomerServiceScript> getAllActiveScripts() {
        LambdaQueryWrapper<CrmCustomerServiceScript> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmCustomerServiceScript::getIsActive, true)
                .orderByAsc(CrmCustomerServiceScript::getSortOrder);
        return scriptMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public CrmCustomerServiceScript createScript(CrmCustomerServiceScript script) {
        if (script.getScriptNo() == null || script.getScriptNo().isEmpty()) {
            script.setScriptNo(generateScriptNo());
        }
        
        if (script.getIsActive() == null) {
            script.setIsActive(true);
        }
        
        if (script.getSortOrder() == null) {
            script.setSortOrder(0);
        }
        
        if (script.getUsageCount() == null) {
            script.setUsageCount(0);
        }
        
        scriptMapper.insert(script);
        return script;
    }

    @Override
    @Transactional
    public CrmCustomerServiceScript updateScript(CrmCustomerServiceScript script) {
        CrmCustomerServiceScript existingScript = getScriptById(script.getId());
        
        if (script.getTitle() != null) {
            existingScript.setTitle(script.getTitle());
        }
        if (script.getCategory() != null) {
            existingScript.setCategory(script.getCategory());
        }
        if (script.getScenario() != null) {
            existingScript.setScenario(script.getScenario());
        }
        if (script.getContent() != null) {
            existingScript.setContent(script.getContent());
        }
        if (script.getKeywords() != null) {
            existingScript.setKeywords(script.getKeywords());
        }
        if (script.getIsActive() != null) {
            existingScript.setIsActive(script.getIsActive());
        }
        if (script.getSortOrder() != null) {
            existingScript.setSortOrder(script.getSortOrder());
        }
        
        scriptMapper.updateById(existingScript);
        return existingScript;
    }

    @Override
    @Transactional
    public void deleteScript(Integer id) {
        scriptMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteScripts(List<Integer> ids) {
        scriptMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    public CrmCustomerServiceScript updateScriptStatus(Integer scriptId, Boolean isActive) {
        CrmCustomerServiceScript script = getScriptById(scriptId);
        script.setIsActive(isActive);
        scriptMapper.updateById(script);
        return script;
    }

    @Override
    @Transactional
    public void incrementUsageCount(Integer scriptId) {
        CrmCustomerServiceScript script = getScriptById(scriptId);
        script.setUsageCount(script.getUsageCount() + 1);
        scriptMapper.updateById(script);
    }

    @Override
    public List<CrmCustomerServiceScript> searchScriptsByKeyword(String keyword) {
        LambdaQueryWrapper<CrmCustomerServiceScript> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmCustomerServiceScript::getIsActive, true)
                .and(w -> w.like(CrmCustomerServiceScript::getTitle, keyword)
                        .or().like(CrmCustomerServiceScript::getContent, keyword)
                        .or().like(CrmCustomerServiceScript::getKeywords, keyword))
                .orderByAsc(CrmCustomerServiceScript::getSortOrder);
        return scriptMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> getScriptStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        
        long totalScripts = scriptMapper.selectCount(null);
        
        long activeScripts = scriptMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomerServiceScript>()
                .eq(CrmCustomerServiceScript::getIsActive, true)
        );
        
        List<CrmCustomerServiceScript> allScripts = scriptMapper.selectList(null);
        int totalUsage = allScripts.stream()
                .mapToInt(s -> s.getUsageCount() != null ? s.getUsageCount() : 0)
                .sum();
        
        statistics.put("totalScripts", totalScripts);
        statistics.put("activeScripts", activeScripts);
        statistics.put("totalUsage", totalUsage);
        
        Map<String, Long> categoryDistribution = allScripts.stream()
                .filter(s -> s.getCategory() != null)
                .collect(Collectors.groupingBy(CrmCustomerServiceScript::getCategory, Collectors.counting()));
        statistics.put("categoryDistribution", categoryDistribution);
        
        List<CrmCustomerServiceScript> topScripts = allScripts.stream()
                .sorted(Comparator.comparingInt(CrmCustomerServiceScript::getUsageCount).reversed())
                .limit(10)
                .collect(Collectors.toList());
        statistics.put("topScripts", topScripts);
        
        return statistics;
    }

    private String generateScriptNo() {
        return "S" + System.currentTimeMillis() + new Random().nextInt(1000);
    }
}
