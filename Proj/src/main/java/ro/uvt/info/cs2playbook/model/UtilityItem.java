package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import ro.uvt.info.cs2playbook.visitor.TacticalVisitor;

@Entity
@DiscriminatorValue("UTILITY_ITEM")
public class UtilityItem extends TacticalElement {

    private String utilityType;
    private Integer cost;

    public UtilityItem() {
    }

    public UtilityItem(String name, String utilityType, Integer cost) {
        super(name);
        this.utilityType = utilityType;
        this.cost = cost;
    }

    @Override
    public String getType() {
        return "UTILITY_ITEM";
    }

    @Override
    public void accept(TacticalVisitor visitor) {
        visitor.visit(this);
    }

    @Override
    public TacticalElement cloneElement() {
        return new UtilityItem(getName(), utilityType, cost);
    }

    public String getUtilityType() {
        return utilityType;
    }

    public void setUtilityType(String utilityType) {
        this.utilityType = utilityType;
    }

    public Integer getCost() {
        return cost;
    }

    public void setCost(Integer cost) {
        this.cost = cost;
    }
}