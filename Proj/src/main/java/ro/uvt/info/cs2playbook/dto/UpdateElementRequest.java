package ro.uvt.info.cs2playbook.dto;

public record UpdateElementRequest(
        String name,
        String teamName,
        String description,
        String side,
        String buyType,
        String content,
        String imageUrl,
        String utilityType,
        Integer cost,
        String action,
        Integer durationSeconds
) {
}