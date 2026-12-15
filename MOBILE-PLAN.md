# Spa Rain — plan i poprawki pod iPhone

## Co zostało zmienione w tej wersji
- Dodano preset `MOBILE`: ograniczony pixel ratio, cienie 1024, bez GTAO i bloom, 4500 smug deszczu.
- Dodano dotykowe przyciski skrętu, gazu, hamulca i zmiany kamery.
- Dodano obsługę bezpiecznych marginesów ekranu iPhone'a, orientacji oraz wysokości `100dvh`.
- Serwer Vite i podgląd nasłuchują na `0.0.0.0`, aby iPhone mógł otworzyć grę przez lokalną sieć Wi-Fi.
- iPhone automatycznie wybiera preset MOBILE.

## Ważne ograniczenie
Projekt Vite nie uruchamia się natywnie w aplikacji Pliki ani przez otwarcie `index.html` na iPhonie. Do instalacji zależności i budowania projektu potrzebny jest komputer albo środowisko developerskie w chmurze. iPhone uruchamia gotową stronę w Safari.

## Test lokalny na iPhonie przez Wi-Fi
1. Na komputerze zainstaluj Node.js 20 LTS lub nowszy.
2. W katalogu projektu uruchom `npm install`.
3. Uruchom `npm run setup` (wymaga internetu; pobiera HDRI, tekstury i dane trasy).
4. Umieść legalnie pobrany model samochodu w `public/models/f1car.glb`.
5. Uruchom `npm run dev`.
6. Odczytaj lokalny adres IP komputera, np. `192.168.1.20`.
7. Na iPhonie, w tej samej sieci Wi-Fi, otwórz `http://192.168.1.20:5173`.

## Wersja przez zwykły link
1. Na komputerze wykonaj `npm run build`.
2. Projekt wynikowy znajduje się w katalogu `dist/`.
3. Opublikuj zawartość `dist/` na hostingu statycznym HTTPS (np. Netlify, Cloudflare Pages lub Vercel).
4. Upewnij się, że `public/models`, `public/hdri`, `public/textures` i `public/track` zawierają wszystkie wymagane pliki przed budowaniem.
5. Otwórz otrzymany adres HTTPS w Safari na iPhonie.

## Kolejność dalszych prac
1. Uzupełnić model bolidu i sprawdzić jego orientację, skalę, koła oraz materiały.
2. Uruchomić projekt na komputerze i naprawić błędy konsoli / ładowania zasobów.
3. Zweryfikować geometrię Spa: zamknięcie pętli, kierunek jazdy, profil wysokości i szerokość toru.
4. Dodać mobilny HUD i strojenie sterowania dotykowego (czułość skrętu, martwa strefa, przyciski).
5. Dodać bariery, pobocza, drzewa i trybuny z legalnych modeli.
6. Dodać rozpryski wody za kołami i mgłę wodną.
7. Dodać AI, start, metę, pozycje i kamerę TV.
8. Testować na iPhonie w Safari przy 30/60 FPS i ograniczać jakość automatycznie, jeśli urządzenie się przegrzewa.

## Ustawienia docelowe
- iPhone: MOBILE (docelowo stabilne 30 FPS; 60 FPS tylko jeśli urządzenie pozwala).
- Komputer: HIGH/ULTRA.
- Wersja online: HTTPS; zasoby modeli i tekstur muszą być dołączone do publikacji i mieć licencje dopuszczające taki sposób udostępniania.
