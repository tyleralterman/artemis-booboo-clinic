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

# Character voice profiles: (voice_id, stability, ffmpeg_filter)
# Note: Eleven v3 supports stability values: 0.0 (Creative), 0.5 (Natural), 1.0 (Robust)
# Using 0.0 (Creative) unlocks maximum theatrical cartoon acting, laughs, giggles & expressive range!
PROFILES = {
    "narrator": (
        "FGY2WhTYpPnrIDTdsKH5",  # Laura — warm, sunny storybook host
        0.5,
        "loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "finn": (
        "TX3LPaxmHKxFdv7VOQHJ",  # Liam — energetic adventurous youth
        0.0,
        "asetrate=44100*1.12,aresample=44100,atempo=0.91,equalizer=f=3000:width_type=o:width=2:g=1.5,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "jake": (
        "N2lVS1w4EtoT3dr4eOWO",  # Callum — warm gravelly goofy cool-uncle dog
        0.0,
        "equalizer=f=220:width_type=o:width=1.5:g=2.5,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "pikachu": (
        "jBpfuIE2acCO8z3wKNLl",  # Gigi — bubbly childish cartoon voice!
        0.0,
        "asetrate=44100*1.16,aresample=44100,atempo=0.88,equalizer=f=3800:width_type=o:width=2:g=2,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "elsa": (
        "XB0fDUnXU5powFXDhCwa",  # Charlotte — silky, playful, regal warmth
        0.0,
        "aecho=0.8:0.88:26:0.12,equalizer=f=4800:width_type=o:width=2:g=2,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "woody": (
        "pqHfZKP75CvOlQylNhV4",  # Bill — warm folksy American cowboy charm
        0.0,
        "equalizer=f=1200:width_type=o:width=1.5:g=1.5,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "buzz": (
        "nPczCjzI2devNBz1zQrb",  # Brian — booming heroic space-ranger announcer
        0.0,
        "highpass=f=170,lowpass=f=5200,equalizer=f=2000:width_type=o:width=1.5:g=3,aecho=0.8:0.8:12:0.10,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "three": (
        "Xb7hH8MSUJpSbSDYk0k2",  # Alice — bright theatrical British voice (BBC Numberblocks vibe!)
        0.0,
        "asetrate=44100*1.10,aresample=44100,atempo=0.92,equalizer=f=3200:width_type=o:width=2:g=1.5,loudnorm=I=-15:TP=-1.5:LRA=11",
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
    "finn_protest1": ("finn", "[laughs] Ooh, silly Artemis! That one's super pretty! Wait... [whispers] my goofy knee is whispering to me! [giggles] It says, please give me a BLUE bandaid! BLUE please!"),
    "finn_protest2": ("finn", "[laughs] Whoa-ho-ho! Nice try, Doctor Artemis, you silly goose! My super dramatic little knee only knows how to heal with BLUE! Pretty please, BLUE!"),
    "finn_protest3": ("finn", "[giggles] Wait a second, Artemis! That color tickles my knee! [laughs] Can we try a sparkly BLUE bandaid instead? Yay!"),
    "finn_remind": ("finn", "[playful] Psst, Artemis! My goofy knee is still waiting for a BLUE bandaid!"),
    "finn_heal": ("finn", "[excited] YES! A BLUE bandaid! [laughs] Oh my glob, Artemis, you are the greatest doctor in the Land of Ooo! Mathematical!"),

    # JAKE (Adventure Time) - Climbing gym -> Nose boo-boo -> wants YELLOW
    "jake_intro": ("jake", "[playful] Check it out, Artemis! I'm climbing to the top like a stretchy noodle giraffe!"),
    "jake_ouch": ("jake", "[gasps] Whoa-oa-oa! Plop! [sad] Ouch, my snout! Artemis, buddy, I need a YELLOW bandaid! Pretty please, YELLOW!"),
    "jake_protest1": ("jake", "[laughs] Oh Artemis, you're cracking me up! That's a snazzy color, buddy, but my silly old snout is dreaming of bacon-pancake YELLOW! Can I have a YELLOW one, please?"),
    "jake_protest2": ("jake", "[chuckles] Whoa-ho, nice one, Doctor Artemis! Look, my goofy nose is doing a wiggly dance because it's waiting for YELLOW! Pretty please, YELLOW!"),
    "jake_protest3": ("jake", "[laughs] You're a cheeky little doctor, Artemis! I love that color, truly, but my nose is super picky and wants sunny YELLOW! YELLOW, please!"),
    "jake_remind": ("jake", "[playful] Hey Doctor Artemis! My silly nose is still hoping for a YELLOW bandaid!"),
    "jake_heal": ("jake", "[excited] Aww yeah! YELLOW bandaid! [laughs] Makin' bacon pancakes and fixin' boo-boos! Thank you, Doctor Artemis, you're a legend!"),

    # PIKACHU - Bed bouncing -> Cheek/forehead boo-boo -> wants RED
    "pikachu_intro": ("pikachu", "[excited] Pika! Pika! Look Artemis! Boing, boing, boing! [giggles] Pika-WHEEE!"),
    "pikachu_ouch": ("pikachu", "[gasps] Pika-BONK! [sad] Ow-ow-ow! Artemis! Pika boo-boo! I want a RED bandaid! RED like my cheeks, please!"),
    "pikachu_protest1": ("pikachu", "[giggles] Pika-hehehe! Oh silly Artemis! That color is so cute, pika-pika, but my rosy cheeks want a RED bandaid! Pika-please, RED!"),
    "pikachu_protest2": ("pikachu", "[giggles] Piii-kaaa! Tickles! Artemis, my silly pika-ears are wiggling for a RED bandaid! RED like my cheeks, please!"),
    "pikachu_protest3": ("pikachu", "[laughs] Pika-giggle! Almost, Doctor Artemis! Can we try a shiny RED bandaid? Pika-please, RED!"),
    "pikachu_remind": ("pikachu", "[playful] Pika-pi? Artemis! Can I have a RED bandaid, please?"),
    "pikachu_heal": ("pikachu", "[excited] Pika-PIII! Yay, Artemis! [giggles] A RED bandaid! Pika-pika-happy! Best doctor ever!"),

    # ELSA (Frozen) - Climbing gym -> Elbow boo-boo -> wants PINK
    "elsa_intro": ("elsa", "[playful] Behold, Artemis! A majestic royal climb! [chuckles] Though these icy heels are definitely not safety-approved!"),
    "elsa_ouch": ("elsa", "[gasps] Oh dear! Whoa! [sad] Ouch, my royal elbow! Artemis, darling, I simply must have a PINK bandaid! Pretty please, PINK!"),
    "elsa_protest1": ("elsa", "[laughs] Oh, how charming, Artemis! A lovely color, truly... though my ridiculously fancy royal elbow is hoping for a sparkly PINK bandaid! Pretty please, PINK?"),
    "elsa_protest2": ("elsa", "[giggles] Oh Artemis, you silly sweetheart! Even an Ice Queen has a secret weakness... my elbow adores PINK! Could we try a PINK bandaid, darling?"),
    "elsa_protest3": ("elsa", "[laughs] Oopsie-daisy! That one gave my elbow the giggles! Would you be a dear, Doctor Artemis, and bring me a fabulous PINK bandaid?"),
    "elsa_remind": ("elsa", "[playful] Artemis, sweetie? My royal elbow is patiently waiting for a PINK bandaid!"),
    "elsa_heal": ("elsa", "[excited] Oh! Magnificent! A glorious PINK bandaid! [laughs] Thank you, Doctor Artemis! Now I can truly let it go! Woo-hoo!"),

    # WOODY (Toy Story) - Bed bouncing -> Knee boo-boo -> wants GREEN
    "woody_intro": ("woody", "[excited] Yeehaw! Watch this, Artemis! Ride 'em, bouncy mattress! Hold onto your hat!"),
    "woody_ouch": ("woody", "[gasps] Whoa there! Flop! [sad] Ouch, my knee! Partner Artemis, I got a boo-boo and I need a GREEN bandaid, please!"),
    "woody_protest1": ("woody", "[laughs] Whoa there, silly partner Artemis! That's a mighty fine color, but my goofy cowboy knee is hollerin' for a GREEN bandaid! Pretty please, GREEN!"),
    "woody_protest2": ("woody", "[laughs] Aw, shucks, Artemis, you made my hat bounce right off from laughing! Could you lasso me a lucky GREEN bandaid, partner?"),
    "woody_protest3": ("woody", "[chuckles] Yee-hee-hee! Good try, Doctor Artemis! My silly boot-scootin' knee is holdin' out for a GREEN bandaid! GREEN, please, partner!"),
    "woody_remind": ("woody", "[playful] Howdy, Artemis! Sheriff Woody is still hoping for a GREEN bandaid, partner!"),
    "woody_heal": ("woody", "[excited] Yeehaw! A GREEN bandaid! [laughs] You've got a friend in me, Doctor Artemis! Best fixer in the whole toy box!"),

    # BUZZ LIGHTYEAR (Toy Story) - Climbing gym -> Arm boo-boo -> wants PURPLE
    "buzz_intro": ("buzz", "[excited] Space Doctor Artemis! Initiating launch sequence from the Rainbow Climbing Tower! To infinity... and..."),
    "buzz_ouch": ("buzz", "[gasps] Whoa! Gravity is still operational! [sad] Ow, my arm! Artemis, space friend, please deploy a PURPLE bandaid!"),
    "buzz_protest1": ("buzz", "[laughs] Delightful choice, Space Doctor Artemis! However, my extremely dramatic Space Ranger arm is politely requesting a galactic PURPLE bandaid! PURPLE, please!"),
    "buzz_protest2": ("buzz", "[chuckles] Ho-ho, silly Artemis! My scanners detect maximum cuteness... and also that my arm really, really wants a PURPLE bandaid! Pretty please, PURPLE!"),
    "buzz_protest3": ("buzz", "[laughs] Nice try, Captain Artemis! To infinity... and a shiny PURPLE bandaid, please! My space suit will thank you!"),
    "buzz_remind": ("buzz", "[playful] Space Doctor Artemis, come in! Still happily awaiting one PURPLE bandaid! Over!"),
    "buzz_heal": ("buzz", "[excited] Mission accomplished! PURPLE bandaid locked in! [laughs] To infinity, and Artemis! You are a certified Space Doctor!"),

    # NUMBERBLOCK THREE - Bed bouncing -> Middle block boo-boo -> wants ORANGE
    "three_intro": ("three", "[excited] Look at me, Artemis! Look at me! One, two, THREE giant bounces!"),
    "three_ouch": ("three", "[gasps] Wobbly-wobble! Bonk! [sad] Oh dear, my middle block! Artemis! I need an ORANGE bandaid! One, two, three, ORANGE for me, please!"),
    "three_protest1": ("three", "[giggles] Oh silly Artemis! One, two, three, that's a lovely color! Wait... my giggly middle block wants an ORANGE bandaid! One, two, three, ORANGE for me, please!"),
    "three_protest2": ("three", "[laughs] Oopsie-wobble! You made my blocks giggle, Artemis! Count with me: one, two, three... let's try the ORANGE bandaid, please!"),
    "three_protest3": ("three", "[giggles] Almost, Doctor Artemis! My silly red blocks are doing a tickle dance for an ORANGE bandaid! ORANGE, please!"),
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
    t0 = time.time()
    ok = 0
    # 3 concurrent workers keeps ElevenLabs rate limits super happy & fast
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:
        futs = [ex.submit(gen_one, item) for item in LINES.items()]
        for fut in concurrent.futures.as_completed(futs):
            key, nbytes = fut.result()
            ok += 1
            if ok % 10 == 0 or ok == len(LINES):
                print(f"Progress: {ok}/{len(LINES)} clips done ({time.time()-t0:.1f}s)")

    total_kb = sum(p.stat().st_size for p in OUT_DIR.glob("*.mp3")) / 1024
    print(f"ALL {ok}/{len(LINES)} ElevenLabs v3 clips generated in {time.time()-t0:.1f}s! Total size: {total_kb:.1f} KB")


if __name__ == "__main__":
    main()
