package com.petshop.service.impl;

import com.petshop.service.DocumentPreviewService;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class DocumentPreviewServiceImpl implements DocumentPreviewService {

    private final Map<String, byte[]> previewCache = new ConcurrentHashMap<>();
    private final Map<String, Long> cacheTimestamp = new ConcurrentHashMap<>();
    private static final long CACHE_TTL = 30 * 60 * 1000;

    private final String uploadPath = System.getProperty("java.io.tmpdir") + File.separator + "petshop-uploads";

    public DocumentPreviewServiceImpl() {
        try {
            Files.createDirectories(Paths.get(uploadPath));
        } catch (IOException e) {
            log.warn("Failed to create upload directory", e);
        }
    }

    @Override
    public Map<String, Object> previewPdf(String filePath, int page) throws IOException {
        Map<String, Object> result = new HashMap<>();
        result.put("message", "PDF preview requires pdfbox library");
        result.put("filePath", filePath);
        result.put("page", page);
        return result;
    }

    @Override
    public Map<String, Object> previewExcel(String filePath) throws IOException {
        Map<String, Object> result = new HashMap<>();
        String cacheKey = "excel:" + filePath;

        byte[] cachedData = previewCache.get(cacheKey);
        if (cachedData != null && isCacheValid(cacheKey)) {
            return parseExcelData(cachedData);
        }

        try (InputStream is = new FileInputStream(filePath);
             Workbook workbook = new XSSFWorkbook(is)) {

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            workbook.write(baos);
            byte[] data = baos.toByteArray();

            previewCache.put(cacheKey, data);
            cacheTimestamp.put(cacheKey, System.currentTimeMillis());

            result = parseExcelData(data);
        }

        return result;
    }

    private Map<String, Object> parseExcelData(byte[] data) throws IOException {
        Map<String, Object> result = new HashMap<>();
        try (InputStream is = new ByteArrayInputStream(data);
             Workbook workbook = new XSSFWorkbook(is)) {

            List<String> sheetNames = new ArrayList<>();
            for (int i = 0; i < workbook.getNumberOfSheets(); i++) {
                sheetNames.add(workbook.getSheetName(i));
            }
            result.put("sheets", sheetNames);
            result.put("sheetCount", workbook.getNumberOfSheets());
        }
        return result;
    }

    @Override
    public Map<String, Object> previewWord(String filePath) throws IOException {
        Map<String, Object> result = new HashMap<>();
        String cacheKey = "word:" + filePath;

        byte[] cachedData = previewCache.get(cacheKey);
        if (cachedData != null && isCacheValid(cacheKey)) {
            return parseWordData(cachedData);
        }

        try (InputStream is = new FileInputStream(filePath);
             XWPFDocument document = new XWPFDocument(is)) {

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.write(baos);
            byte[] data = baos.toByteArray();

            previewCache.put(cacheKey, data);
            cacheTimestamp.put(cacheKey, System.currentTimeMillis());

            result = parseWordData(data);
        }

        return result;
    }

    private Map<String, Object> parseWordData(byte[] data) throws IOException {
        Map<String, Object> result = new HashMap<>();
        try (InputStream is = new ByteArrayInputStream(data);
             XWPFDocument document = new XWPFDocument(is)) {

            result.put("paragraphCount", document.getParagraphs().size());
            result.put("tableCount", document.getTables().size());
        }
        return result;
    }

    @Override
    public Map<String, Object> previewImage(String filePath) throws IOException {
        Map<String, Object> result = new HashMap<>();
        String cacheKey = "image:" + filePath;

        byte[] cachedImage = previewCache.get(cacheKey);
        if (cachedImage != null && isCacheValid(cacheKey)) {
            result.put("image", Base64.getEncoder().encodeToString(cachedImage));
            return result;
        }

        Path path = Paths.get(filePath);
        String contentType = Files.probeContentType(path);
        byte[] imageBytes = Files.readAllBytes(path);

        previewCache.put(cacheKey, imageBytes);
        cacheTimestamp.put(cacheKey, System.currentTimeMillis());

        result.put("image", Base64.getEncoder().encodeToString(imageBytes));
        result.put("contentType", contentType);
        result.put("size", imageBytes.length);

        return result;
    }

    @Override
    public Map<String, Object> previewText(String filePath) throws IOException {
        Map<String, Object> result = new HashMap<>();
        String cacheKey = "text:" + filePath;

        byte[] cachedData = previewCache.get(cacheKey);
        if (cachedData != null && isCacheValid(cacheKey)) {
            result.put("content", new String(cachedData));
            return result;
        }

        String content = Files.readString(Paths.get(filePath));
        byte[] data = content.getBytes();

        previewCache.put(cacheKey, data);
        cacheTimestamp.put(cacheKey, System.currentTimeMillis());

        result.put("content", content);
        result.put("size", data.length);

        return result;
    }

    @Override
    public String saveFile(MultipartFile file, String category) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }

        String fileName = UUID.randomUUID().toString() + extension;
        String categoryPath = uploadPath + File.separator + category;
        Files.createDirectories(Paths.get(categoryPath));

        Path filePath = Paths.get(categoryPath, fileName);
        file.transferTo(filePath.toFile());

        log.info("File saved: {}", filePath.toString());
        return filePath.toString();
    }

    @Override
    public void deleteFile(String filePath) throws IOException {
        Files.deleteIfExists(Paths.get(filePath));
        clearFileCache(filePath);
        log.info("File deleted: {}", filePath);
    }

    @Override
    public void clearFileCache(String filePath) {
        previewCache.keySet().removeIf(key -> key.contains(filePath));
        cacheTimestamp.keySet().removeIf(key -> key.contains(filePath));
        log.info("Cache cleared for file: {}", filePath);
    }

    @Override
    public void clearAllCache() {
        previewCache.clear();
        cacheTimestamp.clear();
        log.info("All preview cache cleared");
    }

    @Override
    public Map<String, Object> getFileInfo(String filePath) throws IOException {
        Map<String, Object> info = new HashMap<>();
        Path path = Paths.get(filePath);

        if (!Files.exists(path)) {
            throw new FileNotFoundException("File not found: " + filePath);
        }

        info.put("name", path.getFileName().toString());
        info.put("size", Files.size(path));
        info.put("contentType", Files.probeContentType(path));
        info.put("lastModified", Files.getLastModifiedTime(path).toString());

        return info;
    }

    private boolean isCacheValid(String cacheKey) {
        Long timestamp = cacheTimestamp.get(cacheKey);
        if (timestamp == null) {
            return false;
        }
        return System.currentTimeMillis() - timestamp < CACHE_TTL;
    }
}
