package com.petshop.service.impl;

import com.petshop.service.FileUploadService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileUploadServiceImpl implements FileUploadService {
    
    private static final String UPLOAD_DIR = "uploads";
    
    @Override
    public String uploadFile(MultipartFile file, String path) throws IOException {
        if (file.isEmpty()) {
            throw new IOException("文件不能为空");
        }
        
        String uploadPath = UPLOAD_DIR + "/" + path;
        Path uploadDir = Paths.get(uploadPath);
        
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }
        
        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = Paths.get(uploadPath, fileName);
        
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
        
        return "/" + uploadPath + "/" + fileName;
    }
    
    @Override
    public String uploadFile(MultipartFile file) throws IOException {
        return uploadFile(file, "");
    }
    
    @Override
    public void deleteFile(String filePath) throws IOException {
        Path path = Paths.get(UPLOAD_DIR + filePath);
        if (Files.exists(path)) {
            Files.delete(path);
        }
    }
}
