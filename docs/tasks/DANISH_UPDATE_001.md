# Dansk i projektet og opdatering i Android-appen

1. januar 2027. Brugeren ønsker at kunne arbejde på dansk i Lumenfall og opdatere spillet inde fra appen. Én ejer følger opgaven til integration. Fjern kravet om engelsk fra de aktive instruktioner, også ved kontogendannelse. Bevar arkiver, spillets tekster og den [officielle udgivelsesprocedure](OFFICIAL_IN_GAME_FEED_001.md).

Udgangspunktet er main 583a25ce4aa756311b3a0d7f40bb7bc3406b945b og [Android 0.2.269](QUALITY_PASS_001.md). Arbejdsgren docs/danish-update-001. PR 63, 92 og 95 berører ingen af de tre sproginstruktioner. Eksisterende .codex-attachments er urørt. Node 24.24.0 bestod den indledende kontekstkontrol og testen af opdateringsfunktionen.

Accept kræver, at ingen aktiv instruktion kræver engelsk, og at den stabile kanal leverer en verificeret APK, som den eksisterende Android-app kan hente. Kontrollér en nyere version og en allerede opdateret installation. Gennemgå ændringerne og gentag kontrollerne på main.

## Resultat

Kravet om engelsk er fjernet fra [AGENTS.md](../../AGENTS.md), [projektinstruktionerne](../../PROJECT_INSTRUCTIONS.txt) og [startteksten til en ny konto](../project/ACCOUNT_RECOVERY.md). Begge sprog kan bruges. Projektstatus og denne opgave registrerer brugerens beslutning. Ingen ændring af spil, gemte data, udgivelsesregler eller arkiver.

Den officielle APK søger efter en nyere version efter indlæsning. Manuelt valg i Android-appen er **Settings → App updates → Check for updates**. Ved en nyere version vælger spilleren **Download & install** og godkender i Android. En allerede hentet og verificeret fil viser **Install update**. Ved samme version vises **You are up to date.** Sites har ikke Androids installationsfunktion.

Den 1. januar blev [0.2.269](https://github.com/xariib/Lumenfall/releases/tag/android-1000269) hentet igen fra den offentlige kanal. Android build tools 35.0.0 bekræftede com.lumenfall.app, kode 1000269 og den etablerede signatur. SHA-256 e36c848346a3d270cc8bfc65b75b4e30f7126b23f3e47e596bacf5612bcc8abc og alle 78 spilfiler stemte. [Den tidligere Android-test](../qa/quality-pass-001/delivery.json) viste, at begge gemte spil og købt fremgang blev bevaret fra 0.2.268 til 0.2.269. Ingen ny installation på brugerens telefon.

Node 24.24.0 og JDK 21.0.8 bestod app-update-policy, app-update-operation, app-updates og de negative kontroller. app-update-browser bestod med Chrome 159.0.8154.112 ved 320 og 390 px, herunder 200 % tekst og simuleret Android-grænseflade. Ti manglende bilag til det oprindelige checkpoint blev hentet og verificeret mod Git. Kontekstkontrol af begge opgaver, søgning i aktive instruktioner og egen gennemgang af ændringerne bestod. Ingen fejl krævede en ny APK. Næste spiludgivelse følger den eksisterende procedure.
