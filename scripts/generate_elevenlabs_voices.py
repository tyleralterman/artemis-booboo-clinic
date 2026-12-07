#!/usr/bin/env python3
"""
Generate all 53 ultra-expressive cartoon character voice clips for
Artemis's Boo-Boo Clinic using ElevenLabs Eleven v3 (with real laughter,
giggles, gasps, and warm theatrical delivery!).
Reads ELEVENLABS_API_KEY from environment (never hardcoded).
"""
import concurrent.futures
import json
import os
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

KEY = os.environ.get("ELEVENLABS_API_KEY", "").strip()
if not KEY:
    raise SystemExit("Missing ELEVENLABS_API_KEY env var")

OUT_DIR = Path("/Users/tyleralterman/.gemini/antigravity/scratch/artemis-booboo-clinic/public/audio")
RAW_DIR = Path("/tmp/artemis_eleven_raw")
OUT_DIR.mkdir(parents=True, exist_ok=True)
RAW_DIR.mkdir(parents=True, exist_ok=True)

# Character-accurate voice profiles matched to researched vocal traits
# (pitch, timbre, accent, age, and speech character of each iconic character!):
PROFILES = {
    "narrator": (
        "FGY2WhTYpPnrIDTdsKH5",  # Laura — warm, sunny American preschool host
        0.5,
        "loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "finn": (
        "SOYHLrjzK2X1ezoPC6cr",  # Harry — energetic, excitable young American (Jeremy Shada: bright brassy adolescent boy)
        0.0,
        "asetrate=44100*1.14,aresample=44100,atempo=0.90,equalizer=f=2800:width_type=o:width=2:g=2,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "jake": (
        "2EiwWnXFnvU5JabPnv8n",  # Clyde — deep, gravelly, warm American baritone (John DiMaggio: loose laid-back cool older brother)
        0.0,
        "asetrate=44100*0.96,aresample=44100,atempo=1.03,equalizer=f=210:width_type=o:width=1.5:g=3,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "pikachu": (
        "jBpfuIE2acCO8z3wKNLl",  # Gigi — childish animated voice + Ikue Otani ultra-high squeaky electric-mouse register!
        0.0,
        "asetrate=44100*1.32,aresample=44100,atempo=0.79,equalizer=f=4500:width_type=o:width=2:g=3,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "elsa": (
        "XrExE9yKIg1WjnnlVkGX",  # Matilda — General American lush, crisp Broadway clarity (Idina Menzel: warm poised mezzo-soprano)
        0.0,
        "aecho=0.8:0.88:24:0.10,equalizer=f=4500:width_type=o:width=2:g=1.8,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "woody": (
        "iP95p4xoKVk53GoZ742B",  # Chris — warm, casual, expressive mid-range American (Tom Hanks: friendly + reedy panic energy)
        0.0,
        "asetrate=44100*1.04,aresample=44100,atempo=0.98,equalizer=f=1800:width_type=o:width=1.5:g=2.2,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "buzz": (
        "VR6AewLTigWG4xSOukaG",  # Arnold — crisp, punchy, chest-heavy American hero baritone (Tim Allen: booming sci-fi space commander)
        0.0,
        "highpass=f=175,lowpass=f=5400,equalizer=f=2200:width_type=o:width=1.5:g=3.2,aecho=0.8:0.8:11:0.10,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "three": (
        "ThT5KcBeYPX3keUQqHPh",  # Dorothy — young pleasant British RP + Beth Chalmers bright perky childlike theatrical CBeebies lift!
        0.0,
        "asetrate=44100*1.16,aresample=44100,atempo=0.88,equalizer=f=3400:width_type=o:width=2:g=2,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
}

# All 53 lines enhanced with Eleven v3 expressive direction tags!
# Protests are 100% warm, sweet, giggly, zero-scolding, and hilariously dramatic!
LINES = {
    # Narrator lines
    "narrator_welcome": ("narrator", "[excited] Hi Artemis! Welcome to Artemis's Boo-Boo Clinic! [giggles] Let's help our silly friends!"),
    "narrator_next": ("narrator", "[happy] Yay, Artemis! Who needs a bandaid next?"),
    "narrator_great": ("narrator", "[excited] Way to go, Doctor Artemis! You fixed the boo-boo!"),
    "narrator_all_done": ("narrator", "[excited] Whoa, Artemis! You helped every single friend! [laughs] You are the best boo-boo doctor in the whole wide world! Let's play again!"),

    # FINN (Adventure Time) - Bed bouncing -> Knee boo-boo -> wants BLUE
    "finn_intro": ("finn", "[excited] Hey Artemis! Watch me bounce on this bed! Algebraic! Higher! Higher!"),
    "finn_ouch": ("finn", "[gasps] Whoa! Bonk! [sad] Ow, my knee! Artemis, help! I need a BLUE bandaid! Pretty please, BLUE!"),
    "finn_protest1": ("finn", "[gasps] NOOO! I don't want THAT bandaid! [dramatic] I want the BLUE one! BLUE! BLUE! BLUE! Artemis, my knee wants the BLUE ONE!"),
    "finn_protest2": ("finn", "[whining] Nuh-uh! Not THAT color! I want the BLUE bandaid! [dramatic] Give me the BLUE one, Artemis! BLUE!"),
    "finn_protest3": ("finn", "[gasps] Aaaah! Wrong bandaid! I don't WANT that one! [dramatic] I ONLY want the BLUE bandaid! BLUE, Artemis, BLUE!"),
    "finn_remind": ("finn", "[playful] Psst, Artemis! My goofy knee is still waiting for a BLUE bandaid!"),
    "finn_heal": ("finn", "[excited] YES! A BLUE bandaid! [laughs] Oh my glob, Artemis, you are the greatest doctor in the Land of Ooo! Mathematical!"),

    # JAKE (Adventure Time) - Climbing gym -> Nose boo-boo -> wants YELLOW
    "jake_intro": ("jake", "[playful] Check it out, Artemis! I'm climbing to the top like a stretchy noodle giraffe!"),
    "jake_ouch": ("jake", "[gasps] Whoa-oa-oa! Plop! [sad] Ouch, my snout! Artemis, buddy, I need a YELLOW bandaid! Pretty please, YELLOW!"),
    "jake_protest1": ("jake", "[gasps] NOOO! I don't want that bandaid! [dramatic] I'm flopping on the floor like a pancake! I want the YELLOW ONE! YELLOW! YELLOW!"),
    "jake_protest2": ("jake", "[whining] Nooo, not that one, Artemis! I don't want THAT color! [dramatic] My nose is throwing a tantrum! I want the YELLOW bandaid! YELLOW!"),
    "jake_protest3": ("jake", "[dramatic] Nuh-uh! No way! I'm melting into a puddle until I get the YELLOW one! YELLOW bandaid! YELLOW, Artemis!"),
    "jake_remind": ("jake", "[playful] Hey Doctor Artemis! My silly nose is still hoping for a YELLOW bandaid!"),
    "jake_heal": ("jake", "[excited] Aww yeah! YELLOW bandaid! [laughs] Makin' bacon pancakes and fixin' boo-boos! Thank you, Doctor Artemis, you're a legend!"),

    # PIKACHU - Bed bouncing -> Cheek/forehead boo-boo -> wants RED
    "pikachu_intro": ("pikachu", "[excited] Pika! Pika! Look Artemis! Boing, boing, boing! [giggles] Pika-WHEEE!"),
    "pikachu_ouch": ("pikachu", "[gasps] Pika-BONK! [sad] Ow-ow-ow! Artemis! Pika boo-boo! I want a RED bandaid! RED like my cheeks, please!"),
    "pikachu_protest1": ("pikachu", "[gasps] Pika-NOOO! I don't want THAT bandaid! [dramatic] Pika-pika-STOMP! I want the RED one! RED! RED! RED!"),
    "pikachu_protest2": ("pikachu", "[whining] Piii-kaaa-NOOO! Not that color, Artemis! [dramatic] Pika wants the RED bandaid! RED like my cheeks! RED!"),
    "pikachu_protest3": ("pikachu", "[dramatic] Nuh-uh! Pika-NO! I don't want that one! I want the RED one, Artemis! Pika-RED! RED!"),
    "pikachu_remind": ("pikachu", "[playful] Pika-pi? Artemis! Can I have a RED bandaid, please?"),
    "pikachu_heal": ("pikachu", "[excited] Pika-PIII! Yay, Artemis! [giggles] A RED bandaid! Pika-pika-happy! Best doctor ever!"),

    # ELSA (Frozen) - Climbing gym -> Elbow boo-boo -> wants PINK
    "elsa_intro": ("elsa", "[playful] Behold, Artemis! A majestic royal climb! [chuckles] Though these icy heels are definitely not safety-approved!"),
    "elsa_ouch": ("elsa", "[gasps] Oh dear! Whoa! [sad] Ouch, my royal elbow! Artemis, darling, I simply must have a PINK bandaid! Pretty please, PINK!"),
    "elsa_protest1": ("elsa", "[gasps] NOOO! I don't want THAT bandaid! [dramatic] I don't care if I'm the Ice Queen, I want the PINK one! PINK! PINK! PINK, Artemis!"),
    "elsa_protest2": ("elsa", "[whining] Nooo, not that color! I want the SPARKLY PINK bandaid! [dramatic] I am NOT letting it go until I get the PINK one!"),
    "elsa_protest3": ("elsa", "[gasps] Waaah! Wrong color! I don't WANT that one, Artemis! [dramatic] I want the PINK bandaid! Only the PINK one!"),
    "elsa_remind": ("elsa", "[playful] Artemis, sweetie? My royal elbow is patiently waiting for a PINK bandaid!"),
    "elsa_heal": ("elsa", "[excited] Oh! Magnificent! A glorious PINK bandaid! [laughs] Thank you, Doctor Artemis! Now I can truly let it go! Woo-hoo!"),

    # WOODY (Toy Story) - Bed bouncing -> Knee boo-boo -> wants GREEN
    "woody_intro": ("woody", "[excited] Yeehaw! Watch this, Artemis! Ride 'em, bouncy mattress! Hold onto your hat!"),
    "woody_ouch": ("woody", "[gasps] Whoa there! Flop! [sad] Ouch, my knee! Partner Artemis, I got a boo-boo and I need a GREEN bandaid, please!"),
    "woody_protest1": ("woody", "[gasps] NOOO! My hat popped right off! [dramatic] I don't want THAT bandaid! I want the GREEN one! GREEN! GREEN! GREEN, Artemis!"),
    "woody_protest2": ("woody", "[whining] Nuh-uh! Not that one! I'm stompin' my cowboy boots! [dramatic] I want the GREEN bandaid! Gimme the GREEN one, Artemis!"),
    "woody_protest3": ("woody", "[dramatic] Whoa-ho-NOOO! I don't WANT that color! I only want the GREEN bandaid! GREEN, Artemis, GREEN!"),
    "woody_remind": ("woody", "[playful] Howdy, Artemis! Sheriff Woody is still hoping for a GREEN bandaid, partner!"),
    "woody_heal": ("woody", "[excited] Yeehaw! A GREEN bandaid! [laughs] You've got a friend in me, Doctor Artemis! Best fixer in the whole toy box!"),

    # BUZZ LIGHTYEAR (Toy Story) - Climbing gym -> Arm boo-boo -> wants PURPLE
    "buzz_intro": ("buzz", "[excited] Space Doctor Artemis! Initiating launch sequence from the Rainbow Climbing Tower! To infinity... and..."),
    "buzz_ouch": ("buzz", "[gasps] Whoa! Gravity is still operational! [sad] Ow, my arm! Artemis, space friend, please deploy a PURPLE bandaid!"),
    "buzz_protest1": ("buzz", "[gasps] NOOO! Space tantrum activated! [dramatic] I don't want THAT bandaid! I want the PURPLE one! PURPLE! PURPLE! PURPLE!"),
    "buzz_protest2": ("buzz", "[whining] Nuh-uh! Not that color, Artemis! [dramatic] My jetpack wings are throwing a fit! I want the PURPLE bandaid! PURPLE!"),
    "buzz_protest3": ("buzz", "[dramatic] Aaaah! Wrong bandaid! I don't WANT that one! To infinity... and the PURPLE bandaid! PURPLE, Artemis!"),
    "buzz_remind": ("buzz", "[playful] Space Doctor Artemis, come in! Still happily awaiting one PURPLE bandaid! Over!"),
    "buzz_heal": ("buzz", "[excited] Mission accomplished! PURPLE bandaid locked in! [laughs] To infinity, and Artemis! You are a certified Space Doctor!"),

    # NUMBERBLOCK THREE - Bed bouncing -> Middle block boo-boo -> wants ORANGE
    "three_intro": ("three", "[excited] Look at me, Artemis! Look at me! One, two, THREE giant bounces!"),
    "three_ouch": ("three", "[gasps] Wobbly-wobble! Bonk! [sad] Oh dear, my middle block! Artemis! I need an ORANGE bandaid! One, two, three, ORANGE for me, please!"),
    "three_protest1": ("three", "[gasps] One, two, three, NOOO! [dramatic] I don't want THAT bandaid! My blocks are wobbling! I want the ORANGE one! ORANGE! ORANGE! ORANGE!"),
    "three_protest2": ("three", "[whining] Nooo, not that color, Artemis! [dramatic] I'm doing a three-block tantrum! I want the ORANGE bandaid! One, two, three, ORANGE for me!"),
    "three_protest3": ("three", "[dramatic] Nuh-uh! Wrong color! I don't WANT that one! I want the ORANGE bandaid! ORANGE, Artemis, ORANGE!"),
    "three_remind": ("three", "[playful] One, two, three! Artemis, please give me an ORANGE bandaid!"),
    "three_heal": ("three", "[excited] One! Two! Three! Hooray! An ORANGE bandaid! [laughs] Look at me, Artemis! You are THREE times the best doctor ever! Ta-da!"),
}


def gen_one(item):
    key, (char_id, text) = item
    voice_id, stability, af = PROFILES[char_id]
    raw_path = RAW_DIR / f"{key}.mp3"
    out_path = OUT_DIR / f"{key}.mp3"

    payload = json.dumps({
        "text": text,
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": stability,
            "similarity_boost": 0.78,
        },
    }).encode("utf-8")

    for attempt in range(4):
        try:
            req = urllib.request.Request(
                f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
                data=payload,
                headers={
                    "xi-api-key": KEY,
                    "Content-Type": "application/json",
                    "Accept": "audio/mpeg",
                },
            )
            with urllib.request.urlopen(req, timeout=45) as resp:
                raw_bytes = resp.read()
            raw_path.write_bytes(raw_bytes)

            # Polish character EQ, warm loudness normalization, compact crisp 64k mono MP3
            subprocess.run(
                [
                    "ffmpeg", "-y", "-loglevel", "error",
                    "-i", str(raw_path),
                    "-af", af,
                    "-ac", "1", "-ar", "32000", "-b:a", "64k",
                    str(out_path),
                ],
                check=True,
            )
            return key, len(raw_bytes)
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", "ignore")
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(2.0 * (attempt + 1))
                continue
            raise RuntimeError(f"{key} HTTP {e.code}: {err_body}")
        except Exception:
            if attempt < 3:
                time.sleep(1.5 * (attempt + 1))
                continue
            raise


def main():
    import sys
    only_filter = sys.argv[1] if len(sys.argv) > 1 else ""
    if only_filter == "--chars":
        items = [(k, v) for k, v in LINES.items() if not k.startswith("narrator_")]
    else:
        items = [(k, v) for k, v in LINES.items() if only_filter in k]
    t0 = time.time()
    ok = 0
    # 3 concurrent workers keeps ElevenLabs rate limits super happy & fast
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:
        futs = [ex.submit(gen_one, item) for item in items]
        for fut in concurrent.futures.as_completed(futs):
            key, nbytes = fut.result()
            ok += 1
            if ok % 7 == 0 or ok == len(items):
                print(f"Progress: {ok}/{len(items)} clips done ({time.time()-t0:.1f}s)")

    total_kb = sum(p.stat().st_size for p in OUT_DIR.glob("*.mp3")) / 1024
    print(f"ALL {ok}/{len(items)} ElevenLabs v3 clips generated in {time.time()-t0:.1f}s! Total size: {total_kb:.1f} KB")


if __name__ == "__main__":
    main()
