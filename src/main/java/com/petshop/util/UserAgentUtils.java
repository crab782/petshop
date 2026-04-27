package com.petshop.util;

import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * User-Agent 工具类
 * 解析浏览器、操作系统、设备信息
 */
@Slf4j
public class UserAgentUtils {

    private static final String UNKNOWN = "Unknown";

    private static final String[] WINDOWS_VERSIONS = {"Windows 11", "Windows 10", "Windows 8.1", "Windows 8", "Windows 7", "Windows Vista", "Windows XP"};
    private static final String[] MACOS_VERSIONS = {"Mac OS X", "Mac OS"};
    private static final String[] LINUX_DISTROS = {"Ubuntu", "Debian", "Fedora", "CentOS", "Red Hat", "SUSE"};

    private static final Map<String, String> BROWSER_PATTERNS = new HashMap<>();
    private static final Map<String, String> OS_PATTERNS = new HashMap<>();
    private static final Map<String, String> DEVICE_PATTERNS = new HashMap<>();

    static {
        BROWSER_PATTERNS.put("Chrome", "Chrome/(\\d+\\.\\d+\\.\\d+\\.\\d+)");
        BROWSER_PATTERNS.put("Firefox", "Firefox/(\\d+\\.\\d+)");
        BROWSER_PATTERNS.put("Safari", "Version/(\\d+\\.\\d+).*Safari");
        BROWSER_PATTERNS.put("Edge", "Edg/(\\d+\\.\\d+\\.\\d+\\.\\d+)");
        BROWSER_PATTERNS.put("IE", "MSIE\\s+(\\d+\\.\\d+)");
        BROWSER_PATTERNS.put("Opera", "Opera/(\\d+\\.\\d+)");
        BROWSER_PATTERNS.put("Opera Mini", "Opera Mini/(\\d+\\.\\d+)");
        BROWSER_PATTERNS.put("UC Browser", "UCBrowser/(\\d+\\.\\d+\\.\\d+\\.\\d+)");
        BROWSER_PATTERNS.put("QQ Browser", "QQBrowser/(\\d+\\.\\d+)");
        BROWSER_PATTERNS.put("360 Browser", "360EE");
        BROWSER_PATTERNS.put("Maxthon", "Maxthon/(\\d+\\.\\d+)");

        OS_PATTERNS.put("Windows 11", "Windows NT 10\\.0.*Win11");
        OS_PATTERNS.put("Windows 10", "Windows NT 10\\.0");
        OS_PATTERNS.put("Windows 8.1", "Windows NT 6\\.3");
        OS_PATTERNS.put("Windows 8", "Windows NT 6\\.2");
        OS_PATTERNS.put("Windows 7", "Windows NT 6\\.1");
        OS_PATTERNS.put("Windows Vista", "Windows NT 6\\.0");
        OS_PATTERNS.put("Windows XP", "Windows NT 5\\.1");
        OS_PATTERNS.put("Mac OS X", "Mac OS X (\\d+[._]\\d+)");
        OS_PATTERNS.put("Linux", "Linux");
        OS_PATTERNS.put("Android", "Android (\\d+\\.\\d+)");
        OS_PATTERNS.put("iOS", "iPhone OS (\\d+_\\d+)");
        OS_PATTERNS.put("Ubuntu", "Ubuntu");
        OS_PATTERNS.put("Debian", "Debian");
        OS_PATTERNS.put("Fedora", "Fedora");
        OS_PATTERNS.put("CentOS", "CentOS");

        DEVICE_PATTERNS.put("Mobile", "Mobile|Android|iPhone|iPad|iPod");
        DEVICE_PATTERNS.put("Tablet", "Tablet|iPad|PlayBook|Silk");
        DEVICE_PATTERNS.put("Desktop", "Windows|Macintosh|Linux");
        DEVICE_PATTERNS.put("Bot", "bot|crawler|spider|slurp|Googlebot|Bingbot|Baiduspider");
    }

    /**
     * 解析 User-Agent 字符串
     *
     * @param userAgent User-Agent 字符串
     * @return 解析结果
     */
    public static UserAgentInfo parse(String userAgent) {
        UserAgentInfo info = new UserAgentInfo();
        info.setRaw(userAgent);

        if (StringUtils.isBlank(userAgent)) {
            info.setBrowser(UNKNOWN);
            info.setOs(UNKNOWN);
            info.setDeviceType(UNKNOWN);
            return info;
        }

        info.setBrowser(parseBrowser(userAgent));
        info.setBrowserVersion(extractVersion(userAgent, BROWSER_PATTERNS.get(info.getBrowser())));
        info.setOs(parseOs(userAgent));
        info.setOsVersion(extractOsVersion(userAgent, info.getOs()));
        info.setDeviceType(parseDeviceType(userAgent));
        info.setEngine(parseEngine(userAgent));
        info.setPlatform(parsePlatform(userAgent));

        return info;
    }

    /**
     * 解析浏览器信息
     *
     * @param userAgent User-Agent 字符串
     * @return 浏览器名称
     */
    public static String parseBrowser(String userAgent) {
        if (StringUtils.isBlank(userAgent)) {
            return UNKNOWN;
        }

        for (Map.Entry<String, String> entry : BROWSER_PATTERNS.entrySet()) {
            Pattern pattern = Pattern.compile(entry.getValue());
            Matcher matcher = pattern.matcher(userAgent);
            if (matcher.find()) {
                return entry.getKey();
            }
        }

        return UNKNOWN;
    }

    /**
     * 解析操作系统信息
     *
     * @param userAgent User-Agent 字符串
     * @return 操作系统名称
     */
    public static String parseOs(String userAgent) {
        if (StringUtils.isBlank(userAgent)) {
            return UNKNOWN;
        }

        for (Map.Entry<String, String> entry : OS_PATTERNS.entrySet()) {
            Pattern pattern = Pattern.compile(entry.getValue());
            Matcher matcher = pattern.matcher(userAgent);
            if (matcher.find()) {
                return entry.getKey();
            }
        }

        if (userAgent.contains("Windows")) {
            return "Windows";
        }

        if (userAgent.contains("Mac")) {
            return "Mac OS";
        }

        if (userAgent.contains("Linux")) {
            return "Linux";
        }

        if (userAgent.contains("Android")) {
            return "Android";
        }

        if (userAgent.contains("iPhone") || userAgent.contains("iPad")) {
            return "iOS";
        }

        return UNKNOWN;
    }

    /**
     * 解析设备类型
     *
     * @param userAgent User-Agent 字符串
     * @return 设备类型：Mobile/Tablet/Desktop/Bot
     */
    public static String parseDeviceType(String userAgent) {
        if (StringUtils.isBlank(userAgent)) {
            return UNKNOWN;
        }

        if (userAgent.contains("bot") || userAgent.contains("crawler") ||
                userAgent.contains("spider") || userAgent.contains("Googlebot") ||
                userAgent.contains("Bingbot") || userAgent.contains("Baiduspider")) {
            return "Bot";
        }

        if (userAgent.contains("iPad") || userAgent.contains("Tablet") ||
                userAgent.contains("PlayBook") || userAgent.contains("Silk")) {
            return "Tablet";
        }

        if (userAgent.contains("Mobile") || userAgent.contains("Android") ||
                userAgent.contains("iPhone") || userAgent.contains("iPod")) {
            return "Mobile";
        }

        return "Desktop";
    }

    /**
     * 解析渲染引擎
     *
     * @param userAgent User-Agent 字符串
     * @return 渲染引擎名称
     */
    public static String parseEngine(String userAgent) {
        if (StringUtils.isBlank(userAgent)) {
            return UNKNOWN;
        }

        if (userAgent.contains("AppleWebKit")) {
            return "WebKit";
        }

        if (userAgent.contains("Gecko")) {
            return "Gecko";
        }

        if (userAgent.contains("Trident")) {
            return "Trident";
        }

        if (userAgent.contains("EdgeHTML")) {
            return "EdgeHTML";
        }

        if (userAgent.contains("Blink")) {
            return "Blink";
        }

        return UNKNOWN;
    }

    /**
     * 解析平台
     *
     * @param userAgent User-Agent 字符串
     * @return 平台信息
     */
    public static String parsePlatform(String userAgent) {
        if (StringUtils.isBlank(userAgent)) {
            return UNKNOWN;
        }

        if (userAgent.contains("Win")) {
            return "Windows";
        }

        if (userAgent.contains("Mac")) {
            return "Macintosh";
        }

        if (userAgent.contains("Linux")) {
            return "Linux";
        }

        if (userAgent.contains("Android")) {
            return "Android";
        }

        if (userAgent.contains("iPhone") || userAgent.contains("iPad")) {
            return "iOS";
        }

        return UNKNOWN;
    }

    /**
     * 提取浏览器版本号
     *
     * @param userAgent User-Agent 字符串
     * @param pattern 正则表达式
     * @return 版本号
     */
    private static String extractVersion(String userAgent, String pattern) {
        if (StringUtils.isBlank(pattern)) {
            return UNKNOWN;
        }

        try {
            Pattern p = Pattern.compile(pattern);
            Matcher m = p.matcher(userAgent);
            if (m.find()) {
                return m.group(1);
            }
        } catch (Exception e) {
            log.warn("提取版本号失败：{}", e.getMessage());
        }

        return UNKNOWN;
    }

    /**
     * 提取操作系统版本号
     *
     * @param userAgent User-Agent 字符串
     * @param osName 操作系统名称
     * @return 版本号
     */
    private static String extractOsVersion(String userAgent, String osName) {
        if (StringUtils.isBlank(osName)) {
            return UNKNOWN;
        }

        if ("Windows".equals(osName) || osName.startsWith("Windows")) {
            for (String version : WINDOWS_VERSIONS) {
                if (osName.equals(version)) {
                    return version.replace("Windows ", "");
                }
            }
            return UNKNOWN;
        }

        if ("Mac OS".equals(osName) || "Mac OS X".equals(osName)) {
            Pattern pattern = Pattern.compile("Mac OS X (\\d+[._]\\d+)");
            Matcher matcher = pattern.matcher(userAgent);
            if (matcher.find()) {
                return matcher.group(1).replace("_", ".");
            }
            return UNKNOWN;
        }

        if ("Android".equals(osName)) {
            Pattern pattern = Pattern.compile("Android (\\d+\\.\\d+)");
            Matcher matcher = pattern.matcher(userAgent);
            if (matcher.find()) {
                return matcher.group(1);
            }
            return UNKNOWN;
        }

        if ("iOS".equals(osName)) {
            Pattern pattern = Pattern.compile("iPhone OS (\\d+_\\d+)");
            Matcher matcher = pattern.matcher(userAgent);
            if (matcher.find()) {
                return matcher.group(1).replace("_", ".");
            }
            return UNKNOWN;
        }

        return UNKNOWN;
    }

    /**
     * 判断是否为移动设备
     *
     * @param userAgent User-Agent 字符串
     * @return true-是移动设备
     */
    public static boolean isMobile(String userAgent) {
        return "Mobile".equals(parseDeviceType(userAgent));
    }

    /**
     * 判断是否为平板设备
     *
     * @param userAgent User-Agent 字符串
     * @return true-是平板设备
     */
    public static boolean isTablet(String userAgent) {
        return "Tablet".equals(parseDeviceType(userAgent));
    }

    /**
     * 判断是否为桌面设备
     *
     * @param userAgent User-Agent 字符串
     * @return true-是桌面设备
     */
    public static boolean isDesktop(String userAgent) {
        return "Desktop".equals(parseDeviceType(userAgent));
    }

    /**
     * 判断是否为爬虫
     *
     * @param userAgent User-Agent 字符串
     * @return true-是爬虫
     */
    public static boolean isBot(String userAgent) {
        return "Bot".equals(parseDeviceType(userAgent));
    }

    /**
     * 判断是否为微信浏览器
     *
     * @param userAgent User-Agent 字符串
     * @return true-是微信浏览器
     */
    public static boolean isWeChat(String userAgent) {
        return StringUtils.isNotBlank(userAgent) && userAgent.contains("MicroMessenger");
    }

    /**
     * 判断是否为支付宝浏览器
     *
     * @param userAgent User-Agent 字符串
     * @return true-是支付宝浏览器
     */
    public static boolean isAlipay(String userAgent) {
        return StringUtils.isNotBlank(userAgent) && userAgent.contains("AlipayClient");
    }

    /**
     * 判断是否为 QQ 浏览器
     *
     * @param userAgent User-Agent 字符串
     * @return true-是 QQ 浏览器
     */
    public static boolean isQQBrowser(String userAgent) {
        return StringUtils.isNotBlank(userAgent) && userAgent.contains("QQBrowser");
    }

    /**
     * 判断是否为 UC 浏览器
     *
     * @param userAgent User-Agent 字符串
     * @return true-是 UC 浏览器
     */
    public static boolean isUCBrowser(String userAgent) {
        return StringUtils.isNotBlank(userAgent) && userAgent.contains("UCBrowser");
    }

    /**
     * User-Agent 信息类
     */
    @Data
    public static class UserAgentInfo {
        /**
         * 原始 User-Agent 字符串
         */
        private String raw;

        /**
         * 浏览器名称
         */
        private String browser;

        /**
         * 浏览器版本
         */
        private String browserVersion;

        /**
         * 操作系统名称
         */
        private String os;

        /**
         * 操作系统版本
         */
        private String osVersion;

        /**
         * 设备类型：Mobile/Tablet/Desktop/Bot
         */
        private String deviceType;

        /**
         * 渲染引擎
         */
        private String engine;

        /**
         * 平台
         */
        private String platform;

        /**
         * 是否为移动设备
         *
         * @return true-是移动设备
         */
        public boolean isMobile() {
            return "Mobile".equals(deviceType);
        }

        /**
         * 是否为平板设备
         *
         * @return true-是平板设备
         */
        public boolean isTablet() {
            return "Tablet".equals(deviceType);
        }

        /**
         * 是否为桌面设备
         *
         * @return true-是桌面设备
         */
        public boolean isDesktop() {
            return "Desktop".equals(deviceType);
        }

        /**
         * 是否为爬虫
         *
         * @return true-是爬虫
         */
        public boolean isBot() {
            return "Bot".equals(deviceType);
        }
    }
}
