package com.petshop.service.pms.impl;

import com.petshop.dto.pms.ServiceProcessCreateRequest;
import com.petshop.entity.pms.PmsServiceProcess;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsServiceProcessMapper;
import com.petshop.service.pms.PmsServiceProcessService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class PmsServiceProcessServiceImpl implements PmsServiceProcessService {

    @Autowired
    private PmsServiceProcessMapper pmsServiceProcessMapper;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public List<PmsServiceProcess> findByMerchantId(Integer merchantId) {
        log.info("查询商家服务流程列表：merchantId={}", merchantId);
        return pmsServiceProcessMapper.selectByMerchantId(merchantId);
    }

    @Override
    public List<PmsServiceProcess> findByServiceItemId(Integer serviceItemId) {
        log.info("查询服务项目流程：serviceItemId={}", serviceItemId);
        return pmsServiceProcessMapper.selectByServiceItemId(serviceItemId);
    }

    @Override
    public PmsServiceProcess findById(Integer id) {
        log.info("查询服务流程：id={}", id);
        return pmsServiceProcessMapper.selectById(id);
    }

    @Override
    public PmsServiceProcess findByIdWithMerchant(Integer id) {
        log.info("查询服务流程（含商家信息）：id={}", id);
        return pmsServiceProcessMapper.selectByIdWithMerchant(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceProcess create(Integer serviceItemId, ServiceProcessCreateRequest request, Integer merchantId) {
        log.info("创建服务流程：merchantId={}, serviceItemId={}, name={}", merchantId, serviceItemId, request.getName());

        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new BadRequestException("流程名称不能为空");
        }

        if (request.getSteps() == null || request.getSteps().isEmpty()) {
            throw new BadRequestException("流程步骤不能为空");
        }

        PmsServiceProcess process = new PmsServiceProcess();
        process.setMerchantId(merchantId);
        process.setServiceItemId(serviceItemId);
        process.setName(request.getName());
        process.setDescription(request.getDescription());
        
        try {
            String stepsJson = objectMapper.writeValueAsString(request.getSteps());
            process.setSteps(stepsJson);
        } catch (JsonProcessingException e) {
            throw new BadRequestException("流程步骤格式错误");
        }
        
        process.setEstimatedDuration(request.getEstimatedDuration());
        process.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        process.setVersion(request.getVersion() != null ? request.getVersion() : "1.0");
        process.setIsDefault(request.getIsDefault() != null ? request.getIsDefault() : 0);
        process.setCreatedAt(LocalDateTime.now());
        process.setUpdatedAt(LocalDateTime.now());

        pmsServiceProcessMapper.insert(process);
        log.info("服务流程创建成功：id={}", process.getId());

        return process;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceProcess update(Integer id, ServiceProcessCreateRequest request, Integer merchantId) {
        log.info("更新服务流程：id={}, merchantId={}", id, merchantId);

        PmsServiceProcess existingProcess = findByIdWithMerchant(id);
        if (existingProcess == null) {
            throw new BadRequestException("服务流程不存在");
        }

        if (!existingProcess.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务流程");
        }

        if (request.getName() != null && request.getName().trim().isEmpty()) {
            throw new BadRequestException("流程名称不能为空");
        }

        existingProcess.setName(request.getName());
        existingProcess.setDescription(request.getDescription());
        
        if (request.getSteps() != null && !request.getSteps().isEmpty()) {
            try {
                String stepsJson = objectMapper.writeValueAsString(request.getSteps());
                existingProcess.setSteps(stepsJson);
            } catch (JsonProcessingException e) {
                throw new BadRequestException("流程步骤格式错误");
            }
        }
        
        existingProcess.setEstimatedDuration(request.getEstimatedDuration());
        existingProcess.setStatus(request.getStatus());
        existingProcess.setVersion(request.getVersion());
        existingProcess.setIsDefault(request.getIsDefault());
        existingProcess.setUpdatedAt(LocalDateTime.now());

        pmsServiceProcessMapper.updateById(existingProcess);
        log.info("服务流程更新成功：id={}", id);

        return existingProcess;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id, Integer merchantId) {
        log.info("删除服务流程：id={}, merchantId={}", id, merchantId);

        PmsServiceProcess existingProcess = findByIdWithMerchant(id);
        if (existingProcess == null) {
            throw new BadRequestException("服务流程不存在");
        }

        if (!existingProcess.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务流程");
        }

        pmsServiceProcessMapper.deleteById(id);
        log.info("服务流程删除成功：id={}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceProcess setAsDefault(Integer id, Integer merchantId) {
        log.info("设置默认服务流程：id={}, merchantId={}", id, merchantId);

        PmsServiceProcess process = findByIdWithMerchant(id);
        if (process == null) {
            throw new BadRequestException("服务流程不存在");
        }

        if (!process.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此服务流程");
        }

        LambdaQueryWrapper<PmsServiceProcess> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceProcess::getMerchantId, merchantId)
               .eq(PmsServiceProcess::getServiceItemId, process.getServiceItemId())
               .eq(PmsServiceProcess::getIsDefault, 1);
        
        PmsServiceProcess currentDefault = pmsServiceProcessMapper.selectOne(wrapper);
        if (currentDefault != null && !currentDefault.getId().equals(id)) {
            currentDefault.setIsDefault(0);
            currentDefault.setUpdatedAt(LocalDateTime.now());
            pmsServiceProcessMapper.updateById(currentDefault);
        }

        process.setIsDefault(1);
        process.setUpdatedAt(LocalDateTime.now());
        pmsServiceProcessMapper.updateById(process);

        log.info("默认服务流程设置成功：id={}", id);
        return process;
    }
}
