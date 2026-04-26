package com.petshop.util.excel;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Map;

public class ExcelExportUtil {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    public static byte[] exportToExcel(List<?> dataList, Class<?> clazz, String sheetName) throws IOException {
        try (Workbook workbook = new SXSSFWorkbook(1000);
             ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet(sheetName);

            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle dataStyle = createDataStyle(workbook);
            CellStyle dateStyle = createDateStyle(workbook);
            CellStyle numberStyle = createNumberStyle(workbook);

            createHeaderRow(sheet, clazz, headerStyle);
            fillDataRows(sheet, dataList, clazz, dataStyle, dateStyle, numberStyle);

            autoSizeColumns(sheet);

            workbook.write(outputStream);
            return outputStream.toByteArray();
        }
    }

    public static byte[] exportMultiSheet(Map<String, List<?>> sheetDataMap) throws IOException {
        try (Workbook workbook = new SXSSFWorkbook(1000);
             ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {

            for (Map.Entry<String, List<?>> entry : sheetDataMap.entrySet()) {
                String sheetName = entry.getKey();
                List<?> dataList = entry.getValue();

                if (dataList != null && !dataList.isEmpty()) {
                    Class<?> clazz = dataList.get(0).getClass();
                    Sheet sheet = workbook.createSheet(sheetName);

                    CellStyle headerStyle = createHeaderStyle(workbook);
                    CellStyle dataStyle = createDataStyle(workbook);
                    CellStyle dateStyle = createDateStyle(workbook);
                    CellStyle numberStyle = createNumberStyle(workbook);

                    createHeaderRow(sheet, clazz, headerStyle);
                    fillDataRows(sheet, dataList, clazz, dataStyle, dateStyle, numberStyle);
                    autoSizeColumns(sheet);
                }
            }

            workbook.write(outputStream);
            return outputStream.toByteArray();
        }
    }

    public static void setCellStyle(Workbook workbook, Cell cell, CellStyle style) {
        if (cell != null && style != null) {
            cell.setCellStyle(style);
        }
    }

    private static void createHeaderRow(Sheet sheet, Class<?> clazz, CellStyle headerStyle) {
        Row headerRow = sheet.createRow(0);
        Field[] fields = clazz.getDeclaredFields();

        int columnIndex = 0;
        for (Field field : fields) {
            if (shouldExportField(field)) {
                Cell cell = headerRow.createCell(columnIndex++);
                cell.setCellValue(getColumnName(field));
                cell.setCellStyle(headerStyle);
            }
        }
    }

    private static void fillDataRows(Sheet sheet, List<?> dataList, Class<?> clazz,
                                     CellStyle dataStyle, CellStyle dateStyle, CellStyle numberStyle) {
        int rowIndex = 1;

        for (Object data : dataList) {
            Row row = sheet.createRow(rowIndex++);
            Field[] fields = clazz.getDeclaredFields();

            int columnIndex = 0;
            for (Field field : fields) {
                if (shouldExportField(field)) {
                    Cell cell = row.createCell(columnIndex++);
                    Object value = getFieldValue(data, field);
                    setCellValue(cell, value, dataStyle, dateStyle, numberStyle);
                }
            }
        }
    }

    private static boolean shouldExportField(Field field) {
        String fieldName = field.getName();
        return !fieldName.equals("serialVersionUID") &&
               !fieldName.startsWith("$") &&
               !field.isSynthetic();
    }

    private static String getColumnName(Field field) {
        String fieldName = field.getName();
        return camelToUnderline(fieldName);
    }

    private static String camelToUnderline(String str) {
        StringBuilder sb = new StringBuilder();
        for (char c : str.toCharArray()) {
            if (Character.isUpperCase(c)) {
                sb.append('_').append(Character.toLowerCase(c));
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    private static Object getFieldValue(Object obj, Field field) {
        try {
            field.setAccessible(true);
            return field.get(obj);
        } catch (IllegalAccessException e) {
            return null;
        }
    }

    private static void setCellValue(Cell cell, Object value, CellStyle dataStyle,
                                     CellStyle dateStyle, CellStyle numberStyle) {
        if (value == null) {
            cell.setCellValue("");
            cell.setCellStyle(dataStyle);
            return;
        }

        if (value instanceof String) {
            cell.setCellValue((String) value);
            cell.setCellStyle(dataStyle);
        } else if (value instanceof Integer || value instanceof Long) {
            cell.setCellValue(((Number) value).doubleValue());
            cell.setCellStyle(numberStyle);
        } else if (value instanceof Double || value instanceof Float || value instanceof BigDecimal) {
            cell.setCellValue(((Number) value).doubleValue());
            cell.setCellStyle(numberStyle);
        } else if (value instanceof Date) {
            cell.setCellValue(DATE_TIME_FORMATTER.format(((Date) value).toInstant()
                .atZone(java.time.ZoneId.systemDefault()).toLocalDateTime()));
            cell.setCellStyle(dateStyle);
        } else if (value instanceof LocalDateTime) {
            cell.setCellValue(DATE_TIME_FORMATTER.format((LocalDateTime) value));
            cell.setCellStyle(dateStyle);
        } else if (value instanceof Boolean) {
            cell.setCellValue((Boolean) value ? "是" : "否");
            cell.setCellStyle(dataStyle);
        } else {
            cell.setCellValue(value.toString());
            cell.setCellStyle(dataStyle);
        }
    }

    private static CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 11);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setWrapText(true);
        return style;
    }

    private static CellStyle createDataStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setFontHeightInPoints((short) 10);
        style.setFont(font);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setWrapText(true);
        return style;
    }

    private static CellStyle createDateStyle(Workbook workbook) {
        CellStyle style = createDataStyle(workbook);
        DataFormat format = workbook.createDataFormat();
        style.setDataFormat(format.getFormat("yyyy-mm-dd hh:mm:ss"));
        return style;
    }

    private static CellStyle createNumberStyle(Workbook workbook) {
        CellStyle style = createDataStyle(workbook);
        style.setAlignment(HorizontalAlignment.RIGHT);
        DataFormat format = workbook.createDataFormat();
        style.setDataFormat(format.getFormat("#,##0.00"));
        return style;
    }

    private static void autoSizeColumns(Sheet sheet) {
        if (sheet.getRow(0) != null) {
            int columnCount = sheet.getRow(0).getLastCellNum();
            for (int i = 0; i < columnCount; i++) {
                sheet.autoSizeColumn(i);
                int columnWidth = sheet.getColumnWidth(i) / 256;
                if (columnWidth > 50) {
                    sheet.setColumnWidth(i, 50 * 256);
                } else if (columnWidth < 10) {
                    sheet.setColumnWidth(i, 10 * 256);
                }
            }
        }
    }
}
