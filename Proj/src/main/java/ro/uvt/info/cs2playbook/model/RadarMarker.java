package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.*;

@Entity
@Table(name = "radar_markers")
public class RadarMarker {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "pos_x", nullable = false)
    private Double x;

    @Column(name = "pos_y", nullable = false)
    private Double y;

    @Column(nullable = false)
    private String markerType;

    private String label;

    @Column(name = "radar_floor")
    private String floor;

    public RadarMarker() {
    }

    public RadarMarker(Double x, Double y, String markerType, String label, String floor) {
        this.x = x;
        this.y = y;
        this.markerType = markerType;
        this.label = label;
        this.floor = floor;
    }

    public RadarMarker cloneMarker() {
        return new RadarMarker(x, y, markerType, label, floor);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Double getX() {
        return x;
    }

    public void setX(Double x) {
        this.x = x;
    }

    public Double getY() {
        return y;
    }

    public void setY(Double y) {
        this.y = y;
    }

    public String getMarkerType() {
        return markerType;
    }

    public void setMarkerType(String markerType) {
        this.markerType = markerType;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public String getFloor() {
        return floor;
    }

    public void setFloor(String floor) {
        this.floor = floor;
    }
}