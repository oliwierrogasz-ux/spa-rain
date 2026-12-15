# Spa Rain — uruchomienie lokalne

Wymagania: Node.js 18+ i internet przy pierwszej konfiguracji.

## 1. Instalacja i zasoby (automatycznie)
    npm install
    npm run setup      # = npm run assets (HDRI + tekstury Poly Haven, CC0) + npm run track (tor Spa z OSM)

Jeżeli skrypt zgłosi błąd "brak zasobu", wejdź na polyhaven.com/textures, znajdź asfalt/trawę
i podmień ID w `scripts/download-assets.mjs` (tablica TEXTURES).

## 2. Bolid ze Sketchfab (ręcznie, wymaga konta)
1. Zaloguj się (darmowe konto) na sketchfab.com.
2. Otwórz jeden z modeli (licencja CC BY):
   - https://sketchfab.com/3d-models/2026-audi-r26-32bf228264b047669b100b0f1b8769ac
   - https://sketchfab.com/3d-models/2026-redbull-rb22-0a3d24a58e0549d591a5a48c22eec383
3. Przycisk **Download 3D model** → format **glTF** (plik .zip z .gltf, bin i teksturami)
   lub **glb**, jeśli jest dostępny. Jeśli nie ma przycisku, autor wyłączył pobieranie — użyj drugiego modelu.
4. Rozpakuj. Zapisz jako `public/models/f1car.glb`
   (przy .gltf: skopiuj cały folder do `public/models/`, i w `src/vehicle/car.config.json` ustaw `"model": "/models/NAZWA/scene.gltf"`).
5. Uzupełnij atrybucję autora w README (wymóg CC BY).

## 3. Start
    npm run dev
Sterowanie: W/S gaz/hamulec, A/D skręt, C zmiana kamery.

## Kalibracja modelu auta (po pierwszym uruchomieniu)
Konsola przeglądarki (F12) wypisze rozpoznane koła. Jeśli auto jedzie bokiem lub tyłem, zmień
`yawOffsetDeg` w `src/vehicle/car.config.json` (90, 180, -90). Jeśli koła się nie kręcą, popraw `wheelNamePattern`.

## Mapa drogowa (architektura gotowa na rozbudowę)
- `src/race/` (do dodania): AI po osi toru `track.points`, start, linia mety, pozycje
- Barierki, trybuny, las: instancing z modeli CC0 wzdłuż osi toru (Track.js)
- SSR/odbicia planarne, rozpryski i mgła wodna za autem: cząsteczki w `src/world/`
- Kolejne tory: nowy `public/track/<nazwa>.json` + wybór w menu
