package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.*;
import ro.uvt.info.cs2playbook.visitor.TacticalVisitor;

import java.util.ArrayList;
import java.util.List;

@Entity
@DiscriminatorValue("RADAR_IMAGE")
public class RadarImage extends TacticalElement {

    @Column(length = 1000)
    private String imageUrl;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "radar_image_id")
    private List<RadarMarker> markers = new ArrayList<>();

    public RadarImage() {
    }

    public RadarImage(String name, String imageUrl) {
        super(name);
        this.imageUrl = imageUrl;
    }

    @Override
    public String getType() {
        return "RADAR_IMAGE";
    }

    @Override
    public void accept(TacticalVisitor visitor) {
        visitor.visit(this);
    }

    @Override
    public TacticalElement cloneElement() {
        RadarImage copy = new RadarImage(getName(), imageUrl);
        for (RadarMarker marker : markers) {
            copy.addMarker(marker.cloneMarker());
        }
        return copy;
    }

    public void addMarker(RadarMarker marker) {
        markers.add(marker);
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public List<RadarMarker> getMarkers() {
        return markers;
    }

    public void setMarkers(List<RadarMarker> markers) {
        this.markers = markers;
    }
}