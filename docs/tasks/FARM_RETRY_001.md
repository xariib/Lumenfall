# FARM_RETRY_001 · Fra Farm tilbage til Push

Udgivet 2027-01-01 som 0.2.272. Brugeren ønsker den mest værdifulde fortsatte forbedring, fuld test og signeret in-game udgivelse. Én ejer på feature/farm-retry-001.

## Baseline
Main 27565fed2be3465ee6aedbe9ac294b33973420ed, udgivet 0.2.271 fra 290265888a3a79f8506890b6aadd4dd8dde45768. Kun lokale .codex-attachments, urørt. Åbne PR 95, 92, 63 har overlap i kilde, status eller CI. Ingen samtidige integrationer planlagt. Node 24.24.0, offline-recap-clarity og rift-review grønne. Privat Sites v69, custom revision 1, kilde 95216b3dad017d68e7fd357450f82abeaa800022, HTML 76a9add5959e6f32f6a5d2244cd147f49e8b67bc0fb3250cfaf3928cee2752a0 matcher.

[Spillerforløb](../project/LONG_JOURNEY.md) viser Farm 9 efter 24 timer og stor effekt af Ember før nyt forsøg på Rift 10. Farm viser gemt mål og skift af tilstand. Returteksten kan forklare en ny tilbagetrækning, men ved fortsat Farm mangler sammenhængen mellem næste køb og den gemte modstander.

## Accept og delopgaver
- Gengiv på disposable Sites-kilde, forklar gemt mål, styrke og hvornår et nyt forsøg er relevant. Skeln mellem Auto og Stay samt usikkerhed.
- Sammenlign aktive Wisps, vis næste pris og virkning uden at købe, giv adgang til Wisps og bevar Push, fokus og knapper.
- Regression for faktiske køb, prognose og offlineadfærd, små og store mobilvisninger, begge saves. Uændrede regler, belønninger, priser, automation og køb.
- Sammenlign Sites før og efter, gennemgå diff og kør CI på PR og integreret hovedversion. Følg [officiel procedure](OFFICIAL_IN_GAME_FEED_001.md), verificér offentlig APK, feed og identitet. Dokumentér manglende direkte telefon-, WebView 60-, TalkBack- og mennesketest.

## Fremdrift
Grundlag, baseline, implementering og målinger gennemført.

## Kandidat
HTML 5e7a04871564dea73ce8e793bcb7a172a6dea7dd15ef71acf87bb90fb3a7506e. Den private testside er opdateret fra v69 til v70, kilde a7c9ae00c3602066e116ffc75dce0362e3b1b230, deployment appgdep_6b37573ec280819183de8ff9d58101ca, custom revision 1 uændret. [Før og efter](../qa/farm-retry-001/preview.json) i isolerede Chrome 159-profiler på Sites-kilden med to midlertidige saves. Ved 320, 390 og 430 px manglede målet helt ved et nyt besøg i Farm. Nu går vejen via Review next fight til View Ember, et manuelt køb, tilbage til Rift og Push. Ingen vandret rulning eller browserfejl. Ingen data læst fra brugernes spil.

index.html genbruger den faktiske Auto Farm-vurdering, viser skade, heling og prisen på en ekstra Empower for hvert aktivt medlem. Ved almindelig bossregeneration beregnes også første mulige forsøg inden for ti køb med samme hold. Tallet er et skøn, ingen sejrsgaranti. Forge og helingscyklusser beholder deres egne vurderinger. Automatiske niveauændringer genberegner prognosen og bevarer fokus. Prisfarver følger ressourcerne. Daglige belønninger og afbrudte eventyr har forrang. Alle køb går gennem eksisterende kontroller. Ingen nye savefelter eller ændrede belønninger.

To eksisterende offline-recap-clarity tests udvidet. 81 motor- og 165 mobilkontroller bestod inkl. tastatur, 200 % tekst og reduceret bevægelse. Ember 1 til 6 kostede 72 Lumen i fem faktiske køb, Auto ventede til 6 og Stay beholdt valgt Rift. Lokal validering bestod inkl. long-journey --verify, WebView 60-kontrakt, progression-pacing, rift-enemy-light-types, app-updates, rollback, mobile-feedback, audit og negative kontroller. Manglende lokal historisk fixture i sparse checkout hentet fra Git uden at ændre arkiverne. offline-swift-current-golden.json har kun nyt kildehash, alle fire faser og oracle uændret. Egen gennemgang af diff og screenshots. Næste skridt er PR, integreret CI og Android-udgivelse.

## Udgivelse 1. januar 2027
[PR 138](https://github.com/xariib/Lumenfall/pull/138) fra 2c27ef84d2b6b35758a9778bd89adbefcf0d743b bestod 21 job. To betingede Prism-job blev sprunget over. Integreret som 54443e8aabb9bac9ba4de6884583819e8015e3df med identisk træ. Alle ni påkrævede workflows og scripts/ci/release-ci-gate.cjs bestod på main. 30 lokale kørsler bestod igen. En frisk profil efter 24 timers simuleret fravær fik 12 timers kamp, Farm 9 og Push 10. Fem Ember-køb løftede vist skade fra 1,8 til 11,3 mod 10,8 heling i sekundet. Spilleren kunne genoptage Push.

[Android-job](https://github.com/xariib/Lumenfall/actions/runs/53110349419) og [officiel udgivelse](https://github.com/xariib/Lumenfall/releases/tag/android-1000272) bestod. Anonym hentning via releases/latest bekræftede com.lumenfall.app 0.2.272 (1000272), 16.826.099 bytes, SHA-256 c341f52fb626659d0060c654140e4a7f18a9d4bb77225f5fba796e5b03fc564f. Etableret certifikat A91CBF3427D2CEB1CDBE07E5225F17D471B1829E52F7AB66497E754975AD3E21 og 83 filer verificeret med aapt, apksigner og projektets kontrol af APK-indhold. Installeret over 0.2.271 i automatiseret Android-test med samme UID, to uændrede saves, betalt forskning og Ember-raritet. Manipuleret download afvist, afbrydelse, afvist tilladelse og genstart kontrolleret. [Testbeviser](../qa/farm-retry-001/delivery.json).

Påkrævet udgivelsesaccept gennemført. Direkte observation på fysisk telefon, TalkBack, præcis WebView 60 og menneskelig lyst til at vende tilbage er fortsat åbne. Ved adgang til telefon og deltagere følges en hel retur fra Farm med skærmlæser og observation af om spilleren selv finder næste køb. Separat observation ved push var en generel GitHub-advarsel om 215 afhængighedsfund på standardgrenen. Udgivelsens egen afhængighedskontrol fandt 0. Afklar omfanget separat.
