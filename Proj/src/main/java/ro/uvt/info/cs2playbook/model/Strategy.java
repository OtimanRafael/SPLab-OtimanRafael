package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import ro.uvt.info.cs2playbook.visitor.TacticalVisitor;

@Entity
@DiscriminatorValue("STRATEGY")
public class Strategy extends TacticalGroup {

    private String side;
    private String buyType;

    public Strategy() {
    }

    public Strategy(String name, String side, String buyType) {
        super(name);
        this.side = side;
        this.buyType = buyType;
    }

    @Override
    public String getType() {
        return "STRATEGY";
    }

    @Override
    public void accept(TacticalVisitor visitor) {
        visitor.visit(this);
    }

    @Override
    public TacticalElement cloneElement() {
        Strategy copy = new Strategy(getName(), side, buyType);
        for (TacticalElement child : getChildren()) {
            copy.add(child.cloneElement());
        }
        return copy;
    }

    public String getSide() {
        return side;
    }

    public void setSide(String side) {
        this.side = side;
    }

    public String getBuyType() {
        return buyType;
    }

    public void setBuyType(String buyType) {
        this.buyType = buyType;
    }
}