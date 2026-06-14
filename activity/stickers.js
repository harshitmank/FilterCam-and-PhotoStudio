// High Quality SVG Vector Stickers for Photobooth Studio

const STICKERS = [
    {
        id: 'pink_bow',
        name: 'Pink Bow',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" width="100" height="80">
            <defs><linearGradient id="bowGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffb3d9"/><stop offset="50%" stop-color="#ff66b2"/><stop offset="100%" stop-color="#ff3399"/></linearGradient></defs>
            <path d="M 50,40 C 35,10 10,10 15,35 C 18,50 35,45 50,40 Z" fill="url(#bowGrad)" stroke="#ff0066" stroke-width="1.5"/>
            <path d="M 50,40 C 65,10 90,10 85,35 C 82,50 65,45 50,40 Z" fill="url(#bowGrad)" stroke="#ff0066" stroke-width="1.5"/>
            <path d="M 45,42 C 30,50 20,65 15,75 C 23,72 32,68 40,55 Z" fill="#ff66b2" stroke="#ff0066" stroke-width="1.5"/>
            <path d="M 55,42 C 70,50 80,65 85,75 C 77,72 68,68 60,55 Z" fill="#ff66b2" stroke="#ff0066" stroke-width="1.5"/>
            <circle cx="50" cy="40" r="8" fill="#ff3399" stroke="#ff0066" stroke-width="2"/>
        </svg>`
    },
    {
        id: 'blue_butterfly',
        name: 'Blue Butterfly',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90" width="100" height="90">
            <defs><linearGradient id="wingGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#cceeff"/><stop offset="40%" stop-color="#33bbff"/><stop offset="100%" stop-color="#0066cc"/></linearGradient></defs>
            <path d="M 48,45 C 30,15 10,15 15,40 C 18,52 35,50 48,45 Z" fill="url(#wingGrad)"/>
            <path d="M 48,45 C 35,55 15,65 20,78 C 24,85 40,70 48,45 Z" fill="url(#wingGrad)" opacity="0.9"/>
            <path d="M 52,45 C 70,15 90,15 85,40 C 82,52 65,50 52,45 Z" fill="url(#wingGrad)"/>
            <path d="M 52,45 C 65,55 85,65 80,78 C 76,85 60,70 52,45 Z" fill="url(#wingGrad)" opacity="0.9"/>
            <ellipse cx="50" cy="48" rx="2" ry="18" fill="#002266"/>
            <circle cx="50" cy="27" r="3" fill="#002266"/>
            <path d="M 49,25 C 45,18 40,15 38,17" fill="none" stroke="#002266" stroke-width="1.5"/>
            <path d="M 51,25 C 55,18 60,15 62,17" fill="none" stroke="#002266" stroke-width="1.5"/>
        </svg>`
    },
    {
        id: 'rainbow',
        name: 'Rainbow',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" width="120" height="80">
            <path d="M 20,60 A 40,40 0 0,1 100,60" fill="none" stroke="#ff4d4d" stroke-width="7" stroke-linecap="round"/>
            <path d="M 27,60 A 33,33 0 0,1 93,60" fill="none" stroke="#ffa64d" stroke-width="7" stroke-linecap="round"/>
            <path d="M 34,60 A 26,26 0 0,1 86,60" fill="none" stroke="#5cd65c" stroke-width="7" stroke-linecap="round"/>
            <path d="M 41,60 A 19,19 0 0,1 79,60" fill="none" stroke="#3399ff" stroke-width="7" stroke-linecap="round"/>
            <path d="M 12,62 C 12,55 18,52 23,55 C 25,50 32,50 35,54 C 38,52 43,55 42,62 C 43,67 38,70 35,69 C 32,71 25,71 23,68 C 18,69 12,67 12,62 Z" fill="#ffffff" stroke="#e6e6e6" stroke-width="1"/>
            <path d="M 78,62 C 78,55 84,52 89,55 C 91,50 98,50 101,54 C 104,52 109,55 108,62 C 109,67 104,70 101,69 C 98,71 91,71 89,68 C 84,69 78,67 78,62 Z" fill="#ffffff" stroke="#e6e6e6" stroke-width="1"/>
        </svg>`
    },
    {
        id: 'stars',
        name: 'Magic Stars',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80">
            <path d="M 30,5 L 34,18 L 47,18 L 37,26 L 41,39 L 30,31 L 19,39 L 23,26 L 13,18 L 26,18 Z" fill="#ffe066" stroke="#ffb700" stroke-width="1"/>
            <path d="M 58,35 L 61,43 L 70,43 L 63,48 L 65,56 L 58,51 L 51,56 L 53,48 L 46,43 L 55,43 Z" fill="#ff99cc" stroke="#ff3399" stroke-width="1"/>
            <path d="M 22,50 L 24,55 L 29,55 L 25,58 L 26,63 L 22,60 L 18,63 L 19,58 L 15,55 L 20,55 Z" fill="#99ccff" stroke="#3399ff" stroke-width="1"/>
            <circle cx="45" cy="22" r="1.5" fill="#fff"/>
            <circle cx="15" cy="38" r="2" fill="#fff" opacity="0.8"/>
        </svg>`
    },
    {
        id: 'lollipop',
        name: 'Lollipop',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100" width="80" height="100">
            <rect x="37" y="45" width="6" height="50" rx="3" fill="#d2b48c" stroke="#b59975" stroke-width="1"/>
            <circle cx="40" cy="30" r="25" fill="#ff6666" stroke="#ff3333" stroke-width="2"/>
            <path d="M 40,5 C 53,5 64,16 64,30 C 64,41 54,50 43,51 C 34,52 25,43 25,33 C 25,25 31,18 39,18 C 45,18 50,23 49,29 C 48,33 43,36 39,34 C 36,33 35,29 37,27" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
            <path d="M 22,17 A 20,20 0 0,1 35,10" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
        </svg>`
    },
    {
        id: 'film_stamp',
        name: 'Film Stamp',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 40" width="140" height="40">
            <rect x="2" y="2" width="136" height="36" rx="4" fill="none" stroke="#e67300" stroke-width="1.5" stroke-dasharray="4,2"/>
            <text x="12" y="24" font-family="'Courier New', Courier, monospace" font-size="12" font-weight="bold" fill="#e67300" letter-spacing="2">KODAK 400</text>
            <text x="105" y="24" font-family="'Courier New', Courier, monospace" font-size="10" font-weight="bold" fill="#e67300">▶ 9</text>
        </svg>`
    },
    {
        id: 'heart',
        name: 'Heart',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90" width="100" height="90">
            <defs><linearGradient id="heartG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff6b9d"/><stop offset="100%" stop-color="#c0392b"/></linearGradient></defs>
            <path d="M 50,75 C 50,75 10,50 10,28 C 10,15 20,7 30,7 C 38,7 45,12 50,18 C 55,12 62,7 70,7 C 80,7 90,15 90,28 C 90,50 50,75 50,75 Z" fill="url(#heartG)"/>
            <path d="M 30,15 C 22,15 18,22 18,28" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="3" stroke-linecap="round"/>
        </svg>`
    },
    {
        id: 'crown',
        name: 'Gold Crown',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" width="120" height="80">
            <defs><linearGradient id="crownG" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#ffe066"/><stop offset="100%" stop-color="#e6a817"/></linearGradient></defs>
            <path d="M 10,65 L 15,25 L 35,45 L 60,10 L 85,45 L 105,25 L 110,65 Z" fill="url(#crownG)" stroke="#c8860a" stroke-width="2" stroke-linejoin="round"/>
            <rect x="10" y="62" width="100" height="12" rx="3" fill="#e6a817" stroke="#c8860a" stroke-width="1.5"/>
            <circle cx="60" cy="10" r="5" fill="#ff3399"/>
            <circle cx="35" cy="45" r="4" fill="#33ccff"/>
            <circle cx="85" cy="45" r="4" fill="#33ccff"/>
            <circle cx="15" cy="68" r="3" fill="#ff3399"/>
            <circle cx="105" cy="68" r="3" fill="#ff3399"/>
            <circle cx="60" cy="68" r="3" fill="#9933ff"/>
        </svg>`
    },
    {
        id: 'flower',
        name: 'Pink Flower',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90" width="90" height="90">
            <defs><linearGradient id="petalG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffccee"/><stop offset="100%" stop-color="#ff66b2"/></linearGradient></defs>
            <ellipse cx="50" cy="25" rx="10" ry="18" fill="url(#petalG)"/>
            <ellipse cx="50" cy="75" rx="10" ry="18" fill="url(#petalG)"/>
            <ellipse cx="25" cy="50" rx="18" ry="10" fill="url(#petalG)"/>
            <ellipse cx="75" cy="50" rx="18" ry="10" fill="url(#petalG)"/>
            <ellipse cx="32" cy="32" rx="10" ry="18" fill="url(#petalG)" transform="rotate(-45 32 32)"/>
            <ellipse cx="68" cy="32" rx="10" ry="18" fill="url(#petalG)" transform="rotate(45 68 32)"/>
            <ellipse cx="32" cy="68" rx="10" ry="18" fill="url(#petalG)" transform="rotate(45 32 68)"/>
            <ellipse cx="68" cy="68" rx="10" ry="18" fill="url(#petalG)" transform="rotate(-45 68 68)"/>
            <circle cx="50" cy="50" r="14" fill="#ffe066" stroke="#e6b800" stroke-width="1.5"/>
            <circle cx="50" cy="50" r="7" fill="#ffb700"/>
        </svg>`
    },
    {
        id: 'sunglasses',
        name: 'Cool Shades',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 60" width="140" height="60">
            <rect x="5" y="15" width="50" height="35" rx="17" fill="#111" stroke="#444" stroke-width="2"/>
            <rect x="85" y="15" width="50" height="35" rx="17" fill="#111" stroke="#444" stroke-width="2"/>
            <path d="M 55,32 L 85,32" stroke="#444" stroke-width="3"/>
            <path d="M 5,25 L 0,20" stroke="#444" stroke-width="3" stroke-linecap="round"/>
            <path d="M 135,25 L 140,20" stroke="#444" stroke-width="3" stroke-linecap="round"/>
            <rect x="8" y="18" width="15" height="10" rx="5" fill="rgba(255,255,255,0.07)"/>
            <rect x="88" y="18" width="15" height="10" rx="5" fill="rgba(255,255,255,0.07)"/>
        </svg>`
    },
    {
        id: 'cherry',
        name: 'Cherry',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 100" width="90" height="100">
            <path d="M 45,30 C 45,30 60,10 70,5" fill="none" stroke="#5a8a00" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M 45,30 C 45,30 30,10 20,5" fill="none" stroke="#5a8a00" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M 45,30 C 45,30 50,18 55,15 C 60,12 65,12 68,8" fill="none" stroke="#5a8a00" stroke-width="2" stroke-linecap="round"/>
            <circle cx="30" cy="68" r="25" fill="#d42b2b"/>
            <circle cx="65" cy="65" r="23" fill="#cc1f1f"/>
            <path d="M 20,55 A 15,15 0 0,1 35,48" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="3" stroke-linecap="round"/>
            <path d="M 56,52 A 12,12 0 0,1 68,46" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="3" stroke-linecap="round"/>
        </svg>`
    },
    {
        id: 'diamond',
        name: 'Diamond',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90" width="100" height="90">
            <defs><linearGradient id="diaG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#a8edff"/><stop offset="50%" stop-color="#33ccff"/><stop offset="100%" stop-color="#0066ff"/></linearGradient></defs>
            <polygon points="50,5 90,38 50,85 10,38" fill="url(#diaG)" stroke="#007acc" stroke-width="1.5"/>
            <polygon points="50,5 70,38 50,38 30,38" fill="rgba(255,255,255,0.3)"/>
            <polygon points="30,38 50,38 40,60" fill="rgba(0,100,200,0.2)"/>
            <polygon points="70,38 50,38 60,60" fill="rgba(0,100,200,0.2)"/>
            <path d="M 35,15 L 50,5 L 65,15" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>
        </svg>`
    },
    {
        id: 'ice_cream',
        name: 'Ice Cream',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 110" width="80" height="110">
            <path d="M 25,55 L 40,100 L 55,55 Z" fill="#e8c17a" stroke="#c8972a" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M 27,60 L 53,60 M 30,68 L 50,68 M 33,76 L 47,76" stroke="#c8972a" stroke-width="1" opacity="0.5"/>
            <circle cx="40" cy="38" r="22" fill="#ffb3d9"/>
            <circle cx="28" cy="42" r="16" fill="#ff99cc"/>
            <circle cx="52" cy="42" r="16" fill="#ff99cc"/>
            <ellipse cx="33" cy="30" rx="5" ry="3" fill="rgba(255,255,255,0.4)" transform="rotate(-20 33 30)"/>
            <circle cx="40" cy="15" r="5" fill="#ff3399"/>
            <path d="M 40,10 C 38,6 35,5 34,7" fill="none" stroke="#cc0066" stroke-width="1.5" stroke-linecap="round"/>
        </svg>`
    },
    {
        id: 'cloud',
        name: 'Fluffy Cloud',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" width="120" height="80">
            <defs><linearGradient id="cloudG" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e0eeff"/></linearGradient></defs>
            <path d="M 20,65 C 5,65 5,45 18,42 C 16,30 26,22 38,25 C 42,15 54,12 62,18 C 68,12 82,13 84,25 C 96,24 104,35 98,44 C 112,46 112,65 97,65 Z" fill="url(#cloudG)" stroke="#ccd9ff" stroke-width="1.5"/>
            <path d="M 22,50 C 18,45 18,38 22,36" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="3" stroke-linecap="round"/>
        </svg>`
    },
    {
        id: 'lightning',
        name: 'Lightning Bolt',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 110" width="70" height="110">
            <defs><linearGradient id="boltG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffe066"/><stop offset="100%" stop-color="#ff9900"/></linearGradient></defs>
            <path d="M 50,5 L 20,58 L 40,58 L 18,105 L 62,45 L 40,45 Z" fill="url(#boltG)" stroke="#e67300" stroke-width="1.5" stroke-linejoin="round"/>
        </svg>`
    },
    {
        id: 'music_note',
        name: 'Music Note',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 110" width="100" height="110">
            <path d="M 40,80 L 40,25 L 80,15 L 80,65" fill="none" stroke="#9933ff" stroke-width="6" stroke-linecap="round"/>
            <ellipse cx="30" cy="84" rx="16" ry="12" fill="#9933ff" transform="rotate(-15 30 84)"/>
            <ellipse cx="70" cy="70" rx="16" ry="12" fill="#9933ff" transform="rotate(-15 70 70)"/>
        </svg>`
    },
    {
        id: 'shooting_star',
        name: 'Shooting Star',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 80" width="130" height="80">
            <path d="M 5,70 C 30,55 60,30 90,20" fill="none" stroke="#ffe066" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
            <path d="M 5,75 C 30,60 60,35 90,25" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity="0.3"/>
            <path d="M 90,20 L 96,8 L 101,20 L 114,20 L 103,27 L 107,40 L 96,32 L 85,40 L 89,27 L 78,20 Z" fill="#ffe066" stroke="#ffb700" stroke-width="1"/>
            <circle cx="110" cy="12" r="2" fill="#fff" opacity="0.8"/>
            <circle cx="75" cy="18" r="1.5" fill="#fff" opacity="0.6"/>
        </svg>`
    },
    {
        id: 'polaroid_sticker',
        name: 'Polaroid Tag',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 100" width="90" height="100">
            <rect x="5" y="5" width="80" height="90" rx="4" fill="white" stroke="#ddd" stroke-width="1.5"/>
            <rect x="12" y="12" width="66" height="60" rx="2" fill="#e8e8f0"/>
            <rect x="5" y="72" width="80" height="23" rx="0" fill="white"/>
            <text x="45" y="90" font-family="'Courier New', Courier, monospace" font-size="10" fill="#555" text-anchor="middle">memories ♡</text>
        </svg>`
    }
];
