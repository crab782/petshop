package com.petshop.integration.tool.video;

import com.petshop.integration.tool.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
public class VideoEditorAdapter implements ToolAdapter {
    
    private ToolConfig.VideoConfig config;
    
    private final Map<String, VideoProject> projects = new ConcurrentHashMap<>();
    
    private final Map<String, VideoTask> tasks = new ConcurrentHashMap<>();
    
    private final Map<String, List<VideoEditHistory>> historyMap = new ConcurrentHashMap<>();
    
    @Override
    public String getToolType() {
        return "video";
    }
    
    @Override
    public String getProvider() {
        return "editor";
    }
    
    @Override
    public boolean isAvailable() {
        return config != null && config.getEnabled();
    }
    
    @Override
    public ToolResult execute(ToolRequest request) {
        String operation = request.getOperation();
        
        switch (operation.toLowerCase()) {
            case "upload":
                return uploadVideo(request);
            case "create_project":
                return createProject(request);
            case "get_project":
                return getProject(request);
            case "trim":
                return trimVideo(request);
            case "merge":
                return mergeVideos(request);
            case "add_effect":
                return addEffect(request);
            case "add_filter":
                return addFilter(request);
            case "add_text":
                return addText(request);
            case "add_audio":
                return addAudio(request);
            case "export":
                return exportVideo(request);
            case "get_task_status":
                return getTaskStatus(request);
            case "share":
                return shareVideo(request);
            case "delete_project":
                return deleteProject(request);
            case "get_history":
                return getHistory(request);
            default:
                return ToolResult.failure(request.getRequestId(),
                    "INVALID_OPERATION",
                    "Unknown operation: " + operation);
        }
    }
    
    @Override
    public ToolResult validate(ToolRequest request) {
        String operation = request.getOperation();
        
        if (operation == null || operation.trim().isEmpty()) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_OPERATION",
                "Operation is required");
        }
        
        switch (operation.toLowerCase()) {
            case "upload":
                return validateUploadRequest(request);
            case "create_project":
                return validateCreateProjectRequest(request);
            case "trim":
            case "merge":
            case "add_effect":
            case "add_filter":
            case "add_text":
            case "add_audio":
                return validateEditRequest(request);
            case "export":
                return validateExportRequest(request);
            case "get_task_status":
            case "get_project":
            case "delete_project":
            case "get_history":
                return validateProjectRequest(request);
            case "share":
                return validateShareRequest(request);
            default:
                return ToolResult.success("Validation passed");
        }
    }
    
    @Override
    public void initialize(ToolConfig config) {
        this.config = config.getVideo();
        log.info("VideoEditorAdapter initialized with provider: {}", 
            this.config.getProvider());
    }
    
    @Override
    public void shutdown() {
        projects.clear();
        tasks.clear();
        historyMap.clear();
        log.info("VideoEditorAdapter shutdown completed");
    }
    
    private ToolResult uploadVideo(ToolRequest request) {
        try {
            String videoId = UUID.randomUUID().toString();
            String fileName = (String) request.getParam("fileName");
            String fileUrl = (String) request.getParam("fileUrl");
            Long fileSize = ((Number) request.getParam("fileSize")).longValue();
            Integer duration = (Integer) request.getParam("duration");
            
            if (fileSize > config.getMaxFileSize()) {
                return ToolResult.failure(request.getRequestId(),
                    "FILE_TOO_LARGE",
                    "File size exceeds maximum limit: " + config.getMaxFileSize());
            }
            
            if (duration != null && duration > config.getMaxDuration()) {
                return ToolResult.failure(request.getRequestId(),
                    "DURATION_TOO_LONG",
                    "Video duration exceeds maximum limit: " + config.getMaxDuration());
            }
            
            VideoClip clip = new VideoClip();
            clip.setClipId(videoId);
            clip.setFileName(fileName);
            clip.setFileUrl(fileUrl);
            clip.setFileSize(fileSize);
            clip.setDuration(duration);
            clip.setUploadedBy(request.getUserId());
            clip.setUploadedAt(LocalDateTime.now());
            clip.setStatus("uploaded");
            
            Map<String, Object> result = new HashMap<>();
            result.put("videoId", videoId);
            result.put("fileName", fileName);
            result.put("fileUrl", fileUrl);
            result.put("duration", duration);
            result.put("uploadedAt", clip.getUploadedAt());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error uploading video: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "UPLOAD_ERROR",
                "Failed to upload video: " + e.getMessage());
        }
    }
    
    private ToolResult createProject(ToolRequest request) {
        try {
            String projectId = UUID.randomUUID().toString();
            String projectName = (String) request.getParam("projectName");
            List<String> videoIds = (List<String>) request.getParam("videoIds");
            
            VideoProject project = new VideoProject();
            project.setProjectId(projectId);
            project.setProjectName(projectName);
            project.setCreatedBy(request.getUserId());
            project.setCreatedAt(LocalDateTime.now());
            project.setLastModified(LocalDateTime.now());
            project.setStatus("draft");
            
            if (videoIds != null) {
                for (String videoId : videoIds) {
                    VideoClip clip = new VideoClip();
                    clip.setClipId(videoId);
                    clip.setOrder(project.getClips().size());
                    project.getClips().add(clip);
                }
            }
            
            projects.put(projectId, project);
            
            VideoEditHistory history = new VideoEditHistory();
            history.setProjectId(projectId);
            history.setOperation("create");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Project created");
            
            historyMap.computeIfAbsent(projectId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("projectName", projectName);
            result.put("status", project.getStatus());
            result.put("createdAt", project.getCreatedAt());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error creating project: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "CREATE_PROJECT_ERROR",
                "Failed to create project: " + e.getMessage());
        }
    }
    
    private ToolResult getProject(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            
            VideoProject project = projects.get(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("project", project);
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error getting project: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "GET_PROJECT_ERROR",
                "Failed to get project: " + e.getMessage());
        }
    }
    
    private ToolResult trimVideo(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            String clipId = (String) request.getParam("clipId");
            Integer startTime = (Integer) request.getParam("startTime");
            Integer endTime = (Integer) request.getParam("endTime");
            
            VideoProject project = projects.get(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            VideoClip clip = project.getClips().stream()
                .filter(c -> c.getClipId().equals(clipId))
                .findFirst()
                .orElse(null);
            
            if (clip == null) {
                return ToolResult.failure(request.getRequestId(),
                    "CLIP_NOT_FOUND",
                    "Video clip not found: " + clipId);
            }
            
            clip.setStartTime(startTime);
            clip.setEndTime(endTime);
            project.setLastModified(LocalDateTime.now());
            
            VideoEditHistory history = new VideoEditHistory();
            history.setProjectId(projectId);
            history.setOperation("trim");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Trimmed clip " + clipId + " from " + startTime + " to " + endTime);
            
            historyMap.computeIfAbsent(projectId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("clipId", clipId);
            result.put("startTime", startTime);
            result.put("endTime", endTime);
            result.put("lastModified", project.getLastModified());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error trimming video: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "TRIM_ERROR",
                "Failed to trim video: " + e.getMessage());
        }
    }
    
    private ToolResult mergeVideos(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            List<String> clipIds = (List<String>) request.getParam("clipIds");
            
            VideoProject project = projects.get(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            List<VideoClip> reorderedClips = new ArrayList<>();
            for (String clipId : clipIds) {
                VideoClip clip = project.getClips().stream()
                    .filter(c -> c.getClipId().equals(clipId))
                    .findFirst()
                    .orElse(null);
                if (clip != null) {
                    clip.setOrder(reorderedClips.size());
                    reorderedClips.add(clip);
                }
            }
            
            project.setClips(reorderedClips);
            project.setLastModified(LocalDateTime.now());
            
            VideoEditHistory history = new VideoEditHistory();
            history.setProjectId(projectId);
            history.setOperation("merge");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Merged clips in new order");
            
            historyMap.computeIfAbsent(projectId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("clipOrder", clipIds);
            result.put("lastModified", project.getLastModified());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error merging videos: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "MERGE_ERROR",
                "Failed to merge videos: " + e.getMessage());
        }
    }
    
    private ToolResult addEffect(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            String effectType = (String) request.getParam("effectType");
            Map<String, Object> effectParams = (Map<String, Object>) request.getParam("params");
            Integer startTime = (Integer) request.getParam("startTime");
            Integer endTime = (Integer) request.getParam("endTime");
            
            VideoProject project = projects.get(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            VideoEffect effect = new VideoEffect();
            effect.setEffectId(UUID.randomUUID().toString());
            effect.setEffectType(effectType);
            effect.setParams(effectParams);
            effect.setStartTime(startTime);
            effect.setEndTime(endTime);
            
            project.getEffects().add(effect);
            project.setLastModified(LocalDateTime.now());
            
            VideoEditHistory history = new VideoEditHistory();
            history.setProjectId(projectId);
            history.setOperation("add_effect");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Added effect: " + effectType);
            
            historyMap.computeIfAbsent(projectId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("effectId", effect.getEffectId());
            result.put("effectType", effectType);
            result.put("lastModified", project.getLastModified());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error adding effect: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "ADD_EFFECT_ERROR",
                "Failed to add effect: " + e.getMessage());
        }
    }
    
    private ToolResult addFilter(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            String filterType = (String) request.getParam("filterType");
            Integer intensity = (Integer) request.getParam("intensity");
            
            VideoProject project = projects.get(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            VideoFilter filter = new VideoFilter();
            filter.setFilterId(UUID.randomUUID().toString());
            filter.setFilterType(filterType);
            filter.setIntensity(intensity != null ? intensity : 100);
            
            project.getFilters().add(filter);
            project.setLastModified(LocalDateTime.now());
            
            VideoEditHistory history = new VideoEditHistory();
            history.setProjectId(projectId);
            history.setOperation("add_filter");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Added filter: " + filterType);
            
            historyMap.computeIfAbsent(projectId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("filterId", filter.getFilterId());
            result.put("filterType", filterType);
            result.put("lastModified", project.getLastModified());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error adding filter: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "ADD_FILTER_ERROR",
                "Failed to add filter: " + e.getMessage());
        }
    }
    
    private ToolResult addText(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            String text = (String) request.getParam("text");
            Integer startTime = (Integer) request.getParam("startTime");
            Integer endTime = (Integer) request.getParam("endTime");
            Map<String, Object> style = (Map<String, Object>) request.getParam("style");
            
            VideoProject project = projects.get(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            VideoTextOverlay textOverlay = new VideoTextOverlay();
            textOverlay.setTextId(UUID.randomUUID().toString());
            textOverlay.setText(text);
            textOverlay.setStartTime(startTime);
            textOverlay.setEndTime(endTime);
            textOverlay.setStyle(style);
            
            project.getTextOverlays().add(textOverlay);
            project.setLastModified(LocalDateTime.now());
            
            VideoEditHistory history = new VideoEditHistory();
            history.setProjectId(projectId);
            history.setOperation("add_text");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Added text: " + text);
            
            historyMap.computeIfAbsent(projectId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("textId", textOverlay.getTextId());
            result.put("text", text);
            result.put("lastModified", project.getLastModified());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error adding text: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "ADD_TEXT_ERROR",
                "Failed to add text: " + e.getMessage());
        }
    }
    
    private ToolResult addAudio(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            String audioUrl = (String) request.getParam("audioUrl");
            Integer startTime = (Integer) request.getParam("startTime");
            Integer volume = (Integer) request.getParam("volume");
            
            VideoProject project = projects.get(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            VideoAudioTrack audioTrack = new VideoAudioTrack();
            audioTrack.setAudioId(UUID.randomUUID().toString());
            audioTrack.setAudioUrl(audioUrl);
            audioTrack.setStartTime(startTime != null ? startTime : 0);
            audioTrack.setVolume(volume != null ? volume : 100);
            
            project.getAudioTracks().add(audioTrack);
            project.setLastModified(LocalDateTime.now());
            
            VideoEditHistory history = new VideoEditHistory();
            history.setProjectId(projectId);
            history.setOperation("add_audio");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Added audio track");
            
            historyMap.computeIfAbsent(projectId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("audioId", audioTrack.getAudioId());
            result.put("lastModified", project.getLastModified());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error adding audio: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "ADD_AUDIO_ERROR",
                "Failed to add audio: " + e.getMessage());
        }
    }
    
    private ToolResult exportVideo(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            String format = (String) request.getParam("format");
            String quality = (String) request.getParam("quality");
            
            VideoProject project = projects.get(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            String taskId = UUID.randomUUID().toString();
            
            VideoTask task = new VideoTask();
            task.setTaskId(taskId);
            task.setProjectId(projectId);
            task.setTaskType("export");
            task.setStatus("processing");
            task.setProgress(0);
            task.setCreatedAt(LocalDateTime.now());
            task.setCreatedBy(request.getUserId());
            
            tasks.put(taskId, task);
            
            VideoEditHistory history = new VideoEditHistory();
            history.setProjectId(projectId);
            history.setOperation("export");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Started export in " + format + " format");
            
            historyMap.computeIfAbsent(projectId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("taskId", taskId);
            result.put("projectId", projectId);
            result.put("status", "processing");
            result.put("format", format);
            result.put("quality", quality);
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error exporting video: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "EXPORT_ERROR",
                "Failed to export video: " + e.getMessage());
        }
    }
    
    private ToolResult getTaskStatus(ToolRequest request) {
        try {
            String taskId = (String) request.getParam("taskId");
            
            VideoTask task = tasks.get(taskId);
            if (task == null) {
                return ToolResult.failure(request.getRequestId(),
                    "TASK_NOT_FOUND",
                    "Video task not found: " + taskId);
            }
            
            if ("processing".equals(task.getStatus()) && Math.random() > 0.7) {
                task.setProgress(Math.min(100, task.getProgress() + 10));
                if (task.getProgress() >= 100) {
                    task.setStatus("completed");
                    task.setCompletedAt(LocalDateTime.now());
                    task.setResultUrl("/export/" + task.getProjectId() + ".mp4");
                }
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("taskId", taskId);
            result.put("status", task.getStatus());
            result.put("progress", task.getProgress());
            result.put("resultUrl", task.getResultUrl());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error getting task status: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "GET_TASK_STATUS_ERROR",
                "Failed to get task status: " + e.getMessage());
        }
    }
    
    private ToolResult shareVideo(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            String shareType = (String) request.getParam("shareType");
            List<Long> shareWith = (List<Long>) request.getParam("shareWith");
            
            VideoProject project = projects.get(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            String shareId = UUID.randomUUID().toString();
            String shareUrl = "/share/" + shareId;
            
            VideoEditHistory history = new VideoEditHistory();
            history.setProjectId(projectId);
            history.setOperation("share");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Shared video as " + shareType);
            
            historyMap.computeIfAbsent(projectId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("shareId", shareId);
            result.put("shareUrl", shareUrl);
            result.put("shareType", shareType);
            result.put("sharedAt", LocalDateTime.now());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error sharing video: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "SHARE_ERROR",
                "Failed to share video: " + e.getMessage());
        }
    }
    
    private ToolResult deleteProject(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            
            VideoProject project = projects.remove(projectId);
            if (project == null) {
                return ToolResult.failure(request.getRequestId(),
                    "PROJECT_NOT_FOUND",
                    "Video project not found: " + projectId);
            }
            
            historyMap.remove(projectId);
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("deletedAt", LocalDateTime.now());
            result.put("message", "Project deleted successfully");
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error deleting project: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "DELETE_ERROR",
                "Failed to delete project: " + e.getMessage());
        }
    }
    
    private ToolResult getHistory(ToolRequest request) {
        try {
            String projectId = (String) request.getParam("projectId");
            
            List<VideoEditHistory> historyList = historyMap.get(projectId);
            if (historyList == null || historyList.isEmpty()) {
                return ToolResult.failure(request.getRequestId(),
                    "NO_HISTORY",
                    "No history found for project: " + projectId);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("projectId", projectId);
            result.put("history", historyList);
            result.put("totalRecords", historyList.size());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error getting history: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "GET_HISTORY_ERROR",
                "Failed to get history: " + e.getMessage());
        }
    }
    
    private ToolResult validateUploadRequest(ToolRequest request) {
        if (request.getParam("fileName") == null || request.getParam("fileUrl") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_FILE_INFO",
                "File name and URL are required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateCreateProjectRequest(ToolRequest request) {
        if (request.getParam("projectName") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_PROJECT_NAME",
                "Project name is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateEditRequest(ToolRequest request) {
        if (request.getParam("projectId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_PROJECT_ID",
                "Project ID is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateExportRequest(ToolRequest request) {
        if (request.getParam("projectId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_PROJECT_ID",
                "Project ID is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateProjectRequest(ToolRequest request) {
        if (request.getParam("projectId") == null && request.getParam("taskId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_ID",
                "Project ID or Task ID is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateShareRequest(ToolRequest request) {
        if (request.getParam("projectId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_PROJECT_ID",
                "Project ID is required");
        }
        return ToolResult.success("Validation passed");
    }
}
