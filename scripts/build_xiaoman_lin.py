"""
Builds high-craft, studio-proportioned cel-shaded anime standing sprites for
Chen Xiaoman (xiaoman.png) and Teacher Lin (lin.png) aligned to the exact
eye-line & framing of jiangyu_a.png / jiangyu_b.png / zhou.png, and rasterizes
them with Playwright's chrome-headless-shell into crisp transparent PNGs.
"""

import glob
import os
import subprocess
import tempfile

CHROME_CANDS = glob.glob(
    os.path.join(os.environ.get("LOCALAPPDATA", ""), "ms-playwright", "chromium_headless_shell-*", "**", "chrome-headless-shell.exe"),
    recursive=True,
)
if not CHROME_CANDS:
    raise RuntimeError("chrome-headless-shell.exe not found in %LOCALAPPDATA%\\ms-playwright")
CHROME = CHROME_CANDS[0]
OUT_DIR = os.path.join(os.getcwd(), "public", "assets", "characters")
os.makedirs(OUT_DIR, exist_ok=True)


XIAOMAN_SVG = r"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="1100" viewBox="0 0 600 1100">
  <defs>
    <linearGradient id="xmSkin" x1="0" y1="0" x2="0.15" y2="1">
      <stop offset="0%" stop-color="#FCE5D2"/>
      <stop offset="65%" stop-color="#F6D7BE"/>
      <stop offset="100%" stop-color="#EBC3A6"/>
    </linearGradient>
    <linearGradient id="xmSkinShd" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#DFB296"/>
      <stop offset="100%" stop-color="#D49F82"/>
    </linearGradient>
    <linearGradient id="xmHair" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#8A5E40"/>
      <stop offset="48%" stop-color="#6B462E"/>
      <stop offset="100%" stop-color="#4A2E1E"/>
    </linearGradient>
    <linearGradient id="xmHairHi" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#D9A87E" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#B8825A" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="xmEye" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#47280D"/>
      <stop offset="38%" stop-color="#A86923"/>
      <stop offset="78%" stop-color="#DFA13C"/>
      <stop offset="100%" stop-color="#F7D56B"/>
    </linearGradient>
    <linearGradient id="xmShirt" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="60%" stop-color="#F5F7FB"/>
      <stop offset="100%" stop-color="#E2E8F2"/>
    </linearGradient>
    <linearGradient id="xmJacket" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#384B6E"/>
      <stop offset="60%" stop-color="#283754"/>
      <stop offset="100%" stop-color="#1B263B"/>
    </linearGradient>
    <linearGradient id="xmPants" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3F4D66"/>
      <stop offset="100%" stop-color="#293447"/>
    </linearGradient>
    <filter id="softBlush" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="7"/>
    </filter>
  </defs>

  <!-- ===== Back Hair Silhouette ===== -->
  <path d="M 192 225 C 182 145, 224 72, 300 66 C 378 72, 420 142, 408 228
           C 402 256, 386 286, 372 308 L 352 296 L 248 296 L 228 308 C 212 284, 198 256, 192 225 Z"
        fill="#4A2E1E" stroke="#362015" stroke-width="2.2" stroke-linejoin="round"/>

  <!-- ===== Torso, Arms & Summer Uniform ===== -->
  <!-- Left & Right Arms (healthy sunlit skin) -->
  <path d="M 164 585 L 118 890 L 106 1098 L 178 1098 L 194 875 L 214 615 Z"
        fill="url(#xmSkin)" stroke="#6E4E4A" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M 164 585 L 154 715 C 172 688, 186 655, 198 625 Z" fill="url(#xmSkinShd)" opacity="0.72"/>

  <path d="M 436 585 L 486 885 L 502 1098 L 430 1098 L 412 872 L 386 615 Z"
        fill="url(#xmSkin)" stroke="#6E4E4A" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M 436 585 L 448 712 C 428 684, 412 652, 400 622 Z" fill="url(#xmSkinShd)" opacity="0.72"/>
  <!-- Lemon-yellow woven sport wristband on right wrist -->
  <path d="M 426 986 Q 466 996 496 982 L 499 1018 Q 466 1030 428 1020 Z"
        fill="#F2C94C" stroke="#8C6B1D" stroke-width="2"/>
  <path d="M 428 1002 Q 466 1012 498 998" fill="none" stroke="#FFF1B0" stroke-width="2" opacity="0.7"/>

  <!-- Lower Trousers -->
  <path d="M 192 868 L 408 868 L 424 1100 L 176 1100 Z" fill="url(#xmPants)" stroke="#202838" stroke-width="2.4"/>
  <path d="M 300 945 L 300 1100" stroke="#1B2230" stroke-width="2.4"/>
  <path d="M 226 910 C 234 975, 224 1035, 218 1100" stroke="#1E2636" stroke-width="2" fill="none" opacity="0.7"/>
  <path d="M 374 910 C 366 975, 376 1035, 382 1100" stroke="#1E2636" stroke-width="2" fill="none" opacity="0.7"/>

  <!-- White Short-Sleeve School Shirt (casual relaxed fit, unbuttoned top) -->
  <path d="M 244 374 C 194 388, 152 406, 134 438 L 94 596 L 194 632 L 198 696
           C 192 758, 186 815, 182 868 L 418 868 C 414 815, 408 758, 402 696
           L 406 632 L 506 596 L 466 438 C 448 406, 406 388, 356 374 Z"
        fill="url(#xmShirt)" stroke="#465368" stroke-width="2.3" stroke-linejoin="round"/>
  <!-- Shirt cel shading & realistic cloth folds -->
  <path d="M 194 632 L 198 696 C 210 662, 216 616, 206 544 C 194 580, 186 606, 194 632 Z" fill="#CFD9E8"/>
  <path d="M 406 632 L 402 696 C 390 662, 384 616, 394 544 C 406 580, 414 606, 406 632 Z" fill="#CFD9E8"/>
  <path d="M 194 740 C 236 765, 268 784, 294 795 L 204 824 Z" fill="#D8E1EE" opacity="0.8"/>
  <path d="M 402 745 C 366 768, 340 788, 316 802 L 398 830 Z" fill="#D8E1EE" opacity="0.8"/>
  <path d="M 122 572 C 148 584, 174 592, 196 596" stroke="#465368" stroke-width="1.8" fill="none"/>
  <path d="M 478 572 C 452 584, 426 592, 404 596" stroke="#465368" stroke-width="1.8" fill="none"/>
  <!-- Left chest pocket + Qingchuan wave & ginkgo crest -->
  <path d="M 332 516 L 396 516 L 396 576 L 364 592 L 332 576 Z" fill="#F8FAFD" stroke="#64748B" stroke-width="1.6"/>
  <path d="M 332 528 L 396 528" stroke="#8594AA" stroke-width="1.2"/>
  <path d="M 352 558 Q 364 548 376 558 Q 364 566 352 558 Z M 356 544 L 364 553 L 372 544 Q 364 536 356 544 Z" fill="#253752"/>
  <!-- Center placket & lower buttons -->
  <line x1="300" y1="496" x2="300" y2="852" stroke="#9AA8BC" stroke-width="1.6"/>
  <circle cx="300" cy="566" r="3.5" fill="#F8FAFD" stroke="#7A899E" stroke-width="1.2"/>
  <circle cx="300" cy="642" r="3.5" fill="#F8FAFD" stroke="#7A899E" stroke-width="1.2"/>
  <circle cx="300" cy="718" r="3.5" fill="#F8FAFD" stroke="#7A899E" stroke-width="1.2"/>

  <!-- Neck & Open Collar over White Inner Crew-Neck T-shirt -->
  <path d="M 264 318 L 260 398 C 276 446, 324 446, 340 398 L 336 318 Z"
        fill="url(#xmSkin)" stroke="#6E4E4A" stroke-width="2.1"/>
  <!-- Neck chin cast shadow -->
  <path d="M 264 318 C 282 356, 318 356, 336 318 L 336 346 C 314 374, 286 374, 264 346 Z" fill="#D5A184" opacity="0.72"/>
  <!-- White inner crew-neck tee visible inside unbuttoned shirt -->
  <path d="M 262 418 Q 300 456 338 418 L 328 498 L 272 498 Z" fill="#FFFFFF" stroke="#B8C4D6" stroke-width="1.8"/>
  <path d="M 263 426 Q 300 462 337 426" fill="none" stroke="#CBD5E4" stroke-width="3.5"/>
  <!-- Open Shirt Collar Lapels -->
  <path d="M 258 368 L 222 412 L 266 492 L 298 496 L 266 410 Z" fill="#FFFFFF" stroke="#465368" stroke-width="2" stroke-linejoin="round"/>
  <path d="M 342 368 L 378 412 L 334 492 L 302 496 L 334 410 Z" fill="#FFFFFF" stroke="#465368" stroke-width="2" stroke-linejoin="round"/>
  <!-- Thin navy collar trim -->
  <path d="M 232 416 L 268 482" stroke="#2C3E5A" stroke-width="2.2"/>
  <path d="M 368 416 L 332 482" stroke="#2C3E5A" stroke-width="2.2"/>

  <!-- Study-Week Lanyard & Group Leader PVC Badge -->
  <path d="M 258 386 L 284 624" stroke="#889BB0" stroke-width="6" stroke-linecap="round"/>
  <path d="M 342 386 L 316 624" stroke="#889BB0" stroke-width="6" stroke-linecap="round"/>
  <rect x="262" y="622" width="76" height="52" rx="6" fill="#FAFBFD" stroke="#64748B" stroke-width="2"/>
  <rect x="262" y="622" width="76" height="14" rx="4" fill="#2F6B5B"/>
  <line x1="274" y1="649" x2="326" y2="649" stroke="#253752" stroke-width="3"/>
  <line x1="280" y1="660" x2="318" y2="660" stroke="#9AA8BC" stroke-width="2"/>
  <circle cx="326" cy="658" r="5" fill="#F2C94C"/>

  <!-- Signature Navy School Windbreaker Jacket Tied Around Waist (Art Spec §1.5!) -->
  <path d="M 172 820 C 218 836, 382 836, 428 820 L 436 894 C 378 914, 222 914, 164 894 Z"
        fill="url(#xmJacket)" stroke="#192336" stroke-width="2.4" stroke-linejoin="round"/>
  <!-- Lemon-yellow jacket stripe accent -->
  <path d="M 168 874 C 224 892, 376 892, 432 874" fill="none" stroke="#F2C94C" stroke-width="4"/>
  <!-- Tied jacket sleeves knot hanging off-center left -->
  <path d="M 224 842 C 244 826, 276 832, 276 858 C 276 882, 242 890, 224 874 Z"
        fill="#324466" stroke="#192336" stroke-width="2.2"/>
  <path d="M 236 876 L 198 994 L 242 1004 L 262 882 Z" fill="url(#xmJacket)" stroke="#192336" stroke-width="2.2"/>
  <path d="M 262 876 L 282 998 L 324 988 L 284 872 Z" fill="#23314D" stroke="#192336" stroke-width="2.2"/>
  <path d="M 206 972 L 244 982" stroke="#F2C94C" stroke-width="3.5"/>
  <path d="M 282 976 L 318 966" stroke="#F2C94C" stroke-width="3.5"/>

  <!-- ===== Sculpted Anime Head & Face ===== -->
  <!-- Ears -->
  <path d="M 222 222 C 206 218, 202 252, 216 268 C 222 274, 228 272, 231 264 Z"
        fill="url(#xmSkin)" stroke="#6E4E4A" stroke-width="2"/>
  <path d="M 218 234 C 213 242, 215 254, 222 258" fill="none" stroke="#B6836E" stroke-width="1.6"/>
  <path d="M 378 222 C 394 218, 398 252, 384 268 C 378 274, 372 272, 369 264 Z"
        fill="url(#xmSkin)" stroke="#6E4E4A" stroke-width="2"/>
  <path d="M 382 234 C 387 242, 385 254, 378 258" fill="none" stroke="#B6836E" stroke-width="1.6"/>

  <!-- Face Contour (youthful athletic anime jawline) -->
  <path d="M 224 190 C 222 248, 228 286, 250 314 C 268 334, 286 346, 300 347
           C 314 346, 332 334, 350 314 C 372 286, 378 248, 376 190
           C 374 128, 344 100, 300 100 C 256 100, 226 128, 224 190 Z"
        fill="url(#xmSkin)" stroke="#6E4E4A" stroke-width="2.1"/>

  <!-- Subtle warm cheek blush -->
  <ellipse cx="250" cy="264" rx="19" ry="9" fill="#F28D82" opacity="0.28" filter="url(#softBlush)"/>
  <ellipse cx="350" cy="264" rx="19" ry="9" fill="#F28D82" opacity="0.28" filter="url(#softBlush)"/>

  <!-- ===== Luminous KyoAni Eyes (Bright Warm Amber-Honey) ===== -->
  <!-- Left Eye -->
  <g transform="translate(262, 226)">
    <!-- Sclera -->
    <path d="M -25 2 C -18 -13, 8 -14, 22 -2 C 18 11, -12 13, -25 2 Z" fill="#FFFFFF"/>
    <!-- Upper sclera shadow -->
    <path d="M -24 0 C -16 -12, 8 -13, 21 -2 L 20 2 C 6 -5, -14 -5, -24 2 Z" fill="#C9D0DE" opacity="0.65"/>
    <!-- Iris -->
    <ellipse cx="1" cy="1" rx="12.5" ry="12" fill="url(#xmEye)"/>
    <ellipse cx="1" cy="1" rx="5.6" ry="5.6" fill="#2A1607"/>
    <!-- Crescent bounce glow at lower iris -->
    <path d="M -6 7 Q 1 12 8 7" fill="none" stroke="#FFE996" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>
    <!-- Specular catchlights -->
    <circle cx="-4.5" cy="-4.5" r="3.4" fill="#FFFFFF"/>
    <circle cx="5.5" cy="4.2" r="1.6" fill="#FFFFFF" opacity="0.88"/>
    <!-- Tapered upper eyelash curve -->
    <path d="M -27 2 C -19 -15, 8 -16, 24 -3 C 16 -9, -12 -10, -24 3 Z" fill="#3B2418"/>
    <!-- Eyelid crease -->
    <path d="M -20 -15 C -6 -21, 10 -19, 20 -11" fill="none" stroke="#8C6452" stroke-width="1.4" stroke-linecap="round"/>
    <!-- Delicate lower lid hint -->
    <path d="M -14 11 Q 2 14 14 9" fill="none" stroke="#7E594B" stroke-width="1.3" stroke-linecap="round"/>
  </g>

  <!-- Right Eye -->
  <g transform="translate(338, 226) scale(-1, 1)">
    <path d="M -25 2 C -18 -13, 8 -14, 22 -2 C 18 11, -12 13, -25 2 Z" fill="#FFFFFF"/>
    <path d="M -24 0 C -16 -12, 8 -13, 21 -2 L 20 2 C 6 -5, -14 -5, -24 2 Z" fill="#C9D0DE" opacity="0.65"/>
    <ellipse cx="1" cy="1" rx="12.5" ry="12" fill="url(#xmEye)"/>
    <ellipse cx="1" cy="1" rx="5.6" ry="5.6" fill="#2A1607"/>
    <path d="M -6 7 Q 1 12 8 7" fill="none" stroke="#FFE996" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>
    <circle cx="4.5" cy="-4.5" r="3.4" fill="#FFFFFF"/>
    <circle cx="-5.5" cy="4.2" r="1.6" fill="#FFFFFF" opacity="0.88"/>
    <path d="M -27 2 C -19 -15, 8 -16, 24 -3 C 16 -9, -12 -10, -24 3 Z" fill="#3B2418"/>
    <path d="M -20 -15 C -6 -21, 10 -19, 20 -11" fill="none" stroke="#8C6452" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M -14 11 Q 2 14 14 9" fill="none" stroke="#7E594B" stroke-width="1.3" stroke-linecap="round"/>
  </g>

  <!-- Expressive Lively Eyebrows -->
  <path d="M 236 198 C 254 188, 272 190, 286 196" fill="none" stroke="#593A26" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M 364 198 C 346 188, 328 190, 314 196" fill="none" stroke="#593A26" stroke-width="4.2" stroke-linecap="round"/>

  <!-- Subtle Anime Nose -->
  <path d="M 298 248 L 296 266 L 303 268" fill="none" stroke="#9C7160" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 296 266 L 302 269 L 298 271 Z" fill="#DBAC91" opacity="0.6"/>

  <!-- Cheerful Sunny Grin with Subtle Left Canine Tooth -->
  <path d="M 274 292 C 292 298, 308 298, 326 292 C 322 313, 310 321, 300 321 C 290 321, 278 313, 274 292 Z"
        fill="#C96462" stroke="#7A4440" stroke-width="1.9" stroke-linejoin="round"/>
  <!-- Upper teeth row + tiny cute canine -->
  <path d="M 277 294 C 292 299, 308 299, 323 294 L 320 303 L 315 307 L 312 302 C 304 304, 294 304, 280 302 Z"
        fill="#FFFFFF"/>
  <path d="M 288 314 Q 300 307 312 314 Q 300 320 288 314 Z" fill="#E68A84"/>

  <!-- ===== Layered Caramel-Brown Tousled Short Hair & Stray Cowlicks ===== -->
  <!-- Subtle forehead hair shadow -->
  <path d="M 228 164 C 244 192, 260 184, 276 196 C 294 176, 310 198, 328 192 C 346 182, 360 192, 374 166 L 372 146 L 228 146 Z"
        fill="#CFA086" opacity="0.45"/>

  <!-- Main Hair Crown & Layered Side Locks -->
  <path d="M 218 232 C 204 206, 198 164, 214 120 C 228 84, 262 66, 296 64
           C 302 44, 326 32, 344 44 C 330 50, 322 58, 320 66
           C 334 52, 358 50, 372 62 C 354 64, 346 70, 344 76
           C 378 88, 404 124, 404 172 C 404 204, 396 226, 384 242
           C 386 212, 382 186, 372 164
           L 364 220 C 356 196, 352 174, 342 152
           L 332 212 C 320 186, 312 164, 304 146
           L 292 216 C 282 190, 276 168, 266 150
           L 252 214 C 244 190, 238 174, 228 164
           C 220 186, 216 210, 218 232 Z"
        fill="url(#xmHair)" stroke="#3B2418" stroke-width="2.2" stroke-linejoin="round"/>

  <!-- Soft Angel-Ring Specular Hair Highlight -->
  <path d="M 228 140 C 254 108, 342 104, 376 138 C 352 126, 256 128, 228 140 Z" fill="url(#xmHairHi)"/>
  <path d="M 244 128 C 266 112, 286 114, 296 124" fill="none" stroke="#E5BE96" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
  <path d="M 318 118 C 336 114, 354 120, 366 132" fill="none" stroke="#E5BE96" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
</svg>
"""


LIN_SVG = r"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="1100" viewBox="0 0 600 1100">
  <defs>
    <linearGradient id="linSkin" x1="0" y1="0" x2="0.1" y2="1">
      <stop offset="0%" stop-color="#FDF0E7"/>
      <stop offset="65%" stop-color="#F8E2D4"/>
      <stop offset="100%" stop-color="#ECCCB9"/>
    </linearGradient>
    <linearGradient id="linHair" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#43383B"/>
      <stop offset="50%" stop-color="#292427"/>
      <stop offset="100%" stop-color="#191518"/>
    </linearGradient>
    <linearGradient id="linBlouse" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="#3C7F6D"/>
      <stop offset="55%" stop-color="#2F6B5B"/>
      <stop offset="100%" stop-color="#1E4B3F"/>
    </linearGradient>
    <linearGradient id="linPants" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#EFECE3"/>
      <stop offset="100%" stop-color="#D8D2C5"/>
    </linearGradient>
    <linearGradient id="linEye" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#242020"/>
      <stop offset="48%" stop-color="#4A4444"/>
      <stop offset="100%" stop-color="#7A7270"/>
    </linearGradient>
  </defs>

  <!-- ===== Low Ponytail Behind Neck & Emerald Silk Scrunchie ===== -->
  <path d="M 326 304 C 362 326, 386 382, 388 470 C 370 492, 344 504, 326 490 C 338 432, 336 368, 314 320 Z"
        fill="url(#linHair)" stroke="#191518" stroke-width="2.1"/>
  <ellipse cx="332" cy="316" rx="18" ry="12" fill="#2F6B5B" stroke="#1A3F35" stroke-width="2"/>

  <!-- Back Hair Crown -->
  <path d="M 206 218 C 202 142, 236 82, 300 76 C 366 82, 398 142, 394 218
           C 390 258, 376 292, 354 316 L 246 316 C 224 292, 210 258, 206 218 Z"
        fill="#1F1B1E" stroke="#151214" stroke-width="2.1"/>

  <!-- ===== Cream High-Waist Tailored Trousers ===== -->
  <path d="M 196 842 L 404 842 L 422 1100 L 178 1100 Z" fill="url(#linPants)" stroke="#9C9588" stroke-width="2.2"/>
  <path d="M 300 924 L 300 1100" stroke="#B6AFA2" stroke-width="2"/>
  <rect x="196" y="834" width="208" height="22" fill="#3C3532" rx="2"/>
  <rect x="286" y="832" width="28" height="26" rx="3" fill="#C9B080" stroke="#7A6542" stroke-width="1.8"/>

  <!-- ===== Arms & Draped Emerald Chiffon 3/4-Sleeve Blouse ===== -->
  <!-- Left Forearm (holding clipboard neatly across torso) -->
  <path d="M 142 640 L 138 800 L 194 824 L 204 650 Z" fill="url(#linSkin)" stroke="#6E4E4A" stroke-width="2"/>
  <!-- Right Forearm (poised at side with slim silver watch & red pen) -->
  <path d="M 454 645 L 472 868 L 484 1098 L 424 1098 L 410 860 L 396 650 Z" fill="url(#linSkin)" stroke="#6E4E4A" stroke-width="2"/>
  <rect x="415" y="968" width="58" height="10" rx="3" fill="#C8CFD8" stroke="#687382" stroke-width="1.5"/>
  <circle cx="446" cy="973" r="10" fill="#F8FAFC" stroke="#687382" stroke-width="1.8"/>

  <!-- Emerald Chiffon Blouse Body & 3/4 Sleeves -->
  <path d="M 252 380 C 204 392, 162 412, 146 448 L 114 662 L 198 682 L 204 612
           L 200 842 L 400 842 L 396 612 L 402 682 L 486 662 L 454 448
           C 438 412, 396 392, 348 380 Z"
        fill="url(#linBlouse)" stroke="#183A31" stroke-width="2.3" stroke-linejoin="round"/>
  <!-- Soft draped chiffon shadow folds -->
  <path d="M 204 612 C 218 658, 224 724, 212 838 L 200 840 Z" fill="#1B463B" opacity="0.65"/>
  <path d="M 396 612 C 382 658, 376 724, 388 838 L 400 840 Z" fill="#1B463B" opacity="0.65"/>
  <path d="M 264 568 C 284 592, 316 592, 336 568" fill="none" stroke="#1E4D41" stroke-width="2.2" opacity="0.6"/>
  <path d="M 224 736 C 272 764, 332 764, 378 732" fill="none" stroke="#1B463B" stroke-width="2.2" opacity="0.55"/>
  <path d="M 118 646 Q 156 660 198 666" fill="none" stroke="#59A38E" stroke-width="2" opacity="0.5"/>
  <path d="M 482 646 Q 444 660 402 666" fill="none" stroke="#59A38E" stroke-width="2" opacity="0.5"/>

  <!-- Neck, Delicate Clavicles & Neat V-Collar -->
  <path d="M 270 318 L 266 396 L 300 472 L 334 396 L 330 318 Z"
        fill="url(#linSkin)" stroke="#6E4E4A" stroke-width="2"/>
  <path d="M 270 318 C 286 352, 314 352, 330 318 L 330 342 C 312 368, 288 368, 270 342 Z" fill="#DCB49E" opacity="0.65"/>
  <!-- Collarbone hint -->
  <path d="M 278 416 Q 290 422 297 420 M 322 416 Q 310 422 303 420" fill="none" stroke="#BD9282" stroke-width="1.5" stroke-linecap="round"/>
  <!-- Blouse V-Collar lapels -->
  <path d="M 264 378 L 236 410 L 296 488 L 300 472 L 268 398 Z" fill="#397A68" stroke="#183A31" stroke-width="2" stroke-linejoin="round"/>
  <path d="M 336 378 L 364 410 L 304 488 L 300 472 L 332 398 Z" fill="#397A68" stroke="#183A31" stroke-width="2" stroke-linejoin="round"/>

  <!-- School Faculty Lanyard -->
  <path d="M 272 394 L 294 612 M 328 394 L 306 612" stroke="#1D473C" stroke-width="4.5"/>
  <rect x="272" y="610" width="56" height="38" rx="4" fill="#FAFBFD" stroke="#596875" stroke-width="1.6"/>
  <rect x="272" y="610" width="56" height="10" rx="3" fill="#2F6B5B"/>

  <!-- Dark Gray Kraft Clipboard / Roster Folder cradled neatly on left arm -->
  <g transform="translate(154, 650) rotate(-6)">
    <rect x="0" y="0" width="164" height="218" rx="8" fill="#525660" stroke="#2D3038" stroke-width="2.4"/>
    <rect x="12" y="14" width="140" height="186" rx="3" fill="#FAF7F0" stroke="#C6BFA8" stroke-width="1.4"/>
    <rect x="52" y="-6" width="60" height="22" rx="4" fill="#A6ADB8" stroke="#4F5560" stroke-width="2"/>
    <line x1="28" y1="42" x2="128" y2="42" stroke="#2F6B5B" stroke-width="3.5"/>
    <line x1="28" y1="62" x2="136" y2="62" stroke="#9AA3B0" stroke-width="2"/>
    <line x1="28" y1="78" x2="122" y2="78" stroke="#9AA3B0" stroke-width="2"/>
    <line x1="28" y1="94" x2="132" y2="94" stroke="#9AA3B0" stroke-width="2"/>
    <line x1="28" y1="110" x2="110" y2="110" stroke="#9AA3B0" stroke-width="2"/>
    <!-- Red grading pen clipped onto folder -->
    <line x1="126" y1="22" x2="148" y2="126" stroke="#C74444" stroke-width="5.5" stroke-linecap="round"/>
  </g>
  <!-- Left hand resting over clipboard edge -->
  <path d="M 152 764 C 174 756, 206 762, 212 782 C 216 798, 198 814, 168 814 C 148 812, 138 784, 152 764 Z"
        fill="url(#linSkin)" stroke="#6E4E4A" stroke-width="2"/>

  <!-- ===== Sculpted Adult Female Anime Head & Face ===== -->
  <!-- Ears -->
  <path d="M 228 224 C 214 222, 212 252, 224 266 C 228 270, 232 268, 234 262 Z" fill="url(#linSkin)" stroke="#6E4E4A" stroke-width="1.9"/>
  <path d="M 372 224 C 386 222, 388 252, 376 266 C 372 270, 368 268, 366 262 Z" fill="url(#linSkin)" stroke="#6E4E4A" stroke-width="1.9"/>

  <!-- Refined Oval Face -->
  <path d="M 230 192 C 228 248, 236 286, 256 314 C 272 332, 288 342, 300 343
           C 312 342, 328 332, 344 314 C 364 286, 372 248, 370 192
           C 368 134, 340 108, 300 108 C 260 108, 232 134, 230 192 Z"
        fill="url(#linSkin)" stroke="#6E4E4A" stroke-width="2"/>

  <!-- ===== Sharp Composed Almond Eyes ===== -->
  <!-- Left Eye -->
  <g transform="translate(265, 228)">
    <path d="M -23 1 C -15 -10, 8 -10, 20 -1 C 14 9, -11 10, -23 1 Z" fill="#FFFFFF"/>
    <ellipse cx="0" cy="0" rx="10.5" ry="9.5" fill="url(#linEye)"/>
    <ellipse cx="0" cy="0" rx="4.6" ry="4.6" fill="#171416"/>
    <circle cx="-3.8" cy="-3.4" r="2.6" fill="#FFFFFF"/>
    <path d="M -25 2 C -16 -12, 8 -12, 22 -2 C 14 -7, -11 -7, -23 2 Z" fill="#231E20"/>
    <path d="M -18 -12 C -5 -16, 10 -15, 18 -9" fill="none" stroke="#8C6B60" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M -12 8 Q 1 10 12 7" fill="none" stroke="#85655C" stroke-width="1.1"/>
  </g>
  <!-- Right Eye -->
  <g transform="translate(335, 228) scale(-1, 1)">
    <path d="M -23 1 C -15 -10, 8 -10, 20 -1 C 14 9, -11 10, -23 1 Z" fill="#FFFFFF"/>
    <ellipse cx="0" cy="0" rx="10.5" ry="9.5" fill="url(#linEye)"/>
    <ellipse cx="0" cy="0" rx="4.6" ry="4.6" fill="#171416"/>
    <circle cx="3.8" cy="-3.4" r="2.6" fill="#FFFFFF"/>
    <path d="M -25 2 C -16 -12, 8 -12, 22 -2 C 14 -7, -11 -7, -23 2 Z" fill="#231E20"/>
    <path d="M -18 -12 C -5 -16, 10 -15, 18 -9" fill="none" stroke="#8C6B60" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M -12 8 Q 1 10 12 7" fill="none" stroke="#85655C" stroke-width="1.1"/>
  </g>

  <!-- Crisp Graceful Eyebrows -->
  <path d="M 240 202 C 258 197, 272 199, 286 203" fill="none" stroke="#2D2528" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M 360 202 C 342 197, 328 199, 314 203" fill="none" stroke="#2D2528" stroke-width="2.8" stroke-linecap="round"/>

  <!-- Slim Tortoiseshell Commuter Glasses with Translucent Lens Sheen -->
  <g>
    <rect x="234" y="212" width="58" height="31" rx="9" fill="rgba(220,242,245,0.16)" stroke="#5C3D2E" stroke-width="2.6"/>
    <rect x="308" y="212" width="58" height="31" rx="9" fill="rgba(220,242,245,0.16)" stroke="#5C3D2E" stroke-width="2.6"/>
    <path d="M 292 224 Q 300 220 308 224" fill="none" stroke="#5C3D2E" stroke-width="2.4"/>
    <line x1="226" y1="222" x2="234" y2="222" stroke="#5C3D2E" stroke-width="2.4"/>
    <line x1="366" y1="222" x2="374" y2="222" stroke="#5C3D2E" stroke-width="2.4"/>
    <!-- Subtle diagonal glass reflection -->
    <line x1="242" y1="238" x2="256" y2="216" stroke="#FFFFFF" stroke-width="2.2" opacity="0.45"/>
    <line x1="316" y1="238" x2="330" y2="216" stroke="#FFFFFF" stroke-width="2.2" opacity="0.45"/>
  </g>

  <!-- Delicate Nose & Muted Rose-Mauve Composed Lips -->
  <path d="M 299 248 L 298 265 L 303 267" fill="none" stroke="#A67E72" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M 284 295 Q 300 301 316 295" fill="none" stroke="#B66E6D" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M 288 298 Q 300 306 312 298" fill="#C98382" opacity="0.55"/>

  <!-- ===== Sleek Side-Parted Chestnut-Black Hair Tucked Behind Ears ===== -->
  <path d="M 224 226 C 216 178, 224 114, 266 90 C 296 74, 336 78, 362 102
           C 386 124, 392 174, 380 228 C 374 202, 370 176, 358 152
           C 340 166, 314 176, 286 180 C 296 154, 312 136, 322 126
           C 290 132, 262 154, 242 184 C 234 198, 228 214, 224 226 Z"
        fill="url(#linHair)" stroke="#191518" stroke-width="2.1" stroke-linejoin="round"/>
  <!-- Soft framing side hair wisps -->
  <path d="M 226 218 C 224 252, 230 282, 242 308 C 236 278, 234 250, 236 226 Z" fill="url(#linHair)" stroke="#191518" stroke-width="1.6"/>
  <path d="M 374 218 C 376 252, 370 282, 358 308 C 364 278, 366 250, 364 226 Z" fill="url(#linHair)" stroke="#191518" stroke-width="1.6"/>
  <!-- Subtle silky crown highlight -->
  <path d="M 250 136 C 276 114, 326 114, 354 134" fill="none" stroke="#6E5F64" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
</svg>
"""


def render_svg_to_png(svg_str: str, out_png: str) -> None:
    with tempfile.TemporaryDirectory() as td:
        html_path = os.path.join(td, "sprite.html")
        with open(html_path, "w", encoding="utf-8") as f:
            f.write(
                f"""<!DOCTYPE html><html><head><style>
                html,body{{margin:0;padding:0;background:transparent;overflow:hidden;}}
                svg{{display:block;width:600px;height:1100px;}}
                </style></head><body>{svg_str}</body></html>"""
            )
        cmd = [
            CHROME,
            "--headless",
            "--disable-gpu",
            "--hide-scrollbars",
            "--default-background-color=00000000",
            "--window-size=600,1100",
            f"--screenshot={out_png}",
            f"file:///{html_path.replace(os.sep, '/')}",
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if res.returncode != 0 or not os.path.exists(out_png):
            raise RuntimeError(f"Chromium SVG rasterization failed: {res.stderr}")
        print(f"Rendered {out_png} ({os.path.getsize(out_png)//1024} KB)")


if __name__ == "__main__":
    render_svg_to_png(XIAOMAN_SVG, os.path.join(OUT_DIR, "xiaoman.png"))
    render_svg_to_png(LIN_SVG, os.path.join(OUT_DIR, "lin.png"))
