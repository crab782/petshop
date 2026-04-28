package com.petshop.util.csv;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.Writer;
import java.lang.reflect.Field;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Date;
import java.util.List;

public class CsvExportUtil {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final String COMMA = ",";
    private static final String QUOTE = "\"";
    private static final String LINE_BREAK = "\r\n";

    public static byte[] exportToCsv(List<?> dataList, Class<?> clazz) throws IOException {
        try (ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
             Writer writer = handleEncoding(outputStream)) {

            Field[] fields = getExportFields(clazz);

            writeHeader(writer, fields);
            writeData(writer, dataList, fields);

            writer.flush();

            return outputStream.toByteArray();
        }
    }

    public static Writer handleEncoding(ByteArrayOutputStream outputStream) {
        return new OutputStreamWriter(outputStream, StandardCharsets.UTF_8);
    }

    private static void writeHeader(Writer writer, Field[] fields) throws IOException {
        StringBuilder headerLine = new StringBuilder();

        for (int i = 0; i < fields.length; i++) {
            Field field = fields[i];
            String columnName = getColumnName(field);

            if (i > 0) {
                headerLine.append(COMMA);
            }

            headerLine.append(QUOTE);
            headerLine.append(escapeCsvValue(columnName));
            headerLine.append(QUOTE);
        }

        headerLine.append(LINE_BREAK);
        writer.write(headerLine.toString());
    }

    private static void writeData(Writer writer, List<?> dataList, Field[] fields) throws IOException {
        for (Object data : dataList) {
            StringBuilder dataLine = new StringBuilder();

            for (int i = 0; i < fields.length; i++) {
                Field field = fields[i];
                Object value = getFieldValue(data, field);

                if (i > 0) {
                    dataLine.append(COMMA);
                }

                dataLine.append(QUOTE);
                dataLine.append(escapeCsvValue(formatValue(value)));
                dataLine.append(QUOTE);
            }

            dataLine.append(LINE_BREAK);
            writer.write(dataLine.toString());
        }
    }

    private static Field[] getExportFields(Class<?> clazz) {
        Field[] fields = clazz.getDeclaredFields();
        java.util.List<Field> exportFields = new java.util.ArrayList<>();

        for (Field field : fields) {
            String fieldName = field.getName();
            if (!fieldName.equals("serialVersionUID") &&
                !fieldName.startsWith("$") &&
                !field.isSynthetic()) {
                exportFields.add(field);
            }
        }

        return exportFields.toArray(new Field[0]);
    }

    private static String getColumnName(Field field) {
        if (field.isAnnotationPresent(org.apache.poi.ss.usermodel.ExcelColumn.class)) {
            org.apache.poi.ss.usermodel.ExcelColumn annotation =
                field.getAnnotation(org.apache.poi.ss.usermodel.ExcelColumn.class);
            return annotation.value();
        }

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

    private static String formatValue(Object value) {
        if (value == null) {
            return "";
        }

        if (value instanceof Date) {
            return DATE_TIME_FORMATTER.format(((Date) value).toInstant()
                .atZone(java.time.ZoneId.systemDefault()).toLocalDateTime());
        }

        if (value instanceof LocalDateTime) {
            return DATE_TIME_FORMATTER.format((LocalDateTime) value);
        }

        if (value instanceof Boolean) {
            return (Boolean) value ? "是" : "否";
        }

        return value.toString();
    }

    private static String escapeCsvValue(String value) {
        if (value == null || value.isEmpty()) {
            return "";
        }

        return value.replace(QUOTE, QUOTE + QUOTE);
    }
}
