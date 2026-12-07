package ro.uvt.info.cs2playbook.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import ro.uvt.info.cs2playbook.model.*;
import ro.uvt.info.cs2playbook.repository.PlaybookRepository;

@Component
public class DataInitializer implements CommandLineRunner {

    private final PlaybookRepository playbookRepository;

    public DataInitializer(PlaybookRepository playbookRepository) {
        this.playbookRepository = playbookRepository;
    }

    @Override
    public void run(String... args) {
        if (playbookRepository.count() > 0) {
            return;
        }

        Playbook playbook = new Playbook("Season 2026 Competitive Playbook", "Team UVT");

        CsMap mirage = new CsMap("Mirage", "Active Duty - Fast executes & Mid control");

        Strategy mirageA = new Strategy("A Site Standard Execute", "T", "Full Buy");
        mirageA.add(new CalloutNote("Entry Plan", "Lurker tine Underpass, 2 jucatori ies din Ramp si 2 din Palace dupa flash-urile de pe Tetris."));
        mirageA.add(new RadarImage("Mirage A Smoke Lineups", "/img/mirage-a-execute.svg"));
        mirageA.add(new UtilityItem("CT Smoke", "Smoke", 300));
        mirageA.add(new UtilityItem("Jungle / Connector Smoke", "Smoke", 300));
        mirageA.add(new UtilityItem("Stairs Smoke", "Smoke", 300));
        mirageA.add(new UtilityItem("Firebox Molotov", "Molotov", 400));
        mirageA.add(new UtilityItem("A Ramp Pop-Flash", "Flashbang", 200));
        mirageA.add(new ExecutionStep("Setup & Lineups", "Pozitionare in A Ramp si Palace pentru smoke-uri", 12));
        mirageA.add(new ExecutionStep("Utility Throw", "Aruncare simultana CT, Jungle, Stairs smoke si pop-flash", 6));
        mirageA.add(new ExecutionStep("Site Take & Plant", "Entry pe site, clear Firebox/Ticket si plant Default", 15));

        Strategy mirageB = new Strategy("B Apps Fast Split", "T", "Force Buy");
        mirageB.add(new CalloutNote("Mid Control", "Doi jucatori iau Short din Mid, restul fac contact in B Apartments."));
        mirageB.add(new UtilityItem("Window Smoke", "Smoke", 300));
        mirageB.add(new UtilityItem("Bench Molotov", "Molotov", 400));
        mirageB.add(new UtilityItem("B Site Entry Flash", "Flashbang", 200));
        mirageB.add(new ExecutionStep("Mid Smoke & Push Short", "Smoke Window si avansare rapida pe Short", 14));
        mirageB.add(new ExecutionStep("B Site Crunch", "Intrare sincronizata din Apartments si Short", 10));

        mirage.add(mirageA);
        mirage.add(mirageB);

        CsMap inferno = new CsMap("Inferno", "Active Duty - Banana control & Late executes");

        Strategy infernoB = new Strategy("B Site Banana Execute", "T", "Full Buy");
        infernoB.add(new CalloutNote("Banana Control", "Curatare Half-Wall cu HE si Molotov la Car inainte de executie."));
        infernoB.add(new RadarImage("Inferno B Execute Radar", "/img/inferno-b-execute.svg"));
        infernoB.add(new UtilityItem("CT Spawn Smoke", "Smoke", 300));
        infernoB.add(new UtilityItem("Coffins Smoke", "Smoke", 300));
        infernoB.add(new UtilityItem("Newbox Molotov", "Molotov", 400));
        infernoB.add(new UtilityItem("Car HE Grenade", "HE Grenade", 300));
        infernoB.add(new ExecutionStep("Banana Control", "Utility pe Car si control complet pe Banana", 15));
        infernoB.add(new ExecutionStep("B Execute & Plant", "Smoke CT + Coffins, molotov Newbox si plant safe", 12));

        inferno.add(infernoB);

        playbook.add(mirage);
        playbook.add(inferno);

        playbookRepository.save(playbook);
    }
}