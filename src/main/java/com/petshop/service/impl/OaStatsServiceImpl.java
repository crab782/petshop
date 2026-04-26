package com.petshop.service.impl;

import com.petshop.service.OaStatsService;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

/**
 * OA 统计服务实现类
 */
@Service
public class OaStatsServiceImpl implements OaStatsService {

    @Override
    public Map<String, Object> getDashboardOverview(Integer merchantId, Integer userId) {
        Map<String, Object> result = new HashMap<>();
        
        // 模拟数据
        result.put("pendingApprovals", getRandomNumber(5, 30));
        result.put("pendingTasks", getRandomNumber(10, 50));
        result.put("expiringTasks", getRandomNumber(2, 15));
        result.put("totalDocuments", getRandomNumber(100, 500));
        
        // 审批统计
        Map<String, Object> approvalStats = new HashMap<>();
        approvalStats.put("total", getRandomNumber(100, 300));
        approvalStats.put("approved", getRandomNumber(80, 250));
        approvalStats.put("rejected", getRandomNumber(5, 30));
        approvalStats.put("avgDuration", getRandomDouble(2.0, 24.0));
        result.put("approvalStats", approvalStats);
        
        // 任务统计
        Map<String, Object> taskStats = new HashMap<>();
        taskStats.put("total", getRandomNumber(200, 500));
        taskStats.put("completed", getRandomNumber(150, 400));
        taskStats.put("overdue", getRandomNumber(5, 50));
        taskStats.put("completionRate", getRandomDouble(60.0, 95.0));
        result.put("taskStats", taskStats);
        
        // 会议统计
        Map<String, Object> meetingStats = new HashMap<>();
        meetingStats.put("total", getRandomNumber(20, 100));
        meetingStats.put("attended", getRandomNumber(18, 95));
        meetingStats.put("attendanceRate", getRandomDouble(80.0, 98.0));
        result.put("meetingStats", meetingStats);
        
        return result;
    }

    @Override
    public Map<String, Object> getApprovalStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        
        result.put("total", getRandomNumber(100, 300));
        result.put("pending", getRandomNumber(10, 50));
        result.put("approved", getRandomNumber(80, 250));
        result.put("rejected", getRandomNumber(5, 30));
        result.put("withdrawn", getRandomNumber(2, 20));
        result.put("avgDuration", getRandomDouble(2.0, 24.0));
        result.put("passRate", getRandomDouble(75.0, 95.0));
        
        // 生成每日统计数据
        List<Map<String, Object>> dailyStats = generateDailyStats(startDate, endDate, "approval");
        result.put("dailyStats", dailyStats);
        
        return result;
    }

    @Override
    public Map<String, Object> getTaskStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        
        result.put("total", getRandomNumber(200, 500));
        result.put("todo", getRandomNumber(20, 80));
        result.put("inProgress", getRandomNumber(30, 100));
        result.put("completed", getRandomNumber(150, 400));
        result.put("overdue", getRandomNumber(5, 50));
        result.put("completionRate", getRandomDouble(60.0, 95.0));
        result.put("overdueRate", getRandomDouble(2.0, 15.0));
        
        // 生成每日统计数据
        List<Map<String, Object>> dailyStats = generateDailyStats(startDate, endDate, "task");
        result.put("dailyStats", dailyStats);
        
        return result;
    }

    @Override
    public Map<String, Object> getMeetingStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        
        result.put("total", getRandomNumber(20, 100));
        result.put("scheduled", getRandomNumber(5, 30));
        result.put("inProgress", getRandomNumber(1, 10));
        result.put("completed", getRandomNumber(15, 80));
        result.put("cancelled", getRandomNumber(1, 10));
        result.put("totalAttendees", getRandomNumber(100, 500));
        result.put("avgAttendees", getRandomDouble(5.0, 20.0));
        result.put("checkInRate", getRandomDouble(85.0, 98.0));
        
        // 生成每日统计数据
        List<Map<String, Object>> dailyStats = generateDailyStats(startDate, endDate, "meeting");
        result.put("dailyStats", dailyStats);
        
        return result;
    }

    @Override
    public byte[] exportApprovalReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type) {
        return generateReport("审批", startDate, endDate, type);
    }

    @Override
    public byte[] exportTaskReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type) {
        return generateReport("任务", startDate, endDate, type);
    }

    @Override
    public byte[] exportMeetingReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type) {
        return generateReport("会议", startDate, endDate, type);
    }

    @Override
    public byte[] exportComprehensiveReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type) {
        // 综合报表包含所有统计数据
        try (Workbook workbook = new XSSFWorkbook()) {
            // 创建多个 sheet
            Sheet approvalSheet = workbook.createSheet("审批统计");
            Sheet taskSheet = workbook.createSheet("任务统计");
            Sheet meetingSheet = workbook.createSheet("会议统计");
            
            // 填充数据
            fillApprovalSheet(approvalSheet, startDate, endDate);
            fillTaskSheet(taskSheet, startDate, endDate);
            fillMeetingSheet(meetingSheet, startDate, endDate);
            
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            workbook.write(baos);
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("导出综合报表失败", e);
        }
    }

    /**
     * 生成报表
     */
    private byte[] generateReport(String type, LocalDate startDate, LocalDate endDate, String exportType) {
        if ("csv".equals(exportType)) {
            return generateCSV(type, startDate, endDate);
        } else {
            return generateExcel(type, startDate, endDate);
        }
    }

    /**
     * 生成 Excel 报表
     */
    private byte[] generateExcel(String type, LocalDate startDate, LocalDate endDate) {
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet(type + "统计");
            
            // 创建标题行
            Row headerRow = sheet.createRow(0);
            String[] headers = {"日期", "总数", "已完成", "待处理", "备注"};
            
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                CellStyle style = workbook.createCellStyle();
                Font font = workbook.createFont();
                font.setBold(true);
                style.setFont(font);
                cell.setCellStyle(style);
            }
            
            // 填充数据
            List<LocalDate> dates = getDatesBetween(startDate, endDate);
            int rowNum = 1;
            
            for (LocalDate date : dates) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(date.toString());
                row.createCell(1).setCellValue(getRandomNumber(10, 100));
                row.createCell(2).setCellValue(getRandomNumber(8, 90));
                row.createCell(3).setCellValue(getRandomNumber(1, 10));
                row.createCell(4).setCellValue("正常");
            }
            
            // 自动调整列宽
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }
            
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            workbook.write(baos);
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("生成 Excel 报表失败", e);
        }
    }

    /**
     * 生成 CSV 报表
     */
    private byte[] generateCSV(String type, LocalDate startDate, LocalDate endDate) {
        StringBuilder csv = new StringBuilder();
        csv.append("日期，总数，已完成，待处理，备注\n");
        
        List<LocalDate> dates = getDatesBetween(startDate, endDate);
        for (LocalDate date : dates) {
            csv.append(date.toString())
               .append(",").append(getRandomNumber(10, 100))
               .append(",").append(getRandomNumber(8, 90))
               .append(",").append(getRandomNumber(1, 10))
               .append(",正常\n");
        }
        
        return csv.toString().getBytes();
    }

    /**
     * 填充审批 sheet
     */
    private void fillApprovalSheet(Sheet sheet, LocalDate startDate, LocalDate endDate) {
        Row headerRow = sheet.createRow(0);
        String[] headers = {"指标", "数值"};
        for (int i = 0; i < headers.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(headers[i]);
        }
        
        int rowNum = 1;
        sheet.createRow(rowNum++).createCell(0).setCellValue("审批总数");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(100, 300));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("已通过");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(80, 250));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("已拒绝");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(5, 30));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("待审批");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(10, 50));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("平均时长 (小时)");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomDouble(2.0, 24.0));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("通过率 (%)");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomDouble(75.0, 95.0));
    }

    /**
     * 填充任务 sheet
     */
    private void fillTaskSheet(Sheet sheet, LocalDate startDate, LocalDate endDate) {
        Row headerRow = sheet.createRow(0);
        String[] headers = {"指标", "数值"};
        for (int i = 0; i < headers.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(headers[i]);
        }
        
        int rowNum = 1;
        sheet.createRow(rowNum++).createCell(0).setCellValue("任务总数");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(200, 500));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("已完成");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(150, 400));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("待办");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(20, 80));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("进行中");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(30, 100));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("已延期");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(5, 50));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("完成率 (%)");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomDouble(60.0, 95.0));
    }

    /**
     * 填充会议 sheet
     */
    private void fillMeetingSheet(Sheet sheet, LocalDate startDate, LocalDate endDate) {
        Row headerRow = sheet.createRow(0);
        String[] headers = {"指标", "数值"};
        for (int i = 0; i < headers.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(headers[i]);
        }
        
        int rowNum = 1;
        sheet.createRow(rowNum++).createCell(0).setCellValue("会议总数");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(20, 100));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("已完成");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(15, 80));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("待进行");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(5, 30));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("已取消");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomNumber(1, 10));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("场均人数");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomDouble(5.0, 20.0));
        
        sheet.createRow(rowNum++).createCell(0).setCellValue("签到率 (%)");
        sheet.getRow(rowNum - 1).createCell(1).setCellValue(getRandomDouble(85.0, 98.0));
    }

    /**
     * 生成每日统计数据
     */
    private List<Map<String, Object>> generateDailyStats(LocalDate startDate, LocalDate endDate, String type) {
        List<Map<String, Object>> stats = new ArrayList<>();
        List<LocalDate> dates = getDatesBetween(startDate, endDate);
        
        // 只返回最近 7 天的数据
        int size = Math.min(dates.size(), 7);
        for (int i = dates.size() - size; i < dates.size(); i++) {
            LocalDate date = dates.get(i);
            Map<String, Object> dailyStat = new HashMap<>();
            dailyStat.put("date", date.toString());
            
            if ("approval".equals(type)) {
                dailyStat.put("total", getRandomNumber(5, 30));
                dailyStat.put("approved", getRandomNumber(4, 25));
                dailyStat.put("rejected", getRandomNumber(0, 5));
            } else if ("task".equals(type)) {
                dailyStat.put("total", getRandomNumber(10, 50));
                dailyStat.put("completed", getRandomNumber(8, 45));
                dailyStat.put("overdue", getRandomNumber(0, 5));
            } else if ("meeting".equals(type)) {
                dailyStat.put("total", getRandomNumber(1, 10));
                dailyStat.put("completed", getRandomNumber(1, 9));
                dailyStat.put("checkInRate", getRandomDouble(85.0, 98.0));
            }
            
            stats.add(dailyStat);
        }
        
        return stats;
    }

    /**
     * 获取日期范围内的所有日期
     */
    private List<LocalDate> getDatesBetween(LocalDate startDate, LocalDate endDate) {
        List<LocalDate> dates = new ArrayList<>();
        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            dates.add(current);
            current = current.plusDays(1);
        }
        return dates;
    }

    /**
     * 生成随机整数
     */
    private int getRandomNumber(int min, int max) {
        Random random = new Random();
        return random.nextInt(max - min + 1) + min;
    }

    /**
     * 生成随机小数
     */
    private double getRandomDouble(double min, double max) {
        Random random = new Random();
        return min + (max - min) * random.nextDouble();
    }
}
