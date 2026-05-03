package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.OaMaterialDTO;
import com.petshop.entity.OaMaterial;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaMaterialMapper;
import com.petshop.service.OaMaterialService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OaMaterialServiceImpl extends ServiceImpl<OaMaterialMapper, OaMaterial> implements OaMaterialService {

    private final OaMaterialMapper materialMapper;

    public OaMaterialServiceImpl(OaMaterialMapper materialMapper) {
        this.materialMapper = materialMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long uploadMaterial(MultipartFile file, String title, String description, String permission, Long merchantId, Long userId) {
        if (file.isEmpty()) {
            throw new BusinessException("文件不能为空");
        }
        
        // 验证文件大小（限制 50MB）
        long maxSize = 50 * 1024 * 1024;
        if (file.getSize() > maxSize) {
            throw new BusinessException("文件大小不能超过 50MB");
        }
        
        // 验证文件类型
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || !originalFilename.contains(".")) {
            throw new BusinessException("不支持的文件格式");
        }
        
        String fileExtension = originalFilename.substring(originalFilename.lastIndexOf(".")).toLowerCase();
        String[] allowedExtensions = {".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".png", ".jpg", ".jpeg"};
        boolean isAllowed = false;
        for (String ext : allowedExtensions) {
            if (fileExtension.equals(ext)) {
                isAllowed = true;
                break;
            }
        }
        if (!isAllowed) {
            throw new BusinessException("不支持的文件类型，仅支持：" + String.join(", ", allowedExtensions));
        }
        
        String fileName = UUID.randomUUID().toString().replace("-", "") + fileExtension;
        
        String uploadDir = "uploads/oa-materials/" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")) + "/";
        Path uploadPath = Paths.get(uploadDir);
        
        try {
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            
            OaMaterial material = OaMaterial.builder()
                    .merchantId(merchantId.intValue())
                    .uploaderId(userId.intValue())
                    .title(title)
                    .description(description)
                    .fileUrl(filePath.toString())
                    .fileType(file.getContentType())
                    .fileSize(file.getSize())
                    .isPublic("public".equals(permission))
                    .status(1)
                    .downloadCount(0)
                    .viewCount(0)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            
            save(material);
            return material.getId().longValue();
            
        } catch (IOException e) {
            throw new BusinessException("上传文件失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean downloadMaterial(Long materialId, Long userId) {
        OaMaterial material = getById(materialId);
        if (material == null) {
            throw new BusinessException("资料不存在");
        }
        
        if (!hasMaterialPermission(material, userId)) {
            throw new BusinessException("没有权限下载该资料");
        }
        
        material.setDownloadCount(material.getDownloadCount() + 1);
        updateById(material);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updatePermission(Long materialId, String permission, Long userId) {
        OaMaterial material = getById(materialId);
        if (material == null) {
            throw new BusinessException("资料不存在");
        }
        if (!userId.equals(material.getUploaderId().longValue())) {
            throw new BusinessException("只有上传者可以修改权限");
        }
        
        String permissionType = "PUBLIC";
        String visibleUserIds = null;
        
        if ("PRIVATE".equals(permission) || "private".equals(permission)) {
            permissionType = "PRIVATE";
        } else if ("ASSIGNED".equals(permission) || "assigned".equals(permission)) {
            permissionType = "ASSIGNED";
            // 这里可以从请求参数中获取 visibleUserIds，暂时留空
        }
        
        material.setPermissionType(permissionType);
        material.setVisibleUserIds(visibleUserIds);
        material.setUpdatedAt(LocalDateTime.now());
        updateById(material);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteMaterial(Long materialId, Long userId) {
        OaMaterial material = getById(materialId);
        if (material == null) {
            throw new BusinessException("资料不存在");
        }
        if (!userId.equals(material.getUploaderId().longValue())) {
            throw new BusinessException("只有上传者可以删除资料");
        }
        
        try {
            Path filePath = Paths.get(material.getFileUrl());
            if (Files.exists(filePath)) {
                Files.delete(filePath);
            }
        } catch (IOException e) {
            // 文件删除失败不抛出异常
        }
        
        removeById(materialId);
        return true;
    }

    @Override
    public List<OaMaterialDTO> getMyMaterials(Long merchantId, Long userId) {
        List<OaMaterial> materials = materialMapper.findByUploader(merchantId, userId);
        List<OaMaterialDTO> result = new ArrayList<>();
        
        for (OaMaterial material : materials) {
            OaMaterialDTO dto = new OaMaterialDTO();
            dto.setId(material.getId());
            dto.setMerchantId(material.getMerchantId());
            dto.setTitle(material.getTitle());
            dto.setDescription(material.getDescription());
            dto.setCategory(material.getCategory());
            dto.setTags(material.getTags());
            dto.setFileUrl(material.getFileUrl());
            dto.setFileType(material.getFileType());
            dto.setFileSize(material.getFileSize());
            dto.setUploaderId(material.getUploaderId());
            dto.setUploaderName(material.getUploaderName());
            dto.setDepartment(material.getDepartment());
            dto.setDownloadCount(material.getDownloadCount());
            dto.setViewCount(material.getViewCount());
            dto.setIsPublic(material.getIsPublic());
            dto.setStatus(material.getStatus());
            dto.setCreatedAt(material.getCreatedAt());
            dto.setUpdatedAt(material.getUpdatedAt());
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public List<OaMaterialDTO> searchMaterials(Long merchantId, Long userId, String keyword) {
        List<OaMaterial> materials = materialMapper.searchMaterials(merchantId, userId, keyword);
        List<OaMaterialDTO> result = new ArrayList<>();
        
        for (OaMaterial material : materials) {
            OaMaterialDTO dto = new OaMaterialDTO();
            BeanUtils.copyProperties(material, dto);
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public OaMaterialDTO getMaterialDetail(Long materialId, Long userId) {
        OaMaterial material = getById(materialId);
        if (material == null) {
            throw new BusinessException("资料不存在");
        }
        
        if (!hasMaterialPermission(material, userId)) {
            throw new BusinessException("没有权限查看该资料");
        }
        
        OaMaterialDTO dto = new OaMaterialDTO();
        BeanUtils.copyProperties(material, dto);
        
        return dto;
    }

    @Override
    public int getMaterialCount(Long merchantId, Long userId) {
        return materialMapper.countByUploader(merchantId, userId);
    }
    
    /**
     * 检查用户是否有权限访问资料
     */
    private boolean hasMaterialPermission(OaMaterial material, Long userId) {
        if (material == null) {
            return false;
        }
        
        // 上传者本人始终有权限
        if (userId.equals(material.getUploaderId().longValue())) {
            return true;
        }
        
        // 公开资料所有人可访问
        if ("PUBLIC".equals(material.getPermissionType())) {
            return true;
        }
        
        // 私密资料仅上传者可见（已在上文判断）
        if ("PRIVATE".equals(material.getPermissionType())) {
            return false;
        }
        
        // 指定人员资料检查是否在可见范围内
        if ("ASSIGNED".equals(material.getPermissionType())) {
            if (material.getVisibleUserIds() != null && !material.getVisibleUserIds().isEmpty()) {
                String[] userIds = material.getVisibleUserIds().split(",");
                for (String visibleUserId : userIds) {
                    if (userId.equals(Long.parseLong(visibleUserId.trim()))) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
}
