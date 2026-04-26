package com.petshop.service;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

public interface FileUploadService {
    
    String uploadFile(MultipartFile file, String path) throws IOException;
    
    String uploadFile(MultipartFile file) throws IOException;
    
    void deleteFile(String filePath) throws IOException;
}
