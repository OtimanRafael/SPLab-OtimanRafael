package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import ro.uvt.info.cs2playbook.visitor.TacticalVisitor;

@Entity
@DiscriminatorValue("RADAR_IMAGE")
public class RadarImage extends TacticalElement {

    @Column(length = 1000)
    private String imageUrl;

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
        return new RadarImage(getName(), imageUrl);
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}