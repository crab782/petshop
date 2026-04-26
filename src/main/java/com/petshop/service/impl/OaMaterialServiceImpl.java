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
        
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null && originalFilename.contains(".") 
            ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
            : "";
        
        String fileName = UUID.randomUUID().toString().replace("-", "") + fileExtension;
        
        String uploadDir = "uploads/oa-materials/" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")) + "/";
        Path uploadPath = Paths.get(uploadDir);
        
        try {
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            
            OaMaterial material = new OaMaterial();
            material.setMerchantId(merchantId);
            material.setUploaderId(userId);
            material.setTitle(title);
            material.setDescription(description);
            material.setFileName(originalFilename);
            material.setFilePath(filePath.toString());
            material.setFileSize(file.getSize());
            material.setFileType(file.getContentType());
            material.setPermission(permission != null ? permission : "private");
            material.setDownloadCount(0);
            
            save(material);
            return material.getId();
            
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
        
        if (!"public".equals(material.getPermission()) && !userId.equals(material.getUploaderId())) {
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
        if (!userId.equals(material.getUploaderId())) {
            throw new BusinessException("只有上传者可以修改权限");
        }
        
        material.setPermission(permission);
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
        if (!userId.equals(material.getUploaderId())) {
            throw new BusinessException("只有上传者可以删除资料");
        }
        
        try {
            Path filePath = Paths.get(material.getFilePath());
            if (Files.exists(filePath)) {
                Files.delete(filePath);
            }
        } catch (IOException e) {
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
            BeanUtils.copyProperties(material, dto);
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
        
        if (!"public".equals(material.getPermission()) && !userId.equals(material.getUploaderId())) {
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
}
