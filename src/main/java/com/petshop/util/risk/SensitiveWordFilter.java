package com.petshop.util.risk;

import com.petshop.entity.risk.RiskSensitiveWord;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 基于 DFA 算法的敏感词过滤器
 * DFA (Deterministic Finite Automaton) - 确定有穷自动机
 * 
 * 算法原理：
 * 1. 由敏感词构建前缀树（Trie Tree）
 * 2. 每个节点包含：子节点映射、是否为敏感词结尾标记
 * 3. 检测时，从头到尾遍历文本，在树中匹配
 * 4. 时间复杂度：O(n)，n 为文本长度
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Slf4j
@Component
public class SensitiveWordFilter {

    /**
     * DFA 树根节点
     */
    private final DFA_Node rootNode = new DFA_Node();

    /**
     * 敏感词替换符号，默认为*
     */
    private static final char REPLACE_CHAR = '*';

    /**
     * 最小匹配规则：匹配到敏感词就立即返回
     */
    private static final int MATCH_TYPE_MIN = 1;

    /**
     * 最大匹配规则：匹配最长的敏感词
     */
    private static final int MATCH_TYPE_MAX = 2;

    /**
     * 当前敏感词版本，用于热更新
     */
    private volatile long version = 0;

    /**
     * 初始化敏感词过滤器
     */
    public SensitiveWordFilter() {
        log.info("DFA 敏感词过滤器初始化完成");
    }

    /**
     * 重新加载敏感词列表
     *
     * @param sensitiveWords 敏感词列表
     */
    public synchronized void reloadSensitiveWords(List<RiskSensitiveWord> sensitiveWords) {
        // 清空现有敏感词树
        rootNode.clear();
        
        if (sensitiveWords == null || sensitiveWords.isEmpty()) {
            log.warn("敏感词列表为空");
            return;
        }

        // 构建 DFA 树
        for (RiskSensitiveWord sensitiveWord : sensitiveWords) {
            if (sensitiveWord.getWord() != null && !sensitiveWord.getWord().trim().isEmpty()) {
                addSensitiveWord(sensitiveWord.getWord().trim());
            }
        }

        version++;
        log.info("敏感词过滤器重新加载完成，版本：{}, 敏感词数量：{}", version, sensitiveWords.size());
    }

    /**
     * 添加敏感词到 DFA 树
     *
     * @param word 敏感词
     */
    private void addSensitiveWord(String word) {
        DFA_Node currentNode = rootNode;
        char[] chars = word.toCharArray();

        for (char c : chars) {
            // 跳过空格和特殊符号
            if (isSymbol(c)) {
                continue;
            }

            currentNode = currentNode.addSubNode(c);
        }

        // 标记为敏感词结尾
        currentNode.setEnd(true);
    }

    /**
     * 判断文本是否包含敏感词
     *
     * @param text 待检测文本
     * @return true-包含敏感词，false-不包含
     */
    public boolean containsSensitiveWord(String text) {
        if (text == null || text.isEmpty()) {
            return false;
        }

        return !getSensitiveWord(text, MATCH_TYPE_MIN).isEmpty();
    }

    /**
     * 过滤文本中的敏感词，替换为*
     *
     * @param text 待过滤文本
     * @return 过滤后的文本
     */
    public String filter(String text) {
        if (text == null || text.isEmpty()) {
            return text;
        }

        StringBuilder result = new StringBuilder(text);
        Set<Integer> replacePositions = new HashSet<>();

        // 获取所有敏感词的位置
        List<SensitiveWordMatch> matches = getAllMatches(text, MATCH_TYPE_MAX);
        
        // 标记需要替换的位置
        for (SensitiveWordMatch match : matches) {
            for (int i = match.start; i < match.end; i++) {
                replacePositions.add(i);
            }
        }

        // 替换敏感词
        for (int position : replacePositions) {
            if (position < result.length()) {
                result.setCharAt(position, REPLACE_CHAR);
            }
        }

        return result.toString();
    }

    /**
     * 检测文本并返回命中的敏感词列表
     *
     * @param text 待检测文本
     * @return 命中的敏感词列表
     */
    public List<String> detectSensitiveWords(String text) {
        if (text == null || text.isEmpty()) {
            return Collections.emptyList();
        }

        Set<String> sensitiveWords = new HashSet<>();
        List<SensitiveWordMatch> matches = getAllMatches(text, MATCH_TYPE_MAX);
        
        for (SensitiveWordMatch match : matches) {
            String matchedWord = text.substring(match.start, match.end);
            sensitiveWords.add(matchedWord);
        }

        return new ArrayList<>(sensitiveWords);
    }

    /**
     * 获取文本中的所有敏感词匹配
     *
     * @param text      待检测文本
     * @param matchType 匹配类型：1-最小匹配，2-最大匹配
     * @return 敏感词匹配列表
     */
    private List<SensitiveWordMatch> getAllMatches(String text, int matchType) {
        List<SensitiveWordMatch> matches = new ArrayList<>();
        DFA_Node currentNode = rootNode;
        int startIndex = 0;
        int matchEndIndex = -1;

        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);

            // 跳过符号
            if (isSymbol(c)) {
                if (matchEndIndex != -1) {
                    // 记录已匹配的敏感词
                    matches.add(new SensitiveWordMatch(startIndex, i));
                    matchEndIndex = -1;
                }
                continue;
            }

            currentNode = currentNode.getSubNode(c);
            
            if (currentNode == null) {
                // 未匹配到，重置
                if (matchEndIndex != -1) {
                    matches.add(new SensitiveWordMatch(startIndex, matchEndIndex));
                    matchEndIndex = -1;
                }
                startIndex = i + 1;
                currentNode = rootNode;
                i = startIndex - 1;
                continue;
            }

            // 匹配到敏感词结尾
            if (currentNode.isEnd()) {
                matchEndIndex = i + 1;
                
                if (matchType == MATCH_TYPE_MIN) {
                    // 最小匹配：立即返回
                    matches.add(new SensitiveWordMatch(startIndex, matchEndIndex));
                    startIndex = i + 1;
                    currentNode = rootNode;
                    matchEndIndex = -1;
                }
            }
        }

        // 处理最后未完成的匹配
        if (matchEndIndex != -1) {
            matches.add(new SensitiveWordMatch(startIndex, matchEndIndex));
        }

        return matches;
    }

    /**
     * 获取文本中的敏感词
     *
     * @param text      待检测文本
     * @param matchType 匹配类型：1-最小匹配，2-最大匹配
     * @return 敏感词集合
     */
    private Set<String> getSensitiveWord(String text, int matchType) {
        Set<String> sensitiveWordSet = new HashSet<>();
        List<SensitiveWordMatch> matches = getAllMatches(text, matchType);
        
        for (SensitiveWordMatch match : matches) {
            sensitiveWordSet.add(text.substring(match.start, match.end));
        }

        return sensitiveWordSet;
    }

    /**
     * 判断是否为符号
     *
     * @param c 字符
     * @return true-是符号，false-不是符号
     */
    private boolean isSymbol(char c) {
        // 空格、标点符号等
        return Character.isWhitespace(c) || !Character.isLetterOrDigit(c);
    }

    /**
     * 获取当前版本
     *
     * @return 版本号
     */
    public long getVersion() {
        return version;
    }

    /**
     * DFA 树节点
     */
    private static class DFA_Node {
        /**
         * 子节点映射：字符 -> 子节点
         */
        private final Map<Character, DFA_Node> subNodes = new ConcurrentHashMap<>();

        /**
         * 是否为敏感词结尾
         */
        private boolean isEnd = false;

        /**
         * 添加或获取子节点
         *
         * @param c 字符
         * @return 子节点
         */
        DFA_Node addSubNode(char c) {
            return subNodes.computeIfAbsent(c, k -> new DFA_Node());
        }

        /**
         * 获取子节点
         *
         * @param c 字符
         * @return 子节点，不存在返回 null
         */
        DFA_Node getSubNode(char c) {
            return subNodes.get(c);
        }

        /**
         * 判断是否为结尾节点
         *
         * @return true-是结尾节点
         */
        boolean isEnd() {
            return isEnd;
        }

        /**
         * 设置是否为结尾节点
         *
         * @param end true-是结尾节点
         */
        void setEnd(boolean end) {
            isEnd = end;
        }

        /**
         * 清空子节点
         */
        void clear() {
            subNodes.clear();
            isEnd = false;
        }
    }

    /**
     * 敏感词匹配结果
     */
    private static class SensitiveWordMatch {
        /**
         * 匹配起始位置（包含）
         */
        final int start;

        /**
         * 匹配结束位置（不包含）
         */
        final int end;

        SensitiveWordMatch(int start, int end) {
            this.start = start;
            this.end = end;
        }
    }
}
