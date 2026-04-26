package com.petshop.service.platform.impl;

import com.petshop.dto.platform.DataExportRequest;
import com.petshop.dto.platform.DataExportResponse;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.platform.DataExportService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAutoSize;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.FileOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * 数据导出服务实现类
 */
@Slf4j
@Service
public class DataExportServiceImpl implements DataExportService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private ProductOrderMapper productOrderMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private ReviewMapper reviewMapper;

    @Autowired
    private ProductOrderItemMapper productOrderItemMapper;

    @Autowired
    private ServiceMapper serviceMapper;

    @Autowired
    private PlatformSatisfactionSurveyMapper platformSatisfactionSurveyMapper;

    @Autowired
    private PlatformSurveyResponseMapper platformSurveyResponseMapper;

    private static final String EXPORT_DIR = "exports";

    @Override
    public DataExportResponse exportData(DataExportRequest request) {
        log.info("导出数据：{}", request.getExportType());
        
        LocalDate startDate = LocalDate.parse(request.getStartDate());
        LocalDate endDate = LocalDate.parse(request.getEndDate());
        String format = request.getFormat() != null ? request.getFormat() : "excel";

        return switch (request.getExportType()) {
            case "overview" -> exportOverview(startDate, endDate, format);
            case "revenue" -> exportRevenue(startDate, endDate, format);
            case "orders" -> exportOrders(startDate, endDate, format);
            case "users" -> exportUsers(startDate, endDate, format);
            case "shops" -> exportShops(startDate, endDate, format);
            case "products" -> exportProducts(startDate, endDate, format);
            case "reviews" -> exportReviews(startDate, endDate, format);
            case "services" -> exportServices(startDate, endDate, format);
            case "surveys" -> exportSurveys(startDate, endDate, format);
            case "appointments" -> exportAppointments(startDate, endDate, format);
            case "merchantDetails" -> exportMerchantDetails(startDate, endDate, format);
            default -> createErrorResponse("不支持的导出类型：" + request.getExportType());
        };
    }

    @Override
    public DataExportResponse exportOverview(LocalDate startDate, LocalDate endDate, String format) {
        log.info("导出概览数据：{} 至 {}", startDate, endDate);
        
        try {
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("概览数据");

            Row headerRow = sheet.createRow(0);
            String[] headers = {"指标", "数值", "单位"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
            }

            int rowNum = 1;
            Row totalUsersRow = sheet.createRow(rowNum++);
            totalUsersRow.createCell(0).setCellValue("总用户数");
            totalUsersRow.createCell(1).setCellValue(userMapper.selectCount(null));
            totalUsersRow.createCell(2).setCellValue("人");

            Row totalMerchantsRow = sheet.createRow(rowNum++);
            totalMerchantsRow.createCell(0).setCellValue("总商家数");
            totalMerchantsRow.createCell(1).setCellValue(merchantMapper.selectCount(null));
            totalMerchantsRow.createCell(2).setCellValue("家");

            Row totalOrdersRow = sheet.createRow(rowNum++);
            totalOrdersRow.createCell(0).setCellValue("总订单数");
            Long totalOrders = appointmentMapper.selectCount(null) + productOrderMapper.selectCount(null);
            totalOrdersRow.createCell(1).setCellValue(totalOrders);
            totalOrdersRow.createCell(2).setCellValue("单");

            Row totalReviewsRow = sheet.createRow(rowNum++);
            totalReviewsRow.createCell(0).setCellValue("总评价数");
            totalReviewsRow.createCell(1).setCellValue(reviewMapper.selectCount(null));
            totalReviewsRow.createCell(2).setCellValue("条");

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            return saveWorkbook(workbook, "overview", format);
        } catch (Exception e) {
            log.error("导出概览数据失败", e);
            return createErrorResponse("导出失败：" + e.getMessage());
        }
    }

    @Override
    public DataExportResponse exportRevenue(LocalDate startDate, LocalDate endDate, String format) {
        log.info("导出营收数据：{} 至 {}", startDate, endDate);
        
        try {
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("营收数据");

            Row headerRow = sheet.createRow(0);
            String[] headers = {"日期", "服务收入", "商品收入", "总收入", "服务订单数", "商品订单数", "总订单数"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
            }

            LocalDateTime start = startDate.atStartOfDay();
            LocalDateTime end = endDate.atTime(LocalTime.MAX);

            int rowNum = 1;
            for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
                LocalDateTime dayStart = date.atStartOfDay();
                LocalDateTime dayEnd = date.atTime(LocalTime.MAX);

                BigDecimal serviceRevenue = calculateServiceRevenue(dayStart, dayEnd);
                BigDecimal productRevenue = calculateProductRevenue(dayStart, dayEnd);
                BigDecimal totalRevenue = serviceRevenue.add(productRevenue);

                Long serviceOrders = countServiceOrders(dayStart, dayEnd);
                Long productOrders = countProductOrders(dayStart, dayEnd);
                Long totalOrders = serviceOrders + productOrders;

                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(date.format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));
                row.createCell(1).setCellValue(serviceRevenue.doubleValue());
                row.createCell(2).setCellValue(productRevenue.doubleValue());
                row.createCell(3).setCellValue(totalRevenue.doubleValue());
                row.createCell(4).setCellValue(serviceOrders);
                row.createCell(5).setCellValue(productOrders);
                row.createCell(6).setCellValue(totalOrders);
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            return saveWorkbook(workbook, "revenue", format);
        } catch (Exception e) {
            log.error("导出营收数据失败", e);
            return createErrorResponse("导出失败：" + e.getMessage());
        }
    }

    @Override
    public DataExportResponse exportOrders(LocalDate startDate, LocalDate endDate, String format) {
        log.info("导出订单数据：{} 至 {}", startDate, endDate);
        
        try {
            Workbook workbook = new XSSFWorkbook();
            Sheet serviceSheet = workbook.createSheet("服务订单");
            Sheet productSheet = workbook.createSheet("商品订单");

            String[] serviceHeaders = {"订单 ID", "用户 ID", "商家 ID", "服务类型", "预约时间", "状态", "金额", "创建时间"};
            Row serviceHeaderRow = serviceSheet.createRow(0);
            for (int i = 0; i < serviceHeaders.length; i++) {
                Cell cell = serviceHeaderRow.createCell(i);
                cell.setCellValue(serviceHeaders[i]);
            }

            LocalDateTime start = startDate.atStartOfDay();
            LocalDateTime end = endDate.atTime(LocalTime.MAX);

            LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
            serviceWrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end);
            List<Appointment> serviceOrders = appointmentMapper.selectList(serviceWrapper);

            int rowNum = 1;
            for (Appointment order : serviceOrders) {
                Row row = serviceSheet.createRow(rowNum++);
                row.createCell(0).setCellValue(order.getId());
                row.createCell(1).setCellValue(order.getUserId());
                row.createCell(2).setCellValue(order.getMerchantId());
                row.createCell(3).setCellValue(order.getServiceType() != null ? order.getServiceType() : "");
                row.createCell(4).setCellValue(order.getAppointmentTime() != null ? 
                        order.getAppointmentTime().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "");
                row.createCell(5).setCellValue(order.getStatus());
                row.createCell(6).setCellValue(order.getTotalPrice() != null ? order.getTotalPrice().doubleValue() : 0);
                row.createCell(7).setCellValue(order.getCreatedAt() != null ? 
                        order.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "");
            }

            String[] productHeaders = {"订单 ID", "订单号", "用户 ID", "商家 ID", "状态", "金额", "收货地址", "创建时间"};
            Row productHeaderRow = productSheet.createRow(0);
            for (int i = 0; i < productHeaders.length; i++) {
                Cell cell = productHeaderRow.createCell(i);
                cell.setCellValue(productHeaders[i]);
            }

            LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
            productWrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end);
            List<ProductOrder> productOrders = productOrderMapper.selectList(productWrapper);

            rowNum = 1;
            for (ProductOrder order : productOrders) {
                Row row = productSheet.createRow(rowNum++);
                row.createCell(0).setCellValue(order.getId());
                row.createCell(1).setCellValue(order.getOrderNo() != null ? order.getOrderNo() : "");
                row.createCell(2).setCellValue(order.getUserId());
                row.createCell(3).setCellValue(order.getMerchantId());
                row.createCell(4).setCellValue(order.getStatus());
                row.createCell(5).setCellValue(order.getTotalPrice() != null ? order.getTotalPrice().doubleValue() : 0);
                row.createCell(6).setCellValue(order.getShippingAddress() != null ? order.getShippingAddress() : "");
                row.createCell(7).setCellValue(order.getCreatedAt() != null ? 
                        order.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "");
            }

            for (int i = 0; i < serviceHeaders.length; i++) {
                serviceSheet.autoSizeColumn(i);
            }
            for (int i = 0; i < productHeaders.length; i++) {
                productSheet.autoSizeColumn(i);
            }

            return saveWorkbook(workbook, "orders", format);
        } catch (Exception e) {
            log.error("导出订单数据失败", e);
            return createErrorResponse("导出失败：" + e.getMessage());
        }
    }

    @Override
    public DataExportResponse exportUsers(LocalDate startDate, LocalDate endDate, String format) {
        log.info("导出用户数据：{} 至 {}", startDate, endDate);
        
        try {
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("用户数据");

            Row headerRow = sheet.createRow(0);
            String[] headers = {"用户 ID", "用户名", "邮箱", "电话", "状态", "注册时间"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
            }

            LambdaQueryWrapper<User> userWrapper = new LambdaQueryWrapper<>();
            userWrapper.ge(User::getCreatedAt, startDate.atStartOfDay())
                      .le(User::getCreatedAt, endDate.atTime(LocalTime.MAX));
            List<User> users = userMapper.selectList(userWrapper);

            int rowNum = 1;
            for (User user : users) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(user.getId());
                row.createCell(1).setCellValue(user.getUsername() != null ? user.getUsername() : "");
                row.createCell(2).setCellValue(user.getEmail() != null ? user.getEmail() : "");
                row.createCell(3).setCellValue(user.getPhone() != null ? user.getPhone() : "");
                row.createCell(4).setCellValue(user.getStatus());
                row.createCell(5).setCellValue(user.getCreatedAt() != null ? 
                        user.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "");
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            return saveWorkbook(workbook, "users", format);
        } catch (Exception e) {
            log.error("导出用户数据失败", e);
            return createErrorResponse("导出失败：" + e.getMessage());
        }
    }

    @Override
    public DataExportResponse exportShops(LocalDate startDate, LocalDate endDate, String format) {
        log.info("导出店铺数据：{} 至 {}", startDate, endDate);
        
        try {
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("店铺数据");

            Row headerRow = sheet.createRow(0);
            String[] headers = {"商家 ID", "商家名称", "联系人", "电话", "邮箱", "地址", "状态", "注册时间"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
            }

            LambdaQueryWrapper<Merchant> merchantWrapper = new LambdaQueryWrapper<>();
            merchantWrapper.ge(Merchant::getCreatedAt, startDate.atStartOfDay())
                          .le(Merchant::getCreatedAt, endDate.atTime(LocalTime.MAX));
            List<Merchant> merchants = merchantMapper.selectList(merchantWrapper);

            int rowNum = 1;
            for (Merchant merchant : merchants) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(merchant.getId());
                row.createCell(1).setCellValue(merchant.getName() != null ? merchant.getName() : "");
                row.createCell(2).setCellValue(merchant.getContactPerson() != null ? merchant.getContactPerson() : "");
                row.createCell(3).setCellValue(merchant.getPhone() != null ? merchant.getPhone() : "");
                row.createCell(4).setCellValue(merchant.getEmail() != null ? merchant.getEmail() : "");
                row.createCell(5).setCellValue(merchant.getAddress() != null ? merchant.getAddress() : "");
                row.createCell(6).setCellValue(merchant.getStatus());
                row.createCell(7).setCellValue(merchant.getCreatedAt() != null ? 
                        merchant.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "");
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            return saveWorkbook(workbook, "shops", format);
        } catch (Exception e) {
            log.error("导出店铺数据失败", e);
            return createErrorResponse("导出失败：" + e.getMessage());
        }
    }

    @Override
    public DataExportResponse exportProducts(LocalDate startDate, LocalDate endDate, String format) {
        log.info("导出商品数据：{} 至 {}", startDate, endDate);
        
        try {
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("商品数据");

            Row headerRow = sheet.createRow(0);
            String[] headers = {"商品 ID", "商品名称", "商家 ID", "价格", "库存", "状态", "创建时间"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
            }

            LambdaQueryWrapper<Product> productWrapper = new LambdaQueryWrapper<>();
            productWrapper.ge(Product::getCreatedAt, startDate.atStartOfDay())
                         .le(Product::getCreatedAt, endDate.atTime(LocalTime.MAX));
            List<Product> products = productMapper.selectList(productWrapper);

            int rowNum = 1;
            for (Product product : products) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(product.getId());
                row.createCell(1).setCellValue(product.getName() != null ? product.getName() : "");
                row.createCell(2).setCellValue(product.getMerchantId());
                row.createCell(3).setCellValue(product.getPrice() != null ? product.getPrice().doubleValue() : 0);
                row.createCell(4).setCellValue(product.getStock() != null ? product.getStock() : 0);
                row.createCell(5).setCellValue(product.getStatus() != null ? product.getStatus() : "");
                row.createCell(6).setCellValue(product.getCreatedAt() != null ? 
                        product.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "");
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            return saveWorkbook(workbook, "products", format);
        } catch (Exception e) {
            log.error("导出商品数据失败", e);
            return createErrorResponse("导出失败：" + e.getMessage());
        }
    }

    private DataExportResponse saveWorkbook(Workbook workbook, String prefix, String format) {
        try {
            Path exportDir = Paths.get(EXPORT_DIR);
            if (!Files.exists(exportDir)) {
                Files.createDirectories(exportDir);
            }

            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
            String fileName = prefix + "_" + timestamp + "." + format;
            Path filePath = exportDir.resolve(fileName);

            try (FileOutputStream fos = new FileOutputStream(filePath.toFile())) {
                workbook.write(fos);
            }

            DataExportResponse response = new DataExportResponse();
            response.setFileUrl("/" + filePath.toString().replace("\\", "/"));
            response.setFileName(fileName);
            response.setFileSize(Files.size(filePath));
            response.setStatus("success");
            response.setExportTime(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));

            return response;
        } catch (IOException e) {
            log.error("保存工作簿失败", e);
            return createErrorResponse("保存文件失败：" + e.getMessage());
        }
    }

    private DataExportResponse createErrorResponse(String errorMessage) {
        DataExportResponse response = new DataExportResponse();
        response.setStatus("failed");
        response.setErrorMessage(errorMessage);
        return response;
    }

    private BigDecimal calculateServiceRevenue(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end)
               .in(Appointment::getStatus, Arrays.asList("completed", "paid"));
        List<Appointment> orders = appointmentMapper.selectList(wrapper);
        return orders.stream()
                .map(Appointment::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateProductRevenue(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end)
               .in(ProductOrder::getStatus, Arrays.asList("completed", "paid", "shipped"));
        List<ProductOrder> orders = productOrderMapper.selectList(wrapper);
        return orders.stream()
                .map(ProductOrder::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private Long countServiceOrders(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end);
        return appointmentMapper.selectCount(wrapper);
    }

    private Long countProductOrders(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end);
        return productOrderMapper.selectCount(wrapper);
    }
}
