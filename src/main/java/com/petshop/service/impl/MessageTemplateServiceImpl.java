package com.petshop.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.CreateTemplateRequest;
import com.petshop.dto.MessageTemplateDTO;
import com.petshop.entity.MessageTemplate;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.MessageTemplateMapper;
import com.petshop.service.MessageTemplateService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class MessageTemplateServiceImpl implements MessageTemplateService {

    private final MessageTemplateMapper templateMapper;
    private final ObjectMapper objectMapper;

    public MessageTemplateServiceImpl(MessageTemplateMapper templateMapper, ObjectMapper objectMapper) {
        this.templateMapper = templateMapper;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MessageTemplateDTO createTemplate(CreateTemplateRequest request, Long createdBy) {
        MessageTemplate existing = templateMapper.findByCode(request.getCode());
        if (existing != null) {
            throw new BusinessException("模板编码已存在: " + request.getCode());
        }

        MessageTemplate template = new MessageTemplate();
        BeanUtils.copyProperties(request, template);
        template.setStatus("active");
        template.setVersion(1);
        template.setCreatedBy(createdBy);
        template.setIsDeleted(false);

        if (request.getChannels() != null) {
            try {
                template.setChannels(objectMapper.writeValueAsString(request.getChannels()));
            } catch (JsonProcessingException e) {
                throw new BusinessException("渠道格式错误");
            }
        }

        templateMapper.insert(template);
        return toDTO(template);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MessageTemplateDTO updateTemplate(Long id, CreateTemplateRequest request) {
        MessageTemplate template = templateMapper.selectById(id);
        if (template == null) {
            throw new BusinessException("模板不存在");
        }

        BeanUtils.copyProperties(request, template, "id", "code", "version", "createdBy", "createdAt");
        
        if (request.getChannels() != null) {
            try {
                template.setChannels(objectMapper.writeValueAsString(request.getChannels()));
            } catch (JsonProcessingException e) {
                throw new BusinessException("渠道格式错误");
            }
        }

        templateMapper.updateById(template);
        return toDTO(template);
    }

    @Override
    public MessageTemplateDTO getTemplateById(Long id) {
        MessageTemplate template = templateMapper.selectById(id);
        if (template == null) {
            throw new BusinessException("模板不存在");
        }
        return toDTO(template);
    }

    @Override
    public MessageTemplateDTO getTemplateByCode(String code) {
        MessageTemplate template = templateMapper.findByCode(code);
        if (template == null) {
            throw new BusinessException("模板不存在: " + code);
        }
        return toDTO(template);
    }

    @Override
    public List<MessageTemplateDTO> getAllTemplates() {
        List<MessageTemplate> templates = templateMapper.findAllNotDeleted();
        return templates.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public List<MessageTemplateDTO> getTemplatesByType(String type) {
        List<MessageTemplate> templates = templateMapper.findByType(type);
        return templates.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteTemplate(Long id) {
        MessageTemplate template = templateMapper.selectById(id);
        if (template == null) {
            throw new BusinessException("模板不存在");
        }
        template.setIsDeleted(true);
        templateMapper.updateById(template);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void toggleTemplateStatus(Long id, String status) {
        MessageTemplate template = templateMapper.selectById(id);
        if (template == null) {
            throw new BusinessException("模板不存在");
        }
        template.setStatus(status);
        templateMapper.updateById(template);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MessageTemplateDTO createNewVersion(Long id, CreateTemplateRequest request, Long createdBy) {
        MessageTemplate existing = templateMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("模板不存在");
        }

        Integer maxVersion = templateMapper.findMaxVersionByCode(existing.getCode());
        int newVersion = (maxVersion != null ? maxVersion : 0) + 1;

        MessageTemplate newTemplate = new MessageTemplate();
        BeanUtils.copyProperties(request, newTemplate);
        newTemplate.setCode(existing.getCode());
        newTemplate.setStatus("active");
        newTemplate.setVersion(newVersion);
        newTemplate.setCreatedBy(createdBy);
        newTemplate.setIsDeleted(false);

        if (request.getChannels() != null) {
            try {
                newTemplate.setChannels(objectMapper.writeValueAsString(request.getChannels()));
            } catch (JsonProcessingException e) {
                throw new BusinessException("渠道格式错误");
            }
        }

        templateMapper.insert(newTemplate);
        return toDTO(newTemplate);
    }

    @Override
    public List<MessageTemplateDTO> getTemplateVersions(String code) {
        List<MessageTemplate> templates = templateMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MessageTemplate>()
                .eq(MessageTemplate::getCode, code)
                .eq(MessageTemplate::getIsDeleted, false)
                .orderByDesc(MessageTemplate::getVersion)
        );
        return templates.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public String previewTemplate(Long id, Map<String, String> variables) {
        MessageTemplate template = templateMapper.selectById(id);
        if (template == null) {
            throw new BusinessException("模板不存在");
        }
        return renderTemplate(template.getContent(), variables);
    }

    @Override
    public String renderTemplate(String template, Map<String, String> variables) {
        if (template == null) {
            return null;
        }
        if (variables == null) {
            variables = new HashMap<>();
        }
        String result = template;
        for (Map.Entry<String, String> entry : variables.entrySet()) {
            result = result.replace("{" + entry.getKey() + "}", entry.getValue() != null ? entry.getValue() : "");
        }
        return result;
    }

    private MessageTemplateDTO toDTO(MessageTemplate template) {
        MessageTemplateDTO dto = new MessageTemplateDTO();
        BeanUtils.copyProperties(template, dto);
        return dto;
    }
}
