# Ekspeditioner og hjemkomst

**Status** · Udgivet og verificeret som [Android 0.2.271](https://github.com/xariib/Lumenfall/releases/tag/android-1000271). [Dokumentation](../qa/expedition-planning-001/delivery.json). Fysisk test og observationer fra deltagere står åbne.

1. januar 2027 · åben opfølgning på [spillerrejsen](QUALITY_PASS_002.md). Målet er bedre valg før afgang og mindre gentagelse efter fravær. Ejer er denne chat. Main 5fe42a5, Android 0.2.270, HTML e8dc3820cc555dec658a9a5ca8110939ff079b77cd0761636e94f1ffcc040fbd. Privat Sites v68 fra f2aafebc, custom revision 1. Intet ændret lokalt før start bortset fra eksisterende .codex-attachments. Arbejdet er isoleret på feature/expedition-planning-001. PR 95 berører index.html og status, PR 63 også CI og PR 92 status. Ingen sammenblanding.

Udgangspunktet bestod adventures, goals-rewards og illustrated-journey med Node 24.24.0. Sidste forslag i goalStep kan nævne Ancient Sanctuary, men visitAdventure vælger første ledige rute. Valg af hold viser kun den aktuelle indtjening. To eller tre hjemvendte hold skal hentes enkeltvis. Kun emulator tilsluttet via ADB.

Accept kræver korrekt mål og rute, sammenlignelige forslag med reelt afrundet udbytte, frit holdvalg, ingen automatisk afsendelse og samlet indløsning uden dobbeltbetaling. Bevar journal, mål, priser, samme betalingsberegning, begge saves, købt fremgang, enkeltknapper og genudsendelse. Test ved skrivefejl, hurtige gentagelser, lange pauser og weekend. Sammenlign i private Sites-kilder med midlertidigt lager. Kontrollér fokus og små skærme. Gennemgå diff, kør CI på PR og main og følg [udgivelsesproceduren](OFFICIAL_IN_GAME_FEED_001.md). Næste trin er at gengive fejl og implementere rettelsen.

## Spiltest og rettelser

[Før og efter](../qa/expedition-planning-001/browser.json) med midlertidige touch-profiler af Sites-kilderne i Chrome 159 ved 320, 390 og 430 px. Alle tre åbnede [den forkerte rute](../qa/expedition-planning-001/base-390-route.png) på v68. På [privat Sites v69](https://lumenfall-gameplay-test.xarib.chatgpt.site/adventures/?v=95216b3d) åbnede alle Ancient Sanctuary. Kilde 95216b3dad017d68e7fd357450f82abeaa800022 og deployment verificeret via Sites MCP. Adgang fortsat custom revision 1. HTML 76a9add5959e6f32f6a5d2244cd147f49e8b67bc0fb3250cfaf3928cee2752a0.

I index.html vælger uafsluttede mål en relevant ledig rute. Hver Wisp viser bidraget til holdets bonus. [Holdforslaget](../qa/expedition-planning-001/verified-390-plan.png) gav i testeksemplet 9 Sparks med to Wisps mod 7 med én. Afrunding gør den tredje overflødig her. [Fortryd](../qa/expedition-planning-001/verified-320-prepared.png) bevarede tastaturfokus og genskabte valget uden afgang. [To hjemvendte hold](../qa/expedition-planning-001/verified-430-return.png) blev indløst med [én kvittering](../qa/expedition-planning-001/verified-390-receipt.png) for 7 Sparks og 140 Shards. Tredje hold fortsatte uændret. Ingen vandret overflow eller sidefejl. Se [vejledningen](../project/ADVENTURES.md).

Specialistreview fandt en usikker heltalssum ved importerede saldi nær Number.MAX_SAFE_INTEGER. Enkeltvis og samlet indløsning afviser nu en sådan betaling uden at fjerne turene. Den udvidede tests/behavioral/adventures.cjs sammenligner alle lovlige hold på fem ruter og tester travle Wisps, fortrydelse, én samlet lagring, gentagelser, gamle knapper, importerede saldi, 90 dages pause, weekenden, gendannelse, journal og samme slutresultat som enkeltbetalinger. Ingen nye savefelter eller ændrede satser. Offline-referencen ændrede kun kildehash. Alle fire faser og referencegrundlaget stemte.

Lokal kontrol bestod inkl. kildevalidering, mål, køb, hjemkomst, langtidsmålinger, WebView-simulering, 427 spilkontroller, 14 tilbagerulningskontroller, 42 mobilprofiler og 129 kontroller af offlinevisningen. Diff gennemgået af ejeren. Næste trin er PR, integrationskontroller og signeret udgivelse.

## Integration og udgivelse

[PR 137](https://github.com/xariib/Lumenfall/pull/137) fra 215bf169fac020c1c144162dc6ded245ff2fcd81 blev integreret som [290265888a3a79f8506890b6aadd4dd8dde45768](https://github.com/xariib/Lumenfall/commit/290265888a3a79f8506890b6aadd4dd8dde45768). Identiske Git-træer. 21 PR-job bestod og to betingede Prism-job blev sprunget over. Alle ni krævede arbejdsgange på integrationscommitten, release-ci-gate.cjs og de lokale kontroller bestod. De fire faser i offline-swift-current-golden er uændrede.

Første forsøg på [Wisp-listen](https://github.com/xariib/Lumenfall/actions/runs/53069567927/attempts/1), [Lab](https://github.com/xariib/Lumenfall/actions/runs/53069568008/attempts/1) og [købsvisningen på main](https://github.com/xariib/Lumenfall/actions/runs/53072533395/attempts/1) ramte tidsgrænsen under Browser.getVersion før første kontrol. Lokale gentagelser bestod med 61, 1.182 og 520 kontroller. Genkørsler i GitHub bestod med samme kode, tests og grænser.

[Den officielle Android-kørsel](https://github.com/xariib/Lumenfall/actions/runs/53074914329) leverede com.lumenfall.app 0.2.271, kode 1000271. Ved anonym hentning af den stabile kanal matchede APK på 16.824.486 byte SHA-256 48e66c9fb419266c020c5e7e3258d33ab3dde843ca07d8a0ec9f037c380574aa og etableret signatur A91CBF3427D2CEB1CDBE07E5225F17D471B1829E52F7AB66497E754975AD3E21. Alle 83 pakkede spilfiler matchede integrationen. Produktionsaudit gav nul fund.

Testen af den indbyggede opdatering fra 0.2.270 beholdt UID 10145, oprindelse og begge gemte kopier med betalt forskning 4 og Ember-sjældenhed 5 i hver. Tests for afbrudt download, afvist tilladelse, afbrudt installation, genstart, ændret APK og godkendt installation bestod. Ældre Comet-rettigheder var bevaret. Android 12-kontrollen brugte WebView 91.0.4472.114.

Ingen resterende udgivelseskontrol. Fortsæt [den fysiske spiltest](../qa/quality-pass-002/PLAYTEST.md) ved adgang til deltagere og en testtelefon. Medtag valg af besætning, fortrydelse og afhentning af to hold med TalkBack. Fysisk energiforbrug, præcis WebView 60 og spillernes lyst til at vende tilbage er fortsat uverificeret.
