# Varvstabben

Ett svenskt mobilspel om två tejpbitar och ett dåligt beslut.

Spela: https://zagonxx.github.io/Varvstabben/

## v0.1.12

- Ny appikon med den bekymrade båtbyggaren, gul hjälm och två tejppilar. PNG-ikoner för hemskärmen, manifestet och webbläsarfliken.
- Lappen på startbilden lyder ”Det började med två tejpbitar…”. Hänvisningen till arbetsledningen är borttagen.
- Den sparade appens starthöjd beräknas från telefonens skärmhöjd när iOS rapporterar ett kortare visningsområde. Vanlig webbläsarvy följer den synliga höjden.
- Startbilden förankras i skärmens överkant och fyller den stora visningshöjden. Den tidigare negativa förskjutningen av startvyn är borttagen för att undvika ett tomt område längst ned.
- Startillustrationen är omarbetad till ett högt mobilformat som fyller skärmen utan suddiga band. STARTA-knappens tryckyta skalar tillsammans med bilden.
- Ny borstad aluminium, försänkt lucka, tejpskuggor och illustrerad slutskärm.
- STARTA-skylten sjunker ned och mörknar vid tryck. Spelet öppnas efter en kort animation och dubbeltryck skyddas.
- Baljan innehåller nu ett batteri på en bottenbricka och ett horisontellt metallrör. Propellerillustrationen är borttagen.
- Större rektangulär lucka med 28 hål: åtta längs varje långsida och sex längs varje kortsida. Tejparna följer ramen och sprickan ligger mellan tejpen och hålet.
- Mobilvyn ryms utan sidrullning. Kompakt layout på mindre skärmar och stöd för minskad rörelse.
- Poäng, rekord, återkoppling och skydd mot dubbeltryck.
- Uppdateringsrutan visas automatiskt högst en gång per ny version. Både visad, uppskjuten och accepterad uppdatering sparas. Pågående spel avbryts inte. Versionsmärket på startsidan kan användas för en manuell kontroll. Uppdateringsknappen godtar även en ännu nyare färdigpublicerad version.

## Utveckling

Statisk HTML med illustrationer, inbyggd SVG, CSS och JavaScript. Inga externa paket, typsnitt, bildanrop eller byggsteg.

Kör logiktesterna från projektroten:

```sh
node tests/game.cjs
```

GitHub Pages publicerar `main`. Vid release ska `VERSION` i `index.html`, de synliga versionsnumren och `version.json` uppdateras tillsammans. Den gamla service workern avregistreras och cachar med prefixet `varvstabben-` rensas; appen skapar ingen ny offlinecache.
