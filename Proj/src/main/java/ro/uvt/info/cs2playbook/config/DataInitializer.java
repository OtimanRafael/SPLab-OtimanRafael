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

        Playbook playbook = new Playbook("Season 2026 Competitive Playbook", "UVT Esports");

        CsMap mirage = new CsMap("Mirage", "Active Duty - Fast executes, Mid splits & CT protocols");

        Strategy miragePistolA = new Strategy("A Site Triple Execute", "T", "Pistol");
        miragePistolA.add(new CalloutNote("Roles & Entry", "AWP da smoke Stairs si intra Ramp spre CT prin dreapta la Triple. Support da smoke Con, flash deep peste Ramp si planteaza Triple. Entry iese Ramp cu flash, verifica sub Palace si Sandwich apoi intra CT prin stanga. Lurk da molly balcon din Palace si sare Ninja, urmat de Anchor spre CT."));
        miragePistolA.add(new RadarImage("Mirage Radar Overview", "/img/mirage.png"));
        miragePistolA.add(new UtilityItem("Stairs Smoke", "Smoke", 300));
        miragePistolA.add(new UtilityItem("Connector Smoke", "Smoke", 300));
        miragePistolA.add(new UtilityItem("Balcony Molotov", "Molotov", 400));
        miragePistolA.add(new UtilityItem("Ramp Deep Flash", "Flashbang", 200));
        miragePistolA.add(new UtilityItem("CT Deep Flash", "Flashbang", 200));
        miragePistolA.add(new ExecutionStep("Smoke & Flash Setup", "Stairs + Con smoke si flash deep peste Ramp", 8));
        miragePistolA.add(new ExecutionStep("Ramp & Palace Entry", "Entry din Ramp cu flash si drop din Palace dupa molly", 10));
        miragePistolA.add(new ExecutionStep("Triple Plant & CT Push", "Plant Triple si control CT din ambele parti", 12));

        Strategy mirageBShort = new Strategy("Fast Short Split to B", "T", "Force Buy");
        mirageBShort.add(new CalloutNote("Split Timing", "Support da molly Under, flash Top Mid si smoke Con (ramane lurk Con). Entry da molly Con, HE Short si impinge agresiv Catwalk spre Short. AWP da smoke Kitchen + flash-uri peste B. Lurk stinge molly deep B si da molly Car, iar Anchor da molly Bench si joaca de la geamuri."));
        mirageBShort.add(new RadarImage("Mirage Radar Overview", "/img/mirage.png"));
        mirageBShort.add(new UtilityItem("Underpass Molotov", "Molotov", 400));
        mirageBShort.add(new UtilityItem("Connector Smoke", "Smoke", 300));
        mirageBShort.add(new UtilityItem("Kitchen Smoke", "Smoke", 300));
        mirageBShort.add(new UtilityItem("Short HE Grenade", "HE Grenade", 300));
        mirageBShort.add(new UtilityItem("Car Molotov", "Molotov", 400));
        mirageBShort.add(new UtilityItem("Bench Molotov", "Molotov", 400));
        mirageBShort.add(new UtilityItem("B Apps Flashbang", "Flashbang", 200));
        mirageBShort.add(new ExecutionStep("Mid & Con Control", "Molly Under/Con, HE Short si smoke Con", 12));
        mirageBShort.add(new ExecutionStep("Short & Apps Crunch", "Smoke Kitchen, flash-uri B si intrare sincronizata Short + Apps", 11));

        Strategy mirageCtSetup = new Strategy("Standard Setup & Step 2 Protocol", "CT", "Full Buy");
        mirageCtSetup.add(new CalloutNote("Protocol", "Anchor da molly Ramp + flash Top Mid si joaca off-angle Palace. AWP tine Ramp de la Ticket. Lurk incepe Window (molly Cutii) apoi joaca Con/Jungle. Entry da flash Short si intra Ladder, Support joaca default B. La Step 2 (smoke Top Con), Lurk intra Con cu flash de la Anchor, AWP blocheaza Ramp si roteaza B, Entry + Support lupta Short."));
        mirageCtSetup.add(new RadarImage("Mirage Radar Overview", "/img/mirage.png"));
        mirageCtSetup.add(new UtilityItem("A Ramp Incendiary", "Incendiary", 500));
        mirageCtSetup.add(new UtilityItem("Mid Boxes Incendiary", "Incendiary", 500));
        mirageCtSetup.add(new UtilityItem("Top Mid Flashbang", "Flashbang", 200));
        mirageCtSetup.add(new UtilityItem("Short Flashbang", "Flashbang", 200));
        mirageCtSetup.add(new UtilityItem("A Ramp Defensive Smoke", "Smoke", 300));
        mirageCtSetup.add(new ExecutionStep("Early Map Control", "Molly Ramp/Cutii, flash Short si pozitionare pe zone", 14));
        mirageCtSetup.add(new ExecutionStep("Step 2 Re-aggro", "Flash in Con la finalul smoke-ului si fight sincronizat Short", 10));

        mirage.add(miragePistolA);
        mirage.add(mirageBShort);
        mirage.add(mirageCtSetup);

        CsMap ancient = new CsMap("Ancient", "Active Duty - Mid edge control, Donut splits & Cave fights");

        Strategy ancientPistol = new Strategy("Mid Rush to Heaven B Split", "T", "Pistol");
        ancientPistol.add(new CalloutNote("Split Plan", "Support da insta smoke + flash Mid la 1:49 apoi merge B pentru smoke Short si molly Long. Anchor asteapta in Cave. Entry, Lurk si AWP dau rush Mid; Entry da flash Donut si trece Red, iar Lurk si AWP urca instant Heaven pentru split B."));
        ancientPistol.add(new RadarImage("Ancient Radar Overview", "/img/ancient.png"));
        ancientPistol.add(new UtilityItem("Mid Insta Smoke", "Smoke", 300));
        ancientPistol.add(new UtilityItem("B Short Smoke", "Smoke", 300));
        ancientPistol.add(new UtilityItem("B Long Molotov", "Molotov", 400));
        ancientPistol.add(new UtilityItem("Mid Rush Flash", "Flashbang", 200));
        ancientPistol.add(new UtilityItem("Donut Flash", "Flashbang", 200));
        ancientPistol.add(new ExecutionStep("1:49 Mid Rush", "Insta smoke + flash Mid si urcare rapida in Heaven", 9));
        ancientPistol.add(new ExecutionStep("B Site Split", "Smoke Short, molly Long si intrare din Heaven + Cave", 12));

        Strategy ancientMidA = new Strategy("Mid Edge Control + A Donut Split", "T", "Full Buy");
        ancientMidA.add(new CalloutNote("Opening & Finisher", "Entry da molly Jungle + HE perete si joaca pe edge, Lurk da HE + flash peste zid. Anchor da smoke Donut + flash-uri apoi tine B Ramp, AWP da insta smoke + flash-uri si verifica A Main. Finisher: molly deep Red, control Donut, apoi molly Xbox + smoke CT si intrare A."));
        ancientMidA.add(new RadarImage("Ancient Radar Overview", "/img/ancient.png"));
        ancientMidA.add(new UtilityItem("Red Insta Smoke", "Smoke", 300));
        ancientMidA.add(new UtilityItem("Donut Smoke", "Smoke", 300));
        ancientMidA.add(new UtilityItem("CT Spawn Smoke", "Smoke", 300));
        ancientMidA.add(new UtilityItem("Jungle Molotov", "Molotov", 400));
        ancientMidA.add(new UtilityItem("Xbox Molotov", "Molotov", 400));
        ancientMidA.add(new UtilityItem("Mid Wall HE Grenade", "HE Grenade", 300));
        ancientMidA.add(new UtilityItem("Mid Support Flash", "Flashbang", 200));
        ancientMidA.add(new ExecutionStep("Mid Edge Opening", "Molly Jungle, HE perete si flash-uri din baza", 13));
        ancientMidA.add(new ExecutionStep("Donut Take", "Molly deep Red si ocupare Donut cu flash", 11));
        ancientMidA.add(new ExecutionStep("A Site Split", "Molly Xbox, smoke CT si iesire sincronizata Donut + A Main", 10));

        Strategy ancientCtDefault = new Strategy("Mid Default & Re-aggro Protocols", "CT", "Full Buy");
        ancientCtDefault.add(new CalloutNote("CT Protocols", "Entry da molly + flash Mid si sare Donut. Lurk da HE Mid apoi se asigura ca exista info pe B Ramp. Support joaca default Cave, Anchor da anti-rush Ramp si ia info Long. AWP da insta Elbow si tine A Main din Templu sau ajuta la re-aggro Mid cu boost in Heaven."));
        ancientCtDefault.add(new RadarImage("Ancient Radar Overview", "/img/ancient.png"));
        ancientCtDefault.add(new UtilityItem("Elbow Insta Smoke", "Smoke", 300));
        ancientCtDefault.add(new UtilityItem("Mid Incendiary", "Incendiary", 500));
        ancientCtDefault.add(new UtilityItem("B Ramp Incendiary", "Incendiary", 500));
        ancientCtDefault.add(new UtilityItem("Mid HE Grenade", "HE Grenade", 300));
        ancientCtDefault.add(new UtilityItem("Elbow Flashbang", "Flashbang", 200));
        ancientCtDefault.add(new ExecutionStep("Early Denial", "Insta Elbow, molly/HE Mid si anti-rush B Ramp", 12));
        ancientCtDefault.add(new ExecutionStep("Mid Re-aggro", "Clear Elbow cu AWP si boost Entry in Heaven pe timing", 14));

        ancient.add(ancientPistol);
        ancient.add(ancientMidA);
        ancient.add(ancientCtDefault);

        CsMap dust2 = new CsMap("Dust2", "Active Duty - Short control, Mid-to-B splits & Long fights");

        Strategy dust2PistolB = new Strategy("Mid-to-B Default Split", "T", "Pistol");
        dust2PistolB.add(new CalloutNote("Split Execution", "Support da smoke Xbox si smoke Mid-to-B din T Spawn apoi intra B din Tunel. Entry ocupa usor Lower si trece Porti cu pop-flash de la Anchor din Top Mid. Lurk si AWP fac peek din Tunel cu molly in spatele platformei cand pica smoke-ul Mid-to-B."));
        dust2PistolB.add(new RadarImage("Dust2 Radar Overview", "/img/dust2.png"));
        dust2PistolB.add(new UtilityItem("Xbox Smoke", "Smoke", 300));
        dust2PistolB.add(new UtilityItem("Mid-to-B Smoke", "Smoke", 300));
        dust2PistolB.add(new UtilityItem("Mid Doors Pop-Flash", "Flashbang", 200));
        dust2PistolB.add(new UtilityItem("B Platform Molotov", "Molotov", 400));
        dust2PistolB.add(new ExecutionStep("Xbox & Lower Take", "Smoke Xbox, info Suicide si control Lower", 11));
        dust2PistolB.add(new ExecutionStep("B Triple Peek", "Smoke Mid-to-B, flash Porti si intrare simultana Tunel + Mid", 10));

        Strategy dust2ShortPop = new Strategy("Short Pop Execute", "T", "Full Buy");
        dust2ShortPop.add(new CalloutNote("Short Crunch", "Dupa default pe Short (Entry molly Stairs + molly Donk, Support cover Catwalk), Anchor da flash de entry + molly deep Ramp. AWP da 2x flash entry + molly Goose. Entry da smoke Avangar si impinge pana in smoke, Support da flash spre Long pentru AWP-ul CT, Lurk tine spatele."));
        dust2ShortPop.add(new RadarImage("Dust2 Radar Overview", "/img/dust2.png"));
        dust2ShortPop.add(new UtilityItem("Avangar Smoke", "Smoke", 300));
        dust2ShortPop.add(new UtilityItem("Ramp Deep Molotov", "Molotov", 400));
        dust2ShortPop.add(new UtilityItem("Goose Molotov", "Molotov", 400));
        dust2ShortPop.add(new UtilityItem("Short Entry Flash 1", "Flashbang", 200));
        dust2ShortPop.add(new UtilityItem("Short Entry Flash 2", "Flashbang", 200));
        dust2ShortPop.add(new UtilityItem("Anti-AWP Long Flash", "Flashbang", 200));
        dust2ShortPop.add(new ExecutionStep("Short Default Control", "Clear Lower, molly Stairs/Donk si manipulare rotatie CT", 14));
        dust2ShortPop.add(new ExecutionStep("Short Pop & Plant", "Smoke Avangar, molly Ramp/Goose, flash Long si plant A", 11));

        Strategy dust2CtMid = new Strategy("Aggro Mid & Short Control", "CT", "Full Buy");
        dust2CtMid.add(new CalloutNote("CT Aggro Setup", "Lurk merge Short, da smoke si urca Top Mid la pozitia Donk pe timing. AWP da smoke Tunel Long, merge Short si tine Suicide/Lower. Entry da HE de cross, trece dreapta Porti si dubleaza Top Mid. Support da molly Blue la Long, Anchor blocheaza B cu molly + smoke si ajuta Porti."));
        dust2CtMid.add(new RadarImage("Dust2 Radar Overview", "/img/dust2.png"));
        dust2CtMid.add(new UtilityItem("Long Tunnel Smoke", "Smoke", 300));
        dust2CtMid.add(new UtilityItem("Short Smoke", "Smoke", 300));
        dust2CtMid.add(new UtilityItem("B Tunnel Smoke", "Smoke", 300));
        dust2CtMid.add(new UtilityItem("Cross HE Grenade", "HE Grenade", 300));
        dust2CtMid.add(new UtilityItem("Long Blue Incendiary", "Incendiary", 500));
        dust2CtMid.add(new UtilityItem("B Tunnel Incendiary", "Incendiary", 500));
        dust2CtMid.add(new ExecutionStep("Opening Cross & Long", "HE cross, molly Blue si blocare B cu molly + smoke", 10));
        dust2CtMid.add(new ExecutionStep("Top Mid Timing", "AWP Suicide/Lower si push sincronizat Donk + Xbox", 12));

        dust2.add(dust2PistolB);
        dust2.add(dust2ShortPop);
        dust2.add(dust2CtMid);

        CsMap inferno = new CsMap("Inferno", "Active Duty - Banana control, Arch splits & Late executes");

        Strategy infernoB = new Strategy("B Site Banana Execute", "T", "Full Buy");
        infernoB.add(new CalloutNote("Banana Control", "Entry si Support curata Half-Wall cu HE si Molotov la Car. Lurk tine Mid/Second Mid pentru rotatii, apoi Support + Anchor arunca smoke CT si Coffins, iar Entry + AWP imping site dupa molly Newbox."));
        infernoB.add(new RadarImage("Inferno Radar Overview", "/img/inferno.png"));
        infernoB.add(new UtilityItem("CT Spawn Smoke", "Smoke", 300));
        infernoB.add(new UtilityItem("Coffins Smoke", "Smoke", 300));
        infernoB.add(new UtilityItem("Newbox Molotov", "Molotov", 400));
        infernoB.add(new UtilityItem("Car HE Grenade", "HE Grenade", 300));
        infernoB.add(new UtilityItem("B Site Entry Flash", "Flashbang", 200));
        infernoB.add(new ExecutionStep("Banana Control", "Utility pe Car/Half-Wall si control complet pe Banana", 15));
        infernoB.add(new ExecutionStep("B Execute & Plant", "Smoke CT + Coffins, molotov Newbox si plant safe", 12));

        Strategy infernoASplit = new Strategy("A Site Arch & Apartments Split", "T", "Force Buy");
        infernoASplit.add(new CalloutNote("Split Plan", "3 jucatori iau Brackets si imping Short spre Boiler cu smoke Moto si Library. Lurk + Anchor pun presiune din Apartments cu molly Pit si flash peste Balcony sincronizat cu iesirea din Short."));
        infernoASplit.add(new RadarImage("Inferno Radar Overview", "/img/inferno.png"));
        infernoASplit.add(new UtilityItem("Moto Smoke", "Smoke", 300));
        infernoASplit.add(new UtilityItem("Library Smoke", "Smoke", 300));
        infernoASplit.add(new UtilityItem("Pit Molotov", "Molotov", 400));
        infernoASplit.add(new UtilityItem("Short Pop-Flash", "Flashbang", 200));
        infernoASplit.add(new ExecutionStep("Brackets & Apps Pressure", "Control Mid/Boiler si contact in Apartments", 13));
        infernoASplit.add(new ExecutionStep("A Site Crunch", "Smoke Moto + Library, molly Pit si intrare dubla Short + Balcony", 11));

        Strategy infernoCtBanana = new Strategy("Early Banana Take & Car Setup", "CT", "Full Buy");
        infernoCtBanana.add(new CalloutNote("CT Opening", "Anchor da incendiary deep Banana, Support + AWP arunca double HE la Logs si flash peste perete pentru control Car. Dupa preluarea Banana, AWP roteaza Arch iar Support ramane solo cu smoke defensiv la B."));
        infernoCtBanana.add(new RadarImage("Inferno Radar Overview", "/img/inferno.png"));
        infernoCtBanana.add(new UtilityItem("Deep Banana Incendiary", "Incendiary", 500));
        infernoCtBanana.add(new UtilityItem("Logs HE Grenade 1", "HE Grenade", 300));
        infernoCtBanana.add(new UtilityItem("Logs HE Grenade 2", "HE Grenade", 300));
        infernoCtBanana.add(new UtilityItem("Banana Car Smoke", "Smoke", 300));
        infernoCtBanana.add(new UtilityItem("Half-Wall Flashbang", "Flashbang", 200));
        infernoCtBanana.add(new ExecutionStep("Early Nade Stack", "Molly deep + double HE Logs pentru a opri rush-ul", 8));
        infernoCtBanana.add(new ExecutionStep("Car Control & Rotate", "Flash peek Car, smoke defensiv si rotatie AWP spre A", 12));

        inferno.add(infernoB);
        inferno.add(infernoASplit);
        inferno.add(infernoCtBanana);

        CsMap anubis = new CsMap("Anubis", "Active Duty - Canal control, Connector splits & B crunches");

        Strategy anubisA = new Strategy("A Main & Connector Split", "T", "Full Buy");
        anubisA.add(new CalloutNote("Water Control", "Entry si Support preiau Canal cu molly Connector si urca spre A. AWP tine Mid/Bridge pentru rotatii, iar Lurk + Anchor ies din A Main dupa smoke Heaven, smoke Camera si flash de entry."));
        anubisA.add(new RadarImage("Anubis Radar Overview", "/img/anubis.png"));
        anubisA.add(new UtilityItem("Heaven Smoke", "Smoke", 300));
        anubisA.add(new UtilityItem("Camera / Plateau Smoke", "Smoke", 300));
        anubisA.add(new UtilityItem("A Site Molotov", "Molotov", 400));
        anubisA.add(new UtilityItem("A Main Entry Flash", "Flashbang", 200));
        anubisA.add(new ExecutionStep("Canal & Mid Pressure", "Control Canal si urcare pe Connector", 13));
        anubisA.add(new ExecutionStep("A Execute", "Smoke Heaven + Camera, flash A Main si entry simultan", 11));

        Strategy anubisBPistol = new Strategy("Fast Canal to B Split", "T", "Pistol");
        anubisBPistol.add(new CalloutNote("Pistol Crunch", "Support arunca smoke E-Box si smoke Street din Canal. Entry + AWP ies prin Dark/Connector spre B, in timp ce Lurk + Anchor dau molly Pillar si intra din B Main."));
        anubisBPistol.add(new RadarImage("Anubis Radar Overview", "/img/anubis.png"));
        anubisBPistol.add(new UtilityItem("E-Box Smoke", "Smoke", 300));
        anubisBPistol.add(new UtilityItem("Street / Palace Smoke", "Smoke", 300));
        anubisBPistol.add(new UtilityItem("B Pillar Molotov", "Molotov", 400));
        anubisBPistol.add(new UtilityItem("Dark Pop-Flash", "Flashbang", 200));
        anubisBPistol.add(new ExecutionStep("Canal Drop", "Coborare rapida in Canal si pregatire smoke-uri B", 9));
        anubisBPistol.add(new ExecutionStep("B Split Entry", "Smoke E-Box + Street si intrare sincronizata Dark + B Main", 10));

        Strategy anubisCtCanal = new Strategy("Canal Aggression & Mid Crossfire", "CT", "Full Buy");
        anubisCtCanal.add(new CalloutNote("CT Control", "Entry arunca incendiary in Canal din Connector, Support da flash peste Dark si amandoi curata Water. AWP tine Mid de la Double Doors cu smoke defensiv, iar Anchor joaca solo A cu crossfire pe Plateau."));
        anubisCtCanal.add(new RadarImage("Anubis Radar Overview", "/img/anubis.png"));
        anubisCtCanal.add(new UtilityItem("Canal Incendiary", "Incendiary", 500));
        anubisCtCanal.add(new UtilityItem("Mid Bridge Smoke", "Smoke", 300));
        anubisCtCanal.add(new UtilityItem("Water HE Grenade", "HE Grenade", 300));
        anubisCtCanal.add(new UtilityItem("Connector Flashbang", "Flashbang", 200));
        anubisCtCanal.add(new ExecutionStep("Water Denial", "Incendiary Canal + HE si flash din Connector", 10));
        anubisCtCanal.add(new ExecutionStep("Mid & Site Lockdown", "Smoke Mid Bridge si crossfire pe Dark/Connector", 12));

        anubis.add(anubisA);
        anubis.add(anubisBPistol);
        anubis.add(anubisCtCanal);

        CsMap nuke = new CsMap("Nuke", "Active Duty - Outside smoke wall, Vent drops & Vertical control");

        Strategy nukeB = new Strategy("Outside Smoke Wall to Secret B", "T", "Full Buy");
        nukeB.add(new CalloutNote("Outside Wall", "Support si Lurk arunca 2 smoke-uri pe linie spre Garage/Main din T Spawn pentru a bloca AWP-ul CT. Entry + AWP + Anchor coboara rapid prin Secret, dau clear la Vents/Double Doors si planteaza B."));
        nukeB.add(new RadarImage("Nuke Radar Overview (Lower B)", "/img/nuke_lower.png"));
        nukeB.add(new UtilityItem("Outside Cross Smoke 1", "Smoke", 300));
        nukeB.add(new UtilityItem("Outside Cross Smoke 2", "Smoke", 300));
        nukeB.add(new UtilityItem("Secret Entry Flash", "Flashbang", 200));
        nukeB.add(new UtilityItem("Dark / Decon Molotov", "Molotov", 400));
        nukeB.add(new ExecutionStep("Smoke Wall Setup", "Aruncare smoke wall Outside din T Spawn", 10));
        nukeB.add(new ExecutionStep("Secret Drop & B Take", "Coborare Secret, clear Vents/Double Doors si plant B", 16));

        Strategy nukeAVent = new Strategy("Fast Squeaky Pop & Vent Drop", "T", "Force Buy");
        nukeAVent.add(new CalloutNote("Fast Upper/Lower", "Entry sparge usa la Squeaky cu HE, Support da molly Top Hut + flash prin geamul de pe Roof, iar AWP blocheaza Main cu smoke. 3 jucatori intra agresiv pe Vents spre B in timp ce 2 fac zgomot in Hut."));
        nukeAVent.add(new RadarImage("Nuke Radar Overview (Upper A)", "/img/nuke.png"));
        nukeAVent.add(new UtilityItem("Squeaky Door HE Grenade", "HE Grenade", 300));
        nukeAVent.add(new UtilityItem("Main Smoke", "Smoke", 300));
        nukeAVent.add(new UtilityItem("Top Hut Molotov", "Molotov", 400));
        nukeAVent.add(new UtilityItem("Roof Skylight Flash", "Flashbang", 200));
        nukeAVent.add(new ExecutionStep("Lobby & Roof Prep", "Pozitionare Hut/Squeaky si spargere geamuri Roof", 8));
        nukeAVent.add(new ExecutionStep("Pop & Vent Drop", "HE usa, flash A Site si coborare rapida prin Vents la B", 11));

        Strategy nukeCtOutside = new Strategy("Outside Control & Lobby Crunch", "CT", "Full Buy");
        nukeCtOutside.add(new CalloutNote("CT Outside Setup", "AWP tine Outside de la Garage, Entry joaca agresiv Red Box cu flash de la Support din Heaven. Anchor blocheaza Ramp cu incendiary + HE, iar Lurk asculta Lobby din Hut pentru a preveni rush-ul A."));
        nukeCtOutside.add(new RadarImage("Nuke Radar Overview (Upper A)", "/img/nuke.png"));
        nukeCtOutside.add(new UtilityItem("Ramp Incendiary", "Incendiary", 500));
        nukeCtOutside.add(new UtilityItem("Ramp HE Grenade", "HE Grenade", 300));
        nukeCtOutside.add(new UtilityItem("Outside Red Smoke", "Smoke", 300));
        nukeCtOutside.add(new UtilityItem("Heaven Support Flash", "Flashbang", 200));
        nukeCtOutside.add(new ExecutionStep("Early Info & Denial", "Molly/HE Ramp si flash pentru pozitionare Red Box", 10));
        nukeCtOutside.add(new ExecutionStep("Mid-Round Rotation", "AWP tine cross Secret, Support roteaza Heaven/Vents dupa info", 13));

        nuke.add(nukeB);
        nuke.add(nukeAVent);
        nuke.add(nukeCtOutside);

        CsMap overpass = new CsMap("Overpass", "Active Duty - Water control, Monster executes & Long splits");

        Strategy overpassB = new Strategy("B Site Monster & Short Execute", "T", "Full Buy");
        overpassB.add(new CalloutNote("Short Control", "Entry si Support curata Water si Short cu flash-uri, apoi arunca smoke Heaven si Bridge. Anchor + AWP ies sincronizat din Monster dupa molly Barrels si flash peste pipe."));
        overpassB.add(new RadarImage("Overpass Radar Overview", "/img/overpass.png"));
        overpassB.add(new UtilityItem("Heaven Smoke", "Smoke", 300));
        overpassB.add(new UtilityItem("Bridge Smoke", "Smoke", 300));
        overpassB.add(new UtilityItem("Barrels / Toxic Molotov", "Molotov", 400));
        overpassB.add(new UtilityItem("Monster Pop-Flash", "Flashbang", 200));
        overpassB.add(new ExecutionStep("Water & Short Control", "Preluare Short si pregatire Monster", 13));
        overpassB.add(new ExecutionStep("B Site Execute", "Smoke Heaven + Bridge, molotov Barrels si plant default", 12));

        Strategy overpassASplit = new Strategy("A Site Long & Bathrooms Split", "T", "Force Buy");
        overpassASplit.add(new CalloutNote("A Split", "Entry + Lurk preiau Bathrooms si curata Connector, in timp ce AWP + Anchor avanseaza Long. Support arunca smoke Bank + Truck si molly Dice pentru intrare simultana pe A."));
        overpassASplit.add(new RadarImage("Overpass Radar Overview", "/img/overpass.png"));
        overpassASplit.add(new UtilityItem("Bank Smoke", "Smoke", 300));
        overpassASplit.add(new UtilityItem("Truck Smoke", "Smoke", 300));
        overpassASplit.add(new UtilityItem("Dice Molotov", "Molotov", 400));
        overpassASplit.add(new UtilityItem("Bathrooms Pop-Flash", "Flashbang", 200));
        overpassASplit.add(new ExecutionStep("Fountain & Toilets Take", "Control Playground, Bathrooms si presiune Long", 14));
        overpassASplit.add(new ExecutionStep("A Site Execute", "Smoke Bank + Truck, molly Dice si intrare din ambele unghiuri", 11));

        Strategy overpassCtWater = new Strategy("Water Control & Monster Denial", "CT", "Full Buy");
        overpassCtWater.add(new CalloutNote("CT B Control", "Anchor arunca incendiary + HE deep in Monster, Support da flash peste Short si impinge Water cu Entry pentru control Connector. AWP tine Long/Bathrooms din A Site."));
        overpassCtWater.add(new RadarImage("Overpass Radar Overview", "/img/overpass.png"));
        overpassCtWater.add(new UtilityItem("Monster Incendiary", "Incendiary", 500));
        overpassCtWater.add(new UtilityItem("Monster HE Grenade", "HE Grenade", 300));
        overpassCtWater.add(new UtilityItem("Short Water Smoke", "Smoke", 300));
        overpassCtWater.add(new UtilityItem("Short Flashbang", "Flashbang", 200));
        overpassCtWater.add(new ExecutionStep("Monster Delay", "Incendiary + HE Monster pentru a opri rush-ul early", 8));
        overpassCtWater.add(new ExecutionStep("Water Take & Reset", "Flash peek Short/Water apoi retragere in crossfire pe B", 12));

        overpass.add(overpassB);
        overpass.add(overpassASplit);
        overpass.add(overpassCtWater);

        playbook.add(mirage);
        playbook.add(ancient);
        playbook.add(dust2);
        playbook.add(inferno);
        playbook.add(anubis);
        playbook.add(nuke);
        playbook.add(overpass);

        playbookRepository.save(playbook);
    }
}