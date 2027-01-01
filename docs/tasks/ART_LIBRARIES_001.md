# Lumenfalls visuelle stil og GitHub-biblioteker

## Opgave og afgrænsning

Brugeren spurgte “Hvilken art style har vi i dette spil og kan du finde nogle github repos med rigtige gode review, mange stars som du kan installere for at gøre vores spil bedre?”

Denne chat undersøger stil, popularitet, udviklererfaringer og praktisk anvendelighed. Vurder kandidater mod [den visuelle retning](../project/ART_DIRECTION.md), [grafikopgaven](GAME_ART_001.md), eksisterende billeder og koden i [spillet](../../index.html). Afprøv installation adskilt fra produktet. Bevar offlinebrug, WebView 60, reduceret bevægelse, batterisparetilstand, figurer, tilgængelighed, kamp og gemte spil. Ingen ny spilmekanik, migrering eller APK.

## Udgangspunkt og kontrol

- Main og origin/main e17eabb, Android 0.2.273. Særskilt arbejdsmappe på docs/art-libraries-001. Ændringer begrænset til denne opgave og [projektstatus](../PROJECT_STATE.md).
- Accept kræver en underbygget stilbeskrivelse, projekter med kilder, adskillelse af anmeldelser og stjerner, installationsresultater, begrænsninger og en prioriteret anbefaling.
- Undersøgelse gennemført med egen gennemgang. Kun dokumentation leveres. Ingen blokerende fund for undersøgelsen.

## Stil og den første forbedring

Jeg vil kalde stilen **malerisk 2D-fantasy med et himmelsk tema**. Månebelyste ruiner, dis og varme lyskilder giver landskaberne dybde. Enkle silhuetter og klare elementfarver gør de små Wisps genkendelige. Tynde guldrammer, stjerner og krystaller går igen på mørke indigoflader. Cinzel bruges til navne og Manrope til tal og betjening. Se [Rift](../qa/auto-wisp-light-001/rift-390.png), [Wisps](../qa/idle-return-001/cleanup/wisps-390.png), [Wisp Stories](https://github.com/xariib/Lumenfall/blob/e17eabb0be8a76692b13bbd2a2057e2369aa618b/docs/qa/quality-pass-002/390-story1.png) og [Ascend](../qa/ascension-choice-001/after320repeat.png). Billederne er gemte eksempler fra forskellige udgivelser. Farver, skrifter, regioner og figurer er kontrolleret i den aktuelle kode.

[The Glass Moth](../qa/quality-pass-001/release-320-warning.png) har en enkel, lilla SVG-silhuet mod en detaljeret, malet baggrund. I spillet bruger worldEnemy og wakeEnemy symbolet creature-templemoth til denne boss. En mulig første prøve er at tegne facetlinjer og en lys kant i vingerne og lade dem åbne ved det eksisterende femsekunders angrebsvindue. Bevar nedtællingen og en tydelig, statisk positur med bevægelse slået fra. Afgræns forsøget til Daily Boss, da symbolet deles med andre fjender. Ingen ændring af skadesberegning eller tid. Selve tegnearbejdet er nødvendigt uanset animationsbibliotek.

## Kandidater undersøgt 1. januar 2027

Stjerner er øjeblikstal fra GitHubs repos-API. Anmeldelser er selvstændige kilder og omfatter også ældre versioner. De to G2-grupper er små.

| Projekt og testet npm-version | GitHub-stjerner | Vurdering og anvendelse |
| --- | ---: | --- |
| [GSAP](https://github.com/greensock/GSAP) 3.15.1 | 33.562 | [G2, 4,7 af 5 fra 13](https://www.g2.com/products/greensock-animation-platform/reviews). Brugere fremhæver tidslinjer og SVG. Førstevalg til koordinerede bevægelser af vinger, krop og magi, hvis eksisterende CSS bliver svær at styre. [Egen standardlicens](https://gsap.com/community/standard-license/). |
| [Playwright](https://github.com/microsoft/playwright) 1.66.1 | 104.144 | [G2, 4,8 af 5 fra 15](https://vendor.g2.com/vendors/playwright/playwright). Kan supplere de eksisterende Chromium-test med ensartede skærmbilleder af figurer i faste tilstande. Apache-2.0. |
| [Sharp](https://github.com/lovell/sharp) 0.35.6 | 32.978 | [Positive erfaringer fra udviklere](https://www.reddit.com/r/node/comments/eajnxi) med billedskalering. Kan bruges under produktion til at kontrollere størrelser og beskæring af WebP-billeder. Apache-2.0. |
| [Anime.js](https://github.com/juliangarnier/anime) 5.1.0 | 76.838 | [Udviklerkommentarer om tidligere udgaver](https://news.ycombinator.com/item?id=43570533). MIT. Fravalg i denne form på grund af WebView 60. |

## Kontrol og beslutning

- PR 63, 92 og 95 berører også projektstatus. Kun et selvstændigt afsnit tilføjes efter den aktuelle udgivelse. Ingen ændring af andre opgaver eller den oprindelige mappes lokale bilag. Arbejdsgange for pull requests og særlige grene er gennemgået. En dokumentationsopdatering på main starter ingen APK.
- Første kontekstkontrol manglede arkivindgange i den afgrænsede arbejdsmappe. Efter udtjekning af de samme sporede filer som i hovedmappen bestod kontrollen på Node 24.24.0 med 29 indgange. Arkiverne er uændrede.
- Midlertidig installation uden for projektet med npm 12.2.3 og de fire præcise versioner ovenfor, --ignore-scripts og --save-exact. npm audit rapporterede 0 kendte sårbarheder i testmappen. Sharp afkodede alle 31 WebP-billeder direkte i branding/art, 4.423.108 bytes i alt. Ingen billeder er omskrevet.
- Playwright og Chromium 159.0.8154.112 med netværket slået fra viste det isolerede SVG-symbol ved 320, 390 og 430 px skærmbredde. Begge biblioteker gav forventet opacitet 0,50, 0,75 og 1,00 ved start, midte og slutning i en 500 ms test. Sharp kontrollerede, at figuren var synlig på de seks skærmbilleder. Testen omfattede indlæsning og styring af SVG. Vingebevægelse og gameplay er endnu uprøvet.
- Acorn 8.19.2 med ES2017 accepterede gsap.min.js (73.357 bytes). anime.umd.min.js (131.263 bytes) fejlede ved object spread og indeholder desuden [optional chaining, som kræver Chrome 80](https://v8.dev/features/optional-chaining). Et syntakstjek alene påviser ikke kompatibilitet med WebView 60.
- Behold spillet uændret. Overvej først en isoleret sammenligning af CSS og GSAP på Glass Moth. En senere integration kræver kontrol af læsbarhed, reduceret bevægelse, batterisparetilstand og målinger på målplatformen. Næste gameplaytest foregår på ChatGPT Sites. Ingen spiltest, emulator, fysisk telefon eller uafhængig gennemgang indgik i denne undersøgelse.
- Dokumentkontrol med node scripts/codex/check_context.cjs --task docs/tasks/ART_LIBRARIES_001.md bestod med 29 indgange og 235 lokale links. Git diff --check og egen gennemgang af begge dokumenter bestod. Wisp Stories henviser til billedet på den præcise revision, så dokumentet fungerer i den afgrænsede arbejdsmappe.
