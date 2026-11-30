# GitHub-Veröffentlichung — Vorbereitung

**Nichts wird automatisch hochgeladen.** Diese Datei beschreibt den
Release und die Befehle, die du nach der Prüfung selbst ausführst.

---

## 1. Repository

- Vorschlag Name: `dark-savior-deutsch`
- Sichtbarkeit: öffentlich (nur Quelltext + Anleitung, keine Images)
- Branch: `main`
- Tag: `v1.0`

## 2. Was ins Repository gehört

Enthalten (getrackt):

```
README.md
.gitignore
_tools/            Build-Werkzeuge + Patcher (Node.js/Python)
_project/          Technische Notizen/Chronik
_dist/ANLEITUNG.txt
_dist/sha1_checkliste.txt
_dist/ds_deutsch_patcher.py
_dist/ds_deutsch_patcher_gui.py
_dist/ds_logo.ico, ds_logo_64.png, ds_logo_256.png, freakitout_logo.png
```

Ausgeschlossen (`.gitignore`):

```
Original_CD*/  Deutsch_Patch/  *_test*/  *.bin *.cue *.iso *.img *.chk
_work/  __pycache__/
_dist/*.exe   (Release-Asset)
_dist/*.dsp   (Release-Asset, enthält übersetzte Textbytes)
```

## 3. Release-Assets (zum Hochladen)

| Datei | Größe | SHA-256 |
|---|---|---|
| `DS_Deutsch_Patcher.exe` | 12.504.009 B | `95C9F3DF3D17DEFE544FBA9A2A181A4ACC2339EE8CD91A15D317B8CE28EB992F` |
| `ds_deutsch_patch.dsp` | 97.118 B | `7FBD9B5971DCCEB04DDD7A693F81259DDC7C6CA407479EF6D74C1CD856C3386A` |

Die EXE enthält Patch, Anleitung und Icon bereits; die `.dsp` liegt für
Transparenz und die CLI-Variante bei.

## 4. Release-Text (zum Einfügen)

**Titel**

```
Dark Savior — Deutsche Fassung 1.0 (PAL/EU)
```

**Beschreibung**

```markdown
Deutsche Textfassung von **Dark Savior** (Sega Saturn, PAL/EU).

## Enthalten
- Alle **2.816 Dialoge** übersetzt (Round-Trip byte-exakt geprüft)
- **Item-Buch (DATA-Seite):** 228 Einträge (Namen, Beschreibungen, Ausrüstung)
- **Speicher-/Datei-Menü:** 60 Einträge (Start, Entf., NEUE DATEN, Ortsnamen)
- Echte Umlaute (ä ö ü ß Ä Ö Ü) in Dialogen und Buch, inkl. Breitentabellen
- QA: 0 Abweichungen bei der Satzzeichen-Prüfung

## Installation
1. Eigene PAL/EU-Disc als rohes BIN/CUE auslesen (2352 Bytes/Sektor).
2. `DS_Deutsch_Patcher.exe` starten.
3. Disc-Ordner wählen → „Nur prüfen“ → „Patch anwenden“.
4. Neue `.cue` im Emulator öffnen. Track 2 bleibt der originale EU-Audio-Track.

Der Patcher schreibt nur in eigene Abbilder. Es werden **keine
Disc-Images** verteilt.

## Prüfsummen (Track 1)
- Original (PAL/EU): `f620789ddec4023d24cf6f4f63072d847ab1e87b`
- Deutsch: `ee4b781c74959b4ba452fea5efcc007ef39b16f5`

Patch-Datei: 65 Regionen, 110.006 Bytes (0,097 % der Disc), je Block CRC32.

## Hinweis
Im Speichermenü steht bewusst „Entf.“ statt „Löschen“: Die dort genutzte
Schrift liegt nicht auf der Disc (Laufzeit-/BIOS-Font). Alle übrigen
Texte nutzen echte Umlaute.

## Rechtliches
Privates Fan-Projekt ohne Verbindung zu SEGA. Nur für den privaten
Gebrauch mit der eigenen, legal erworbenen Kopie. Keine Weitergabe von
Original- oder gepatchten Disc-Images. *Dark Savior* und alle Marken
gehören SEGA.
```

## 5. Befehle nach der Prüfung

```powershell
cd "C:\Users\FreakItOut\Documents\Dark Savior Übersetzung"

# 1) Repository lokal anlegen und committen
git init -b main
git add .
git status                # letzte Kontrolle: keine .bin/.exe/.dsp/_work
git commit -m "Dark Savior: deutsche Fan-Übersetzung (Patcher + Quellen)"

# 2) GitHub-Repo anlegen und pushen (gh muss angemeldet sein)
gh auth status
gh repo create dark-savior-deutsch --public --source . --remote origin --push

# 3) Release anlegen und Assets hochladen
gh release create v1.0 `
  "_dist\DS_Deutsch_Patcher.exe" `
  "_dist\ds_deutsch_patch.dsp" `
  --title "Dark Savior - Deutsche Fassung 1.0 (PAL/EU)" `
  --notes-file "_project\GITHUB_RELEASE_NOTES.md"
```

## 6. Prüfliste vor dem Push

- [ ] `git status` zeigt **keine** `.bin`, `.cue`, `.exe`, `.dsp`, `_work/`
- [ ] `_dist/DS_Deutsch_Patcher.exe` und `_dist/ds_deutsch_patch.dsp` sind
      nur als Release-Assets vorgesehen (nicht im Repo)
- [ ] README/ANLEITUNG gelesen (Umlaute, Rechtschreibung)
- [ ] Prüfsummen in `_dist/sha1_checkliste.txt` stimmen mit dem Build
- [ ] Eigenen Testlauf mit frisch gebooteter Disc gemacht
- [ ] Repo-Beschreibung auf GitHub gesetzt:
      „Deutsche Fan-Übersetzung von Dark Savior (Sega Saturn, PAL/EU) –
      Patcher für eigene Disc-Abbilder“
- [ ] Themen/Topics: `sega-saturn`, `fan-translation`, `german`, `dark-savior`
