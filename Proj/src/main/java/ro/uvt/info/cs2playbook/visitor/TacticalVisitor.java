package ro.uvt.info.cs2playbook.visitor;

import ro.uvt.info.cs2playbook.model.*;

public interface TacticalVisitor {
    void visit(Playbook playbook);
    void visit(CsMap map);
    void visit(Strategy strategy);
    void visit(CalloutNote note);
    void visit(RadarImage image);
    void visit(UtilityItem utilityItem);
    void visit(ExecutionStep executionStep);
}