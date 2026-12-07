package ro.uvt.info.cs2playbook.dto;

public record CreatePlaybookRequest(
        String name,
        String teamName
) {
}