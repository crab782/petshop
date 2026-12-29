package com.petshop.service.platform.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.platform.DataExportRequest;
import com.petshop.dto.platform.DataExportResponse;
import com.petshop.service.platform.DataExportService;
import com.petshop.service.platform.DataStatisticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@Service
public class DataExportServiceImpl implements DataExportService {

    private static final DateTimeFormatter FILE_TS = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    @Autowired
    private DataStatisticsService dataStatisticsService;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public DataExportResponse exportData(DataExportRequest request) {
        String type = request == null || request.getExportType() == null || request.getExportType().isBlank()
                ? "overview" : request.getExportType().trim().toLowerCase();
        LocalDate start = parseDate(request == null ? null : request.getStartDate(), LocalDate.now().minusDays(29));
        LocalDate end = parseDate(request == null ? null : request.getEndDate(), LocalDate.now());
        String format = request == null || request.getFormat() == null || request.getFormat().isBlank()
                ? "excel" : request.getFormat();
        return switch (type) {
            case "revenue" -> exportRevenue(start, end, format);
            case "orders" -> exportOrders(start, end, format);
            case "users" -> exportUsers(start, end, format);
            case "shops" -> exportShops(start, end, format);
            case "products" -> exportProducts(start, end, format);
            case "reviews" -> exportReviews(start, end, format);
            case "services" -> exportServices(start, end, format);
            case "surveys" -> exportSurveys(start, end, format);
            case "appointments" -> exportAppointments(start, end, format);
            case "merchant-details" -> exportMerchantDetails(start, end, format);
            default -> exportOverview(start, end, format);
        };
    }

    @Override
    public DataExportResponse exportOverview(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("overview", startDate, endDate, format, dataStatisticsService.getOverview());
    }

    @Override
    public DataExportResponse exportRevenue(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("revenue", startDate, endDate, format,
                dataStatisticsService.getRevenueStats(startDate, endDate));
    }

    @Override
    public DataExportResponse exportOrders(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("orders", startDate, endDate, format,
                dataStatisticsService.getOrderStats(startDate, endDate));
    }

    @Override
    public DataExportResponse exportUsers(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("users", startDate, endDate, format,
                dataStatisticsService.getUserStats(startDate, endDate));
    }

    @Override
    public DataExportResponse exportShops(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("shops", startDate, endDate, format,
                dataStatisticsService.getShopStats(startDate, endDate));
    }

    @Override
    public DataExportResponse exportProducts(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("products", startDate, endDate, format,
                dataStatisticsService.getProductStats(startDate, endDate));
    }

    @Override
    public DataExportResponse exportReviews(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("reviews", startDate, endDate, format, new Object());
    }

    @Override
    public DataExportResponse exportServices(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("services", startDate, endDate, format, new Object());
    }

    @Override
    public DataExportResponse exportSurveys(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("surveys", startDate, endDate, format, new Object());
    }

    @Override
    public DataExportResponse exportAppointments(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("appointments", startDate, endDate, format,
                dataStatisticsService.getOrderStats(startDate, endDate));
    }

    @Override
    public DataExportResponse exportMerchantDetails(LocalDate startDate, LocalDate endDate, String format) {
        return buildResponse("merchant-details", startDate, endDate, format,
                dataStatisticsService.getShopStats(startDate, endDate));
    }

    private DataExportResponse buildResponse(String type, LocalDate startDate, LocalDate endDate,
                                             String format, Object payload) {
        DataExportResponse response = new DataExportResponse();
        try {
            byte[] bytes = objectMapper.writeValueAsBytes(payload);
            String ext = "excel".equalsIgnoreCase(format) || "xlsx".equalsIgnoreCase(format) ? "xlsx"
                    : ("pdf".equalsIgnoreCase(format) ? "pdf" : "csv");
            String fileName = "platform_" + type + "_" + LocalDateTime.now().format(FILE_TS) + "." + ext;
            Path dir = Path.of(System.getProperty("java.io.tmpdir"), "petshop-exports");
            Files.createDirectories(dir);
            Path file = dir.resolve(fileName);
            Files.write(file, bytes);
            response.setFileName(fileName);
            response.setFileUrl("/api/admin/data/export/download/" + fileName);
            response.setFileSize((long) bytes.length);
            response.setStatus("SUCCESS");
            response.setExportTime(LocalDateTime.now().toString());
        } catch (IOException e) {
            response.setStatus("FAILED");
            response.setErrorMessage(e.getMessage());
            response.setFileName(null);
            response.setFileSize(0L);
            response.setExportTime(LocalDateTime.now().toString());
        }
        return response;
    }

    private LocalDate parseDate(String value, LocalDate fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        try {
            return LocalDate.parse(value.trim());
        } catch (DateTimeParseException e) {
            return fallback;
        }
    }
}
