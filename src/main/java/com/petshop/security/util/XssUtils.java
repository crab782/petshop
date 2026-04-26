package com.petshop.security.util;

import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;

/**
 * XSS 防护工具类
 * 用于过滤和清理用户输入，防止 XSS 攻击
 */
public class XssUtils {

    private static final Safelist BASIC_SAFELIST = Safelist.basic();
    private static final Safelist RELAXED_SAFELIST = Safelist.relaxed();
    private static final Safelist STRICT_SAFELIST = Safelist.none();

    /**
     * 清理 HTML 标签，保留基本格式
     */
    public static String cleanBasic(String html) {
        if (html == null || html.isEmpty()) {
            return html;
        }
        return Jsoup.clean(html, BASIC_SAFELIST);
    }

    /**
     * 清理 HTML 标签，保留较多格式
     */
    public static String cleanRelaxed(String html) {
        if (html == null || html.isEmpty()) {
            return html;
        }
        return Jsoup.clean(html, RELAXED_SAFELIST);
    }

    /**
     * 完全清理 HTML 标签，只保留纯文本
     */
    public static String stripHtml(String html) {
        if (html == null || html.isEmpty()) {
            return html;
        }
        return Jsoup.clean(html, STRICT_SAFELIST);
    }

    /**
     * 过滤特殊字符，防止 SQL 注入
     */
    public static String escapeSql(String str) {
        if (str == null || str.isEmpty()) {
            return str;
        }
        return str.replaceAll("'", "''")
                  .replaceAll("%", "\\%")
                  .replaceAll("_", "\\_");
    }

    /**
     * 过滤脚本标签
     */
    public static String removeScriptTags(String html) {
        if (html == null || html.isEmpty()) {
            return html;
        }
        return html.replaceAll("(?i)<script.*?>.*?</script.*?>", "")
                   .replaceAll("(?i)javascript:", "")
                   .replaceAll("(?i)on\\w+\\s*=", "");
    }

    /**
     * 验证输入是否包含 XSS 攻击特征
     */
    public static boolean containsXss(String input) {
        if (input == null || input.isEmpty()) {
            return false;
        }

        String lowerInput = input.toLowerCase();
        
        return lowerInput.contains("<script") ||
               lowerInput.contains("javascript:") ||
               lowerInput.contains("onerror=") ||
               lowerInput.contains("onload=") ||
               lowerInput.contains("onclick=") ||
               lowerInput.contains("onmouseover=") ||
               lowerInput.contains("<iframe") ||
               lowerInput.contains("<object") ||
               lowerInput.contains("<embed") ||
               lowerInput.contains("expression(") ||
               lowerInput.contains("vbscript:");
    }
}
