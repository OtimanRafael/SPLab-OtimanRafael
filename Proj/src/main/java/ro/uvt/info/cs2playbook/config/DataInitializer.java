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
        mirageA.add(new RadarImage("Mirage Radar Overview", "/img/mirage.png"));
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
        infernoB.add(new RadarImage("Inferno Radar Overview", "/img/inferno.png"));
        infernoB.add(new UtilityItem("CT Spawn Smoke", "Smoke", 300));
        infernoB.add(new UtilityItem("Coffins Smoke", "Smoke", 300));
        infernoB.add(new UtilityItem("Newbox Molotov", "Molotov", 400));
        infernoB.add(new UtilityItem("Car HE Grenade", "HE Grenade", 300));
        infernoB.add(new ExecutionStep("Banana Control", "Utility pe Car si control complet pe Banana", 15));
        infernoB.add(new ExecutionStep("B Execute & Plant", "Smoke CT + Coffins, molotov Newbox si plant safe", 12));
        inferno.add(infernoB);

        CsMap dust2 = new CsMap("Dust2", "Active Duty - Mid-to-B splits & Long control");
        Strategy dust2B = new Strategy("Mid to B Split", "T", "Full Buy");
        dust2B.add(new CalloutNote("Split Timing", "3 jucatori imping Xbox -> Mid Doors dupa smoke pe CT Spawn, 2 ies sincronizat din Upper Tunnels."));
        dust2B.add(new RadarImage("Dust2 Radar Overview", "/img/dust2.png"));
        dust2B.add(new UtilityItem("Xbox Smoke", "Smoke", 300));
        dust2B.add(new UtilityItem("CT Mid Smoke", "Smoke", 300));
        dust2B.add(new UtilityItem("Mid Doors Flash", "Flashbang", 200));
        dust2B.add(new UtilityItem("B Car Molotov", "Molotov", 400));
        dust2B.add(new ExecutionStep("Mid Control", "Smoke Xbox si avansare spre Mid Doors", 11));
        dust2B.add(new ExecutionStep("B Site Split", "Smoke CT, flash prin Doors si intrare dubla cu Tunnels", 13));
        dust2.add(dust2B);

        CsMap ancient = new CsMap("Ancient", "Active Duty - Mid fights & B Lane pressure");
        Strategy ancientB = new Strategy("B Lane & Cave Execute", "T", "Full Buy");
        ancientB.add(new CalloutNote("Cave Control", "2 jucatori iau control pe Mid/Donut spre Cave, 3 pregatesc utility din B Ramp."));
        ancientB.add(new RadarImage("Ancient Radar Overview", "/img/ancient.png"));
        ancientB.add(new UtilityItem("Long Smoke", "Smoke", 300));
        ancientB.add(new UtilityItem("Short Smoke", "Smoke", 300));
        ancientB.add(new UtilityItem("Dark / Pillar Molotov", "Molotov", 400));
        ancientB.add(new UtilityItem("B Ramp Pop-Flash", "Flashbang", 200));
        ancientB.add(new ExecutionStep("Ramp & Cave Setup", "Curatare B Ramp si preluare control Cave", 14));
        ancientB.add(new ExecutionStep("B Site Take", "Smoke Long + Short, molotov Dark si plant in spatele pilonului", 12));
        ancient.add(ancientB);

        CsMap anubis = new CsMap("Anubis", "Active Duty - Canal control & A/B splits");
        Strategy anubisA = new Strategy("A Main & Connector Split", "T", "Full Buy");
        anubisA.add(new CalloutNote("Water Control", "Preluare Canal cu 2 jucatori pentru presiune pe Connector, restul tin contact in A Main."));
        anubisA.add(new RadarImage("Anubis Radar Overview", "/img/anubis.png"));
        anubisA.add(new UtilityItem("Heaven Smoke", "Smoke", 300));
        anubisA.add(new UtilityItem("Camera / Plateau Smoke", "Smoke", 300));
        anubisA.add(new UtilityItem("Site Molotov", "Molotov", 400));
        anubisA.add(new UtilityItem("A Main Entry Flash", "Flashbang", 200));
        anubisA.add(new ExecutionStep("Canal & Mid Pressure", "Control Canal si urcare pe Connector", 13));
        anubisA.add(new ExecutionStep("A Execute", "Smoke Heaven + Camera, flash A Main si entry simultan", 11));
        anubis.add(anubisA);

        CsMap nuke = new CsMap("Nuke", "Active Duty - Outside smoke wall & Vertical control");
        Strategy nukeB = new Strategy("Outside Smoke Wall to Secret B", "T", "Full Buy");
        nukeB.add(new CalloutNote("Outside Wall", "2 smoke-uri pe linie spre Garage/Main pentru a bloca AWP-ul CT si coborare rapida prin Secret."));
        nukeB.add(new RadarImage("Nuke Radar Overview", "/img/nuke.png"));
        nukeB.add(new UtilityItem("Outside Cross Smoke 1", "Smoke", 300));
        nukeB.add(new UtilityItem("Outside Cross Smoke 2", "Smoke", 300));
        nukeB.add(new UtilityItem("Secret Entry Flash", "Flashbang", 200));
        nukeB.add(new UtilityItem("Dark / Decon Molotov", "Molotov", 400));
        nukeB.add(new ExecutionStep("Smoke Wall Setup", "Aruncare smoke wall Outside din T Spawn", 10));
        nukeB.add(new ExecutionStep("Secret Drop & B Take", "Coborare Secret, clear Vents/Double Doors si plant B", 16));
        nuke.add(nukeB);

        CsMap overpass = new CsMap("Overpass", "Active Duty - Map control & B Monster executes");
        Strategy overpassB = new Strategy("B Site Monster & Short Execute", "T", "Full Buy");
        overpassB.add(new CalloutNote("Short Control", "Curatare Water si Short inainte de executia rapida din Monster."));
        overpassB.add(new RadarImage("Overpass Radar Overview", "/img/overpass.png"));
        overpassB.add(new UtilityItem("Heaven Smoke", "Smoke", 300));
        overpassB.add(new UtilityItem("Bridge Smoke", "Smoke", 300));
        overpassB.add(new UtilityItem("Barrels / Toxic Molotov", "Molotov", 400));
        overpassB.add(new UtilityItem("Monster Pop-Flash", "Flashbang", 200));
        overpassB.add(new ExecutionStep("Water & Short Control", "Preluare Short si pregatire Monster", 13));
        overpassB.add(new ExecutionStep("B Site Execute", "Smoke Heaven + Bridge, molotov Barrels si plant default", 12));
        overpass.add(overpassB);

        playbook.add(mirage);
        playbook.add(inferno);
        playbook.add(dust2);
        playbook.add(ancient);
        playbook.add(anubis);
        playbook.add(nuke);
        playbook.add(overpass);

        playbookRepository.save(playbook);
    }
}