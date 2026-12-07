package ro.uvt.info.cs2playbook.dto;

public record CreateElementRequest(
        String type,
        String name,
        String content,
        String imageUrl,
        String utilityType,
        Integer cost,
        String action,
        Integer durationSeconds
) {
}