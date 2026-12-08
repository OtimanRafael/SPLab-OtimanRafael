package ro.uvt.info.cs2playbook.dto;

public record CreateMarkerRequest(
        Double x,
        Double y,
        String markerType,
        String label,
        String floor) {
}