package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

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