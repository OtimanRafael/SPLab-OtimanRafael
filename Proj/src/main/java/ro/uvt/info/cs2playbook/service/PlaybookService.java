package ro.uvt.info.cs2playbook.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import ro.uvt.info.cs2playbook.dto.CreateElementRequest;
import ro.uvt.info.cs2playbook.dto.CreateMapRequest;
import ro.uvt.info.cs2playbook.dto.CreatePlaybookRequest;
import ro.uvt.info.cs2playbook.dto.CreateStrategyRequest;
import ro.uvt.info.cs2playbook.dto.UpdateElementRequest;
import ro.uvt.info.cs2playbook.model.*;
import ro.uvt.info.cs2playbook.repository.PlaybookRepository;
import ro.uvt.info.cs2playbook.repository.TacticalElementRepository;
import ro.uvt.info.cs2playbook.visitor.BriefingExportVisitor;
import ro.uvt.info.cs2playbook.visitor.SummaryDTO;
import ro.uvt.info.cs2playbook.visitor.SummaryVisitor;

import java.util.List;

@Service
public class PlaybookService {

    private final PlaybookRepository playbookRepository;
    private final TacticalElementRepository elementRepository;

    public PlaybookService(PlaybookRepository playbookRepository, TacticalElementRepository elementRepository) {
        this.playbookRepository = playbookRepository;
        this.elementRepository = elementRepository;
    }

    @Transactional(readOnly = true)
    public List<Playbook> getAllPlaybooks() {
        return playbookRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Playbook getPlaybookById(Long id) {
        return playbookRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Playbook not found: " + id));
    }

    @Transactional(readOnly = true)
    public TacticalElement getElementById(Long id) {
        return elementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Element not found: " + id));
    }

    @Transactional
    public Playbook createPlaybook(CreatePlaybookRequest request) {
        Playbook playbook = new Playbook(request.name(), request.teamName());
        return playbookRepository.save(playbook);
    }

    @Transactional
    public CsMap addMapToPlaybook(Long playbookId, CreateMapRequest request) {
        Playbook playbook = getPlaybookById(playbookId);
        CsMap map = elementRepository.save(new CsMap(request.name(), request.description()));
        playbook.add(map);
        playbookRepository.save(playbook);
        return map;
    }

    @Transactional
    public Strategy addStrategyToMap(Long mapId, CreateStrategyRequest request) {
        TacticalElement element = getElementById(mapId);
        if (!(element instanceof CsMap map)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Element " + mapId + " is not a MAP");
        }
        Strategy strategy = elementRepository.save(new Strategy(request.name(), request.side(), request.buyType()));
        map.add(strategy);
        elementRepository.save(map);
        return strategy;
    }

    @Transactional
    public TacticalElement addElementToStrategy(Long strategyId, CreateElementRequest request) {
        TacticalElement parent = getElementById(strategyId);
        if (!(parent instanceof Strategy strategy)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Element " + strategyId + " is not a STRATEGY");
        }
        if (request.type() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Element type is required");
        }

        TacticalElement newElement = switch (request.type().toUpperCase()) {
            case "CALLOUT_NOTE" -> new CalloutNote(request.name(), request.content());
            case "RADAR_IMAGE" -> new RadarImage(request.name(), request.imageUrl());
            case "UTILITY_ITEM" -> new UtilityItem(request.name(), request.utilityType(), request.cost());
            case "EXECUTION_STEP" -> new ExecutionStep(request.name(), request.action(), request.durationSeconds());
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid element type: " + request.type());
        };

        TacticalElement saved = elementRepository.save(newElement);
        strategy.add(saved);
        elementRepository.save(strategy);
        return saved;
    }

    @Transactional
    public TacticalElement updateElement(Long elementId, UpdateElementRequest request) {
        TacticalElement element = getElementById(elementId);

        if (request.name() != null && !request.name().isBlank()) {
            element.setName(request.name());
        }

        if (element instanceof Playbook pb) {
            if (request.teamName() != null) pb.setTeamName(request.teamName());
        } else if (element instanceof CsMap map) {
            if (request.description() != null) map.setDescription(request.description());
        } else if (element instanceof Strategy strategy) {
            if (request.side() != null) strategy.setSide(request.side());
            if (request.buyType() != null) strategy.setBuyType(request.buyType());
        } else if (element instanceof CalloutNote note) {
            if (request.content() != null) note.setContent(request.content());
        } else if (element instanceof RadarImage radar) {
            if (request.imageUrl() != null) radar.setImageUrl(request.imageUrl());
        } else if (element instanceof UtilityItem utility) {
            if (request.utilityType() != null) utility.setUtilityType(request.utilityType());
            if (request.cost() != null) utility.setCost(request.cost());
        } else if (element instanceof ExecutionStep step) {
            if (request.action() != null) step.setAction(request.action());
            if (request.durationSeconds() != null) step.setDurationSeconds(request.durationSeconds());
        }

        return elementRepository.save(element);
    }

    @Transactional
    public Strategy cloneStrategy(Long strategyId) {
        TacticalElement element = getElementById(strategyId);
        if (!(element instanceof Strategy strategy)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Element " + strategyId + " is not a STRATEGY");
        }

        TacticalGroup parent = elementRepository.findParentByChildId(strategyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Parent map not found for strategy: " + strategyId));

        Strategy cloned = (Strategy) strategy.cloneElement();
        cloned.setName(strategy.getName() + " (Copy)");

        Strategy saved = elementRepository.save(cloned);
        parent.add(saved);
        elementRepository.save(parent);
        return saved;
    }

    @Transactional(readOnly = true)
    public SummaryDTO getSummary(Long elementId) {
        TacticalElement element = getElementById(elementId);
        SummaryVisitor visitor = new SummaryVisitor();
        return visitor.computeSummary(element);
    }

    @Transactional(readOnly = true)
    public String exportBriefing(Long elementId) {
        TacticalElement element = getElementById(elementId);
        BriefingExportVisitor visitor = new BriefingExportVisitor();
        return visitor.generateBriefing(element);
    }

    @Transactional
    public void deleteElement(Long elementId) {
        TacticalElement element = getElementById(elementId);
        elementRepository.findParentByChildId(elementId).ifPresentOrElse(
                parent -> {
                    parent.remove(element);
                    elementRepository.save(parent);
                },
                () -> elementRepository.delete(element)
        );
    }
}