package com.petshop.service;

import com.petshop.dto.CreateTemplateRequest;
import com.petshop.dto.MessageTemplateDTO;

import java.util.List;
import java.util.Map;

public interface MessageTemplateService {
    MessageTemplateDTO createTemplate(CreateTemplateRequest request, Long createdBy);
    MessageTemplateDTO updateTemplate(Long id, CreateTemplateRequest request);
    MessageTemplateDTO getTemplateById(Long id);
    MessageTemplateDTO getTemplateByCode(String code);
    List<MessageTemplateDTO> getAllTemplates();
    List<MessageTemplateDTO> getTemplatesByType(String type);
    void deleteTemplate(Long id);
    void toggleTemplateStatus(Long id, String status);
    MessageTemplateDTO createNewVersion(Long id, CreateTemplateRequest request, Long createdBy);
    List<MessageTemplateDTO> getTemplateVersions(String code);
    String previewTemplate(Long id, Map<String, String> variables);
    String renderTemplate(String template, Map<String, String> variables);
}
