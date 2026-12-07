#!/usr/bin/env python3
"""
Hand-crafted high-detail children's picture-book SVG sticker illustrations
for Elsa & Buzz Lightyear (all 4 poses: happy, ouch, protest, heal), matching
the exact thick charcoal-brown ink outline (#362018), warm gouache shading,
and warm cream die-cut paper-craft sticker border of our other 5 characters!
Renders via macOS WebKit (qlmanage) -> PIL die-cut sticker border pipeline.
"""
import subprocess
from pathlib import Path
from PIL import Image
import sys
sys.path.insert(0, str(Path(__file__).parent))
from slice_stickers import make_diecut_sticker

TMP = Path("/tmp/artemis_svg")
TMP.mkdir(parents=True, exist_ok=True)
OUT = Path("/Users/tyleralterman/.gemini/antigravity/scratch/artemis-booboo-clinic/public/sprites")

INK = "#362018"


def render_svg_to_sticker(name: str, svg_str: str):
    svg_path = TMP / f"{name}.svg"
    svg_path.write_text(svg_str, encoding="utf-8")
    subprocess.run(
        ["qlmanage", "-t", "-s", "768", "-o", str(TMP), str(svg_path)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    png_path = TMP / f"{name}.svg.png"
    img = Image.open(png_path).convert("RGBA")
    # Composite onto pure white so our exact shared make_diecut_sticker() pipeline adds matching cream border!
    bg = Image.new("RGBA", img.size, (255, 255, 255, 255))
    bg.alpha_composite(img)
    sticker = make_diecut_sticker(bg.convert("RGB"), target_size=512, border_px=11)
    sticker.save(OUT / f"{name}.png", optimize=True)
    print(f"OK {name}.png")


def elsa_svg(pose: str) -> str:
    # Shared warm gouache gradients & crisp storybook ink outlines!
    face_expr = {
        "happy": f"""
          <!-- Happy sparkling royal blue eyes -->
          <ellipse cx="222" cy="186" rx="18" ry="21" fill="#fff" stroke="{INK}" stroke-width="5"/>
          <ellipse cx="290" cy="186" rx="18" ry="21" fill="#fff" stroke="{INK}" stroke-width="5"/>
          <circle cx="224" cy="188" r="11" fill="#2185e8"/>
          <circle cx="288" cy="188" r="11" fill="#2185e8"/>
          <circle cx="224" cy="188" r="5.5" fill="{INK}"/>
          <circle cx="288" cy="188" r="5.5" fill="{INK}"/>
          <circle cx="229" cy="181" r="4" fill="#fff"/>
          <circle cx="293" cy="181" r="4" fill="#fff"/>
          <path d="M202 158 Q222 148 238 156" fill="none" stroke="#c89c54" stroke-width="6" stroke-linecap="round"/>
          <path d="M274 156 Q290 148 310 158" fill="none" stroke="#c89c54" stroke-width="6" stroke-linecap="round"/>
          <!-- Joyful smile -->
          <path d="M236 220 Q256 242 276 220 Z" fill="#d94575" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M244 231 Q256 238 268 231" fill="#ff85ad"/>
        """,
        "ouch": f"""
          <!-- Big teary sad puppy eyes -->
          <ellipse cx="222" cy="190" rx="20" ry="23" fill="#fff" stroke="{INK}" stroke-width="5"/>
          <ellipse cx="290" cy="190" rx="20" ry="23" fill="#fff" stroke="{INK}" stroke-width="5"/>
          <circle cx="224" cy="193" r="13" fill="#2185e8"/>
          <circle cx="288" cy="193" r="13" fill="#2185e8"/>
          <circle cx="224" cy="193" r="7" fill="{INK}"/>
          <circle cx="288" cy="193" r="7" fill="{INK}"/>
          <circle cx="229" cy="184" r="5.5" fill="#fff"/>
          <circle cx="293" cy="184" r="5.5" fill="#fff"/>
          <circle cx="217" cy="200" r="3" fill="#fff"/>
          <circle cx="281" cy="200" r="3" fill="#fff"/>
          <!-- Sparkling cartoon teardrops -->
          <path d="M205 206 Q197 224 205 230 Q214 224 205 206 Z" fill="#7be4ff" stroke="{INK}" stroke-width="3.5"/>
          <path d="M307 206 Q299 224 307 230 Q316 224 307 206 Z" fill="#7be4ff" stroke="{INK}" stroke-width="3.5"/>
          <path d="M202 162 Q222 152 240 165" fill="none" stroke="#c89c54" stroke-width="6" stroke-linecap="round"/>
          <path d="M272 165 Q290 152 310 162" fill="none" stroke="#c89c54" stroke-width="6" stroke-linecap="round"/>
          <!-- Cute wobbling sad pout -->
          <path d="M240 232 Q256 220 272 232" fill="none" stroke="{INK}" stroke-width="5.5" stroke-linecap="round"/>
        """,
        "protest": f"""
          <!-- Dramatic outraged wide eyes & royal furrowed brows! -->
          <ellipse cx="220" cy="186" rx="22" ry="23" fill="#fff" stroke="{INK}" stroke-width="5.5"/>
          <ellipse cx="292" cy="186" rx="22" ry="23" fill="#fff" stroke="{INK}" stroke-width="5.5"/>
          <circle cx="223" cy="189" r="9.5" fill="#1d7be0"/>
          <circle cx="289" cy="189" r="9.5" fill="#1d7be0"/>
          <circle cx="223" cy="189" r="5" fill="{INK}"/>
          <circle cx="289" cy="189" r="5" fill="{INK}"/>
          <circle cx="227" cy="184" r="3.5" fill="#fff"/>
          <circle cx="293" cy="184" r="3.5" fill="#fff"/>
          <!-- Fierce comedy brows -->
          <path d="M198 156 L242 172" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
          <path d="M314 156 L270 172" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
          <!-- Gasping outraged shouting mouth -->
          <ellipse cx="256" cy="228" rx="20" ry="16" fill="#9c2249" stroke="{INK}" stroke-width="5.5"/>
          <ellipse cx="256" cy="236" rx="12" ry="6" fill="#ff7aa8"/>
        """,
        "heal": f"""
          <!-- Starry ecstatic happy arched eyes! -->
          <path d="M204 188 Q222 166 240 188" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
          <path d="M272 188 Q290 166 308 188" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
          <path d="M202 158 Q222 146 240 156" fill="none" stroke="#c89c54" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M272 156 Q290 146 310 158" fill="none" stroke="#c89c54" stroke-width="5.5" stroke-linecap="round"/>
          <!-- Giant radiant laugh -->
          <path d="M230 214 Q256 248 282 214 Z" fill="#d94575" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
          <path d="M242 232 Q256 242 270 232" fill="#ff94b8"/>
          <!-- Sparkles around cheeks -->
          <polygon points="168,176 173,186 184,188 175,194 178,205 168,199 158,205 161,194 152,188 163,186" fill="#ffd43b" stroke="{INK}" stroke-width="3"/>
          <polygon points="346,176 351,186 362,188 353,194 356,205 346,199 336,205 339,194 330,188 341,186" fill="#ff7bc5" stroke="{INK}" stroke-width="3"/>
        """,
    }[pose]

    arms = {
        "happy": f"""
          <!-- Left & Right joyful raised arms -->
          <path d="M208 292 Q150 250 132 204" fill="none" stroke="#85e1ff" stroke-width="26" stroke-linecap="round"/>
          <path d="M208 292 Q150 250 132 204" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round" opacity="1"/>
          <path d="M208 292 Q150 250 132 204" fill="none" stroke="#85e1ff" stroke-width="22" stroke-linecap="round"/>
          <circle cx="128" cy="196" r="18" fill="#ffe0cc" stroke="{INK}" stroke-width="6"/>

          <path d="M304 292 Q362 250 380 204" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>
          <path d="M304 292 Q362 250 380 204" fill="none" stroke="#85e1ff" stroke-width="22" stroke-linecap="round"/>
          <circle cx="384" cy="196" r="18" fill="#ffe0cc" stroke="{INK}" stroke-width="6"/>
        """,
        "ouch": f"""
          <!-- Left arm holding right elbow in cute ouch pose! -->
          <path d="M208 296 Q178 342 232 356" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>
          <path d="M208 296 Q178 342 232 356" fill="none" stroke="#85e1ff" stroke-width="22" stroke-linecap="round"/>
          <path d="M304 296 Q348 336 300 362" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>
          <path d="M304 296 Q348 336 300 362" fill="none" stroke="#85e1ff" stroke-width="22" stroke-linecap="round"/>
          <circle cx="240" cy="356" r="17" fill="#ffe0cc" stroke="{INK}" stroke-width="6"/>
          <circle cx="294" cy="362" r="17" fill="#ffe0cc" stroke="{INK}" stroke-width="6"/>
        """,
        "protest": f"""
          <!-- Dramatic hands thrown wide in royal disbelief! -->
          <path d="M206 294 Q138 282 104 226" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>
          <path d="M206 294 Q138 282 104 226" fill="none" stroke="#85e1ff" stroke-width="22" stroke-linecap="round"/>
          <circle cx="98" cy="216" r="19" fill="#ffe0cc" stroke="{INK}" stroke-width="6"/>
          <path d="M306 294 Q374 282 408 226" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>
          <path d="M306 294 Q374 282 408 226" fill="none" stroke="#85e1ff" stroke-width="22" stroke-linecap="round"/>
          <circle cx="414" cy="216" r="19" fill="#ffe0cc" stroke="{INK}" stroke-width="6"/>
          <!-- Dramatic frosty outrage snowflakes! -->
          <g stroke="#5cd6ff" stroke-width="5" stroke-linecap="round">
            <line x1="88" y1="146" x2="118" y2="146"/><line x1="103" y1="131" x2="103" y2="161"/>
            <line x1="394" y1="146" x2="424" y2="146"/><line x1="409" y1="131" x2="409" y2="161"/>
          </g>
        """,
        "heal": f"""
          <!-- Ecstatic twirling arms flung high! -->
          <path d="M206 290 Q138 232 114 166" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>
          <path d="M206 290 Q138 232 114 166" fill="none" stroke="#85e1ff" stroke-width="22" stroke-linecap="round"/>
          <circle cx="110" cy="156" r="18" fill="#ffe0cc" stroke="{INK}" stroke-width="6"/>
          <path d="M306 290 Q374 232 398 166" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>
          <path d="M306 290 Q374 232 398 166" fill="none" stroke="#85e1ff" stroke-width="22" stroke-linecap="round"/>
          <circle cx="402" cy="156" r="18" fill="#ffe0cc" stroke="{INK}" stroke-width="6"/>
        """,
    }[pose]

    crown_rot = "rotate(-10 256 96)" if pose == "ouch" else "rotate(6 256 96)" if pose == "protest" else ""

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="768" height="768">
      <defs>
        <linearGradient id="dress" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8ae8ff"/>
          <stop offset="50%" stop-color="#3fb8f5"/>
          <stop offset="100%" stop-color="#228ae0"/>
        </linearGradient>
        <linearGradient id="cape" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#dcf8ff"/>
          <stop offset="100%" stop-color="#8ce2ff"/>
        </linearGradient>
        <linearGradient id="hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff8d6"/>
          <stop offset="65%" stop-color="#f7e39c"/>
          <stop offset="100%" stop-color="#e5c86e"/>
        </linearGradient>
        <radialGradient id="skin" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#fff0e3"/>
          <stop offset="75%" stop-color="#ffd9c2"/>
          <stop offset="100%" stop-color="#f2bfa3"/>
        </radialGradient>
      </defs>

      <!-- Flowing translucent frosty cape behind gown -->
      <path d="M196 276 Q118 360 108 468 Q256 492 404 468 Q394 360 316 276 Z"
            fill="url(#cape)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>

      <!-- Cute icy glass slippers peeking out -->
      <ellipse cx="216" cy="468" rx="28" ry="16" fill="#7be2ff" stroke="{INK}" stroke-width="7"/>
      <ellipse cx="296" cy="468" rx="28" ry="16" fill="#7be2ff" stroke="{INK}" stroke-width="7"/>

      <!-- Sparkling Ice-Blue Snowflake Gown -->
      <path d="M210 274 L302 274 L362 464 Q256 486 150 464 Z"
            fill="url(#dress)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
      <!-- Shimmering corset sweetheart neckline & snowflake accents -->
      <path d="M212 288 Q234 268 256 286 Q278 268 300 288 L294 334 Q256 346 218 334 Z"
            fill="#a3efff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
      <!-- Crisp white snowflakes painted on skirt -->
      <g stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.88">
        <line x1="256" y1="378" x2="256" y2="418"/><line x1="236" y1="398" x2="276" y2="398"/>
        <line x1="242" y1="384" x2="270" y2="412"/><line x1="270" y1="384" x2="242" y2="412"/>
        <line x1="198" y1="426" x2="198" y2="450"/><line x1="186" y1="438" x2="210" y2="438"/>
        <line x1="314" y1="426" x2="314" y2="450"/><line x1="302" y1="438" x2="326" y2="438"/>
      </g>

      {arms}

      <!-- Back Hair Volume -->
      <ellipse cx="256" cy="176" rx="98" ry="92" fill="url(#hair)" stroke="{INK}" stroke-width="8"/>

      <!-- Cute Round Storybook Head -->
      <ellipse cx="256" cy="188" rx="82" ry="76" fill="url(#skin)" stroke="{INK}" stroke-width="8"/>

      <!-- Rosy Gouache Cheeks -->
      <ellipse cx="196" cy="212" rx="16" ry="10" fill="#ff8db8" opacity="0.58"/>
      <ellipse cx="316" cy="212" rx="16" ry="10" fill="#ff8db8" opacity="0.58"/>

      <!-- Sculpted Platinum-Blonde Swoop Bangs -->
      <path d="M168 176 Q172 96 258 98 Q340 100 344 176 Q312 138 266 138 Q210 138 168 176 Z"
            fill="url(#hair)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M188 134 Q240 112 296 128" fill="none" stroke="#fffdf0" stroke-width="7" stroke-linecap="round" opacity="0.7"/>

      <!-- Iconic Long Platinum Side Braid over her shoulder! -->
      <g fill="url(#hair)" stroke="{INK}" stroke-width="7">
        <ellipse cx="176" cy="238" rx="22" ry="18" transform="rotate(-18 176 238)"/>
        <ellipse cx="164" cy="270" rx="21" ry="17" transform="rotate(-14 164 270)"/>
        <ellipse cx="156" cy="302" rx="20" ry="16" transform="rotate(-8 156 302)"/>
        <ellipse cx="154" cy="332" rx="18" ry="15"/>
        <ellipse cx="156" cy="360" rx="15" ry="13"/>
        <path d="M148 372 Q158 402 172 384 Q166 372 158 370 Z"/>
      </g>
      <!-- Tiny snowflake hair tie on braid -->
      <circle cx="156" cy="370" r="9" fill="#7be4ff" stroke="{INK}" stroke-width="4"/>

      <!-- Sparkling Ice Queen Tiara! -->
      <g transform="{crown_rot}">
        <path d="M214 108 L228 66 L246 92 L256 48 L266 92 L284 66 L298 108 Z"
              fill="#b0f2ff" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
        <circle cx="256" cy="84" r="8" fill="#ffffff" stroke="{INK}" stroke-width="3.5"/>
      </g>

      {face_expr}
    </svg>"""


def buzz_svg(pose: str) -> str:
    wings_open = pose in ("protest", "heal")
    wings_markup = ""
    if wings_open:
        wings_markup = f"""
        <!-- Deployed Purple & White Space Ranger Jetpack Wings! -->
        <g stroke="{INK}" stroke-width="8" stroke-linejoin="round">
          <polygon points="184,268 42,216 32,276 178,318" fill="#ffffff"/>
          <polygon points="42,216 92,234 84,289 32,276" fill="#9042f5"/>
          <polygon points="96,236 176,266 174,284 94,255" fill="#7be028"/>
          <polygon points="328,268 470,216 480,276 334,318" fill="#ffffff"/>
          <polygon points="470,216 420,234 428,289 480,276" fill="#9042f5"/>
          <polygon points="416,236 336,266 338,284 418,255" fill="#7be028"/>
        </g>
        """
    else:
        wings_markup = f"""
        <!-- Tucked Jetpack Wings -->
        <rect x="164" y="254" width="184" height="68" rx="22" fill="#e6f0f7" stroke="{INK}" stroke-width="8"/>
        """

    face_expr = {
        "happy": f"""
          <ellipse cx="228" cy="176" rx="16" ry="18" fill="#fff" stroke="{INK}" stroke-width="5"/>
          <ellipse cx="284" cy="176" rx="16" ry="18" fill="#fff" stroke="{INK}" stroke-width="5"/>
          <circle cx="230" cy="177" r="9.5" fill="#1e75d9"/>
          <circle cx="282" cy="177" r="9.5" fill="#1e75d9"/>
          <circle cx="230" cy="177" r="5" fill="{INK}"/>
          <circle cx="282" cy="177" r="5" fill="{INK}"/>
          <circle cx="234" cy="172" r="3.5" fill="#fff"/>
          <circle cx="286" cy="172" r="3.5" fill="#fff"/>
          <path d="M210 152 Q228 144 244 152" fill="none" stroke="{INK}" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M268 152 Q284 144 302 152" fill="none" stroke="{INK}" stroke-width="6.5" stroke-linecap="round"/>
          <!-- Heroic grin + iconic chin swirl -->
          <path d="M232 206 Q256 226 280 206 Z" fill="#fff" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M252 224 Q258 232 264 226" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
        """,
        "ouch": f"""
          <ellipse cx="228" cy="178" rx="18" ry="20" fill="#fff" stroke="{INK}" stroke-width="5"/>
          <ellipse cx="284" cy="178" rx="18" ry="20" fill="#fff" stroke="{INK}" stroke-width="5"/>
          <circle cx="230" cy="181" r="11" fill="#1e75d9"/>
          <circle cx="282" cy="181" r="11" fill="#1e75d9"/>
          <circle cx="230" cy="181" r="6" fill="{INK}"/>
          <circle cx="282" cy="181" r="6" fill="{INK}"/>
          <circle cx="235" cy="174" r="4.5" fill="#fff"/>
          <circle cx="287" cy="174" r="4.5" fill="#fff"/>
          <path d="M212 194 Q205 210 212 216 Q220 210 212 194 Z" fill="#7be4ff" stroke="{INK}" stroke-width="3.5"/>
          <path d="M300 194 Q293 210 300 216 Q308 210 300 194 Z" fill="#7be4ff" stroke="{INK}" stroke-width="3.5"/>
          <path d="M210 156 Q228 148 244 159" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>
          <path d="M268 159 Q284 148 302 156" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>
          <path d="M240 218 Q256 206 272 218" fill="none" stroke="{INK}" stroke-width="5.5" stroke-linecap="round"/>
        """,
        "protest": f"""
          <!-- RED ALERT shocked eyes & shouting mouth! -->
          <ellipse cx="226" cy="176" rx="20" ry="21" fill="#fff" stroke="{INK}" stroke-width="5.5"/>
          <ellipse cx="286" cy="176" rx="20" ry="21" fill="#fff" stroke="{INK}" stroke-width="5.5"/>
          <circle cx="228" cy="178" r="8" fill="#1e75d9"/>
          <circle cx="284" cy="178" r="8" fill="#1e75d9"/>
          <circle cx="228" cy="178" r="4.5" fill="{INK}"/>
          <circle cx="284" cy="178" r="4.5" fill="{INK}"/>
          <path d="M204 148 L244 164" fill="none" stroke="{INK}" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M308 148 L268 164" fill="none" stroke="{INK}" stroke-width="7.5" stroke-linecap="round"/>
          <ellipse cx="256" cy="214" rx="21" ry="15" fill="#9c2249" stroke="{INK}" stroke-width="5.5"/>
          <ellipse cx="256" cy="221" rx="13" ry="6" fill="#ff7aa8"/>
        """,
        "heal": f"""
          <path d="M210 176 Q228 154 246 176" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
          <path d="M266 176 Q284 154 302 176" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
          <path d="M230 202 Q256 234 282 202 Z" fill="#d94575" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
          <path d="M238 205 L274 205" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
          <path d="M252 228 Q258 235 264 230" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
        """,
    }[pose]

    arms = {
        "happy": f"""
          <!-- Heroic pointing to infinity! -->
          <path d="M180 284 Q142 316 146 356" fill="none" stroke="{INK}" stroke-width="44" stroke-linecap="round"/>
          <path d="M180 284 Q142 316 146 356" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
          <circle cx="146" cy="362" r="22" fill="#9042f5" stroke="{INK}" stroke-width="7"/>

          <path d="M332 284 Q388 242 396 176" fill="none" stroke="{INK}" stroke-width="44" stroke-linecap="round"/>
          <path d="M332 284 Q388 242 396 176" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
          <circle cx="398" cy="166" r="22" fill="#9042f5" stroke="{INK}" stroke-width="7"/>
        """,
        "ouch": f"""
          <!-- Holding hurt left arm in cute pout -->
          <path d="M180 286 Q140 330 186 358" fill="none" stroke="{INK}" stroke-width="44" stroke-linecap="round"/>
          <path d="M180 286 Q140 330 186 358" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
          <path d="M332 286 Q348 346 254 352" fill="none" stroke="{INK}" stroke-width="44" stroke-linecap="round"/>
          <path d="M332 286 Q348 346 254 352" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
          <circle cx="246" cy="352" r="21" fill="#9042f5" stroke="{INK}" stroke-width="7"/>
        """,
        "protest": f"""
          <!-- Frantic waving Space Ranger arms! -->
          <path d="M180 284 Q118 244 102 184" fill="none" stroke="{INK}" stroke-width="44" stroke-linecap="round"/>
          <path d="M180 284 Q118 244 102 184" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
          <circle cx="98" cy="174" r="23" fill="#9042f5" stroke="{INK}" stroke-width="7"/>

          <path d="M332 284 Q394 244 410 184" fill="none" stroke="{INK}" stroke-width="44" stroke-linecap="round"/>
          <path d="M332 284 Q394 244 410 184" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
          <circle cx="414" cy="174" r="23" fill="#9042f5" stroke="{INK}" stroke-width="7"/>
        """,
        "heal": f"""
          <!-- Triumphant flying victory arms! -->
          <path d="M180 280 Q124 228 112 156" fill="none" stroke="{INK}" stroke-width="44" stroke-linecap="round"/>
          <path d="M180 280 Q124 228 112 156" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
          <circle cx="110" cy="146" r="22" fill="#9042f5" stroke="{INK}" stroke-width="7"/>

          <path d="M332 280 Q388 228 400 156" fill="none" stroke="{INK}" stroke-width="44" stroke-linecap="round"/>
          <path d="M332 280 Q388 228 400 156" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
          <circle cx="402" cy="146" r="22" fill="#9042f5" stroke="{INK}" stroke-width="7"/>
        """,
    }[pose]

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="768" height="768">
      <defs>
        <linearGradient id="lime" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#9cf241"/>
          <stop offset="100%" stop-color="#60c41d"/>
        </linearGradient>
        <linearGradient id="purp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a864ff"/>
          <stop offset="100%" stop-color="#7229d4"/>
        </linearGradient>
        <radialGradient id="bSkin" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#ffebd8"/>
          <stop offset="100%" stop-color="#f2c49e"/>
        </radialGradient>
        <radialGradient id="dome" cx="35%" cy="28%" r="70%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
          <stop offset="55%" stop-color="#b5eeff" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#70d0ff" stop-opacity="0.34"/>
        </radialGradient>
      </defs>

      {wings_markup}

      <!-- Chunky White Legs + Lime Space Boots -->
      <rect x="192" y="376" width="50" height="72" rx="22" fill="#ffffff" stroke="{INK}" stroke-width="8"/>
      <rect x="270" y="376" width="50" height="72" rx="22" fill="#ffffff" stroke="{INK}" stroke-width="8"/>
      <ellipse cx="212" cy="456" rx="38" ry="22" fill="url(#lime)" stroke="{INK}" stroke-width="8"/>
      <ellipse cx="300" cy="456" rx="38" ry="22" fill="url(#lime)" stroke="{INK}" stroke-width="8"/>
      <rect x="192" y="424" width="50" height="16" rx="6" fill="url(#purp)" stroke="{INK}" stroke-width="6"/>
      <rect x="270" y="424" width="50" height="16" rx="6" fill="url(#purp)" stroke="{INK}" stroke-width="6"/>

      {arms}

      <!-- White Waist & Purple Belt -->
      <rect x="184" y="318" width="144" height="76" rx="28" fill="#ffffff" stroke="{INK}" stroke-width="8"/>
      <rect x="180" y="352" width="152" height="24" rx="10" fill="url(#purp)" stroke="{INK}" stroke-width="7"/>

      <!-- Heroic Lime-Green Space Ranger Chest Armor! -->
      <path d="M168 258 Q256 234 344 258 L334 344 Q256 364 178 344 Z"
            fill="url(#lime)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
      <!-- White Chest Shield Accent -->
      <path d="M198 272 L314 272 L306 332 Q256 346 206 332 Z"
            fill="#ffffff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
      <!-- Glowing Space Ranger Chest Buttons! -->
      <circle cx="222" cy="298" r="13" fill="#ff2e43" stroke="{INK}" stroke-width="5"/>
      <rect x="252" y="286" width="14" height="22" rx="6" fill="#ff2e43" stroke="{INK}" stroke-width="4"/>
      <rect x="271" y="286" width="14" height="22" rx="6" fill="#32d95c" stroke="{INK}" stroke-width="4"/>
      <rect x="290" y="286" width="14" height="22" rx="6" fill="#2998ff" stroke="{INK}" stroke-width="4"/>

      <!-- Purple Shoulder Caps -->
      <circle cx="174" cy="276" r="24" fill="url(#lime)" stroke="{INK}" stroke-width="7"/>
      <circle cx="338" cy="276" r="24" fill="url(#lime)" stroke="{INK}" stroke-width="7"/>

      <!-- Purple Space Hood + Cute Heroic Face -->
      <ellipse cx="256" cy="186" rx="76" ry="74" fill="url(#purp)" stroke="{INK}" stroke-width="8"/>
      <ellipse cx="256" cy="190" rx="60" ry="56" fill="url(#bSkin)" stroke="{INK}" stroke-width="6"/>
      <!-- Rosy Cheeks -->
      <ellipse cx="208" cy="202" rx="12" ry="8" fill="#ff8db8" opacity="0.5"/>
      <ellipse cx="304" cy="202" rx="12" ry="8" fill="#ff8db8" opacity="0.5"/>

      {face_expr}

      <!-- Glossy Clear Space Bubble Helmet Dome + Purple Collar! -->
      <circle cx="256" cy="184" r="96" fill="url(#dome)" stroke="{INK}" stroke-width="7"/>
      <path d="M186 146 Q208 104 264 102" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round" opacity="0.72"/>
      <ellipse cx="256" cy="252" rx="78" ry="18" fill="url(#purp)" stroke="{INK}" stroke-width="7"/>
    </svg>"""


def main():
    for pose in ("happy", "ouch", "protest", "heal"):
        render_svg_to_sticker(f"elsa_{pose}", elsa_svg(pose))
        render_svg_to_sticker(f"buzz_{pose}", buzz_svg(pose))
    print("All 8 Elsa & Buzz die-cut stickers generated cleanly!")


if __name__ == "__main__":
    main()
