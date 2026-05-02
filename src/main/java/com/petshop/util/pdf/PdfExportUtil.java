package com.petshop.util.pdf;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import com.itextpdf.text.pdf.draw.LineSeparator;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.lang.reflect.Field;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Date;
import java.util.List;
import java.util.Map;

public class PdfExportUtil {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final String FONT_PATH = "simsun.ttc,0";

    public static byte[] exportToPdf(Map<String, Object> reportData, String templatePath) throws IOException {
        try (ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 54, 54);
            PdfWriter.getInstance(document, outputStream);

            document.open();

            addTitle(document, reportData);
            addReportInfo(document, reportData);
            addTableData(document, reportData);
            addFooter(document, reportData);

            document.close();

            return outputStream.toByteArray();
        } catch (DocumentException e) {
            throw new IOException("PDF 导出失败", e);
        }
    }

    public static void embedChart(byte[] chartImage, Document document) throws DocumentException, IOException {
        if (chartImage != null && chartImage.length > 0) {
            Image image = Image.getInstance(chartImage);
            image.scaleToFit(500, 300);
            image.setAlignment(Element.ALIGN_CENTER);
            document.add(image);
        }
    }

    public static Font createChineseFont(float size, int style) {
        BaseFont baseFont;
        try {
            baseFont = BaseFont.createFont(FONT_PATH, BaseFont.IDENTITY_H, BaseFont.NOT_EMBEDDED);
            return new Font(baseFont, size, style);
        } catch (Exception e) {
            try {
                baseFont = BaseFont.createFont("STSong-Light", "UniGB-UCS2-H", BaseFont.NOT_EMBEDDED);
                return new Font(baseFont, size, style);
            } catch (Exception ex) {
                return new Font(Font.FontFamily.HELVETICA, size, style);
            }
        }
    }

    public static void supportChinese(Font font) {
    }

    private static void addTitle(Document document, Map<String, Object> reportData) throws DocumentException {
        String title = reportData.containsKey("title") ? reportData.get("title").toString() : "报表";

        Font titleFont = createChineseFont(18, Font.BOLD);

        Paragraph titleParagraph = new Paragraph(title, titleFont);
        titleParagraph.setAlignment(Element.ALIGN_CENTER);
        titleParagraph.setSpacingAfter(20);
        document.add(titleParagraph);

        Font dateFont = createChineseFont(10, Font.NORMAL);
        Paragraph dateParagraph = new Paragraph(
            "生成时间：" + LocalDateTime.now().format(DATE_TIME_FORMATTER),
            dateFont
        );
        dateParagraph.setAlignment(Element.ALIGN_RIGHT);
        dateParagraph.setSpacingAfter(20);
        document.add(dateParagraph);
    }

    private static void addReportInfo(Document document, Map<String, Object> reportData) throws DocumentException {
        if (!reportData.containsKey("reportInfo")) {
            return;
        }

        @SuppressWarnings("unchecked")
        Map<String, String> reportInfo = (Map<String, String>) reportData.get("reportInfo");

        Font labelFont = createChineseFont(10, Font.BOLD);
        Font valueFont = createChineseFont(10, Font.NORMAL);

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{1, 2});
        table.setSpacingBefore(10);
        table.setSpacingAfter(10);

        for (Map.Entry<String, String> entry : reportInfo.entrySet()) {
            PdfPCell labelCell = new PdfPCell(new Phrase(entry.getKey() + ":", labelFont));
            labelCell.setBorder(Rectangle.NO_BORDER);
            labelCell.setPadding(5);

            PdfPCell valueCell = new PdfPCell(new Phrase(entry.getValue() != null ? entry.getValue() : "", valueFont));
            valueCell.setBorder(Rectangle.NO_BORDER);
            valueCell.setPadding(5);

            table.addCell(labelCell);
            table.addCell(valueCell);
        }

        document.add(table);
    }

    private static void addTableData(Document document, Map<String, Object> reportData) throws DocumentException {
        if (!reportData.containsKey("tableData")) {
            return;
        }

        @SuppressWarnings("unchecked")
        List<?> dataList = (List<?>) reportData.get("tableData");

        if (dataList == null || dataList.isEmpty()) {
            return;
        }

        Class<?> clazz = dataList.get(0).getClass();
        Field[] fields = getExportFields(clazz);

        Font headerFont = createChineseFont(10, Font.BOLD);
        Font dataFont = createChineseFont(9, Font.NORMAL);

        PdfPTable table = new PdfPTable(fields.length);
        table.setWidthPercentage(100);
        table.setSpacingBefore(20);
        table.setSpacingAfter(20);

        for (Field field : fields) {
            PdfPCell cell = new PdfPCell(new Phrase(getColumnName(field), headerFont));
            cell.setHorizontalAlignment(Element.ALIGN_CENTER);
            cell.setPadding(5);
            cell.setBackgroundColor(new BaseColor(240, 240, 240));
            table.addCell(cell);
        }

        for (Object data : dataList) {
            for (Field field : fields) {
                Object value = getFieldValue(data, field);
                String valueStr = value != null ? value.toString() : "";

                PdfPCell cell = new PdfPCell(new Phrase(valueStr, dataFont));
                cell.setPadding(5);

                if (value instanceof Number) {
                    cell.setHorizontalAlignment(Element.ALIGN_RIGHT);
                } else {
                    cell.setHorizontalAlignment(Element.ALIGN_LEFT);
                }

                table.addCell(cell);
            }
        }

        document.add(table);
    }

    private static void addFooter(Document document, Map<String, Object> reportData) throws DocumentException {
        Font footerFont = createChineseFont(9, Font.NORMAL);
        footerFont.setColor(BaseColor.GRAY);

        Paragraph footer = new Paragraph(
            "第 1 页，共 1 页 | 本报表由系统自动生成",
            footerFont
        );
        footer.setAlignment(Element.ALIGN_CENTER);
        footer.setSpacingBefore(30);

        document.add(footer);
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
        if (field.isAnnotationPresent(io.swagger.v3.oas.annotations.media.Schema.class)) {
            io.swagger.v3.oas.annotations.media.Schema annotation =
                field.getAnnotation(io.swagger.v3.oas.annotations.media.Schema.class);
            if (!annotation.description().isEmpty()) {
                return annotation.description();
            }
        }

        String fieldName = field.getName();
        return camelToChinese(fieldName);
    }

    private static String camelToChinese(String str) {
        StringBuilder sb = new StringBuilder();
        for (char c : str.toCharArray()) {
            if (Character.isUpperCase(c)) {
                sb.append(' ').append(Character.toLowerCase(c));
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
}
