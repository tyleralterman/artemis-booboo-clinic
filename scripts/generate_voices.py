#!/usr/bin/env python3
"""
Generate all expressive neural character voices for Artemis's Boo-Boo Clinic!
Uses Microsoft Neural Voices via edge-tts + subtle ffmpeg character EQ/normalization.
"""
import asyncio
import os
import subprocess
from pathlib import Path
import edge_tts

OUT_DIR = Path("/Users/tyleralterman/.gemini/antigravity/scratch/artemis-booboo-clinic/public/audio")
RAW_DIR = Path("/tmp/artemis_raw_audio")
OUT_DIR.mkdir(parents=True, exist_ok=True)
RAW_DIR.mkdir(parents=True, exist_ok=True)

# Character voice profiles: (edge-tts voice, rate, pitch, ffmpeg_filter)
PROFILES = {
    "narrator": (
        "en-US-EmmaMultilingualNeural",
        "+4%",
        "+4Hz",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
    ),
    "finn": (
        "en-US-GuyNeural",
        "+10%",
        "+22Hz",
        "equalizer=f=3000:width_type=o:width=2:g=2,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "jake": (
        "en-US-RogerNeural",
        "+2%",
        "-12Hz",
        "equalizer=f=220:width_type=o:width=1.5:g=3,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "pikachu": (
        "en-US-AnaNeural",
        "+14%",
        "+38Hz",
        "equalizer=f=4000:width_type=o:width=2:g=3,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "elsa": (
        "en-US-AvaMultilingualNeural",
        "-2%",
        "+6Hz",
        "aecho=0.8:0.88:28:0.14,equalizer=f=5000:width_type=o:width=2:g=2.5,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "woody": (
        "en-US-AndrewMultilingualNeural",
        "+2%",
        "-4Hz",
        "equalizer=f=1200:width_type=o:width=1.5:g=2,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "buzz": (
        "en-US-ChristopherNeural",
        "-2%",
        "-10Hz",
        "highpass=f=180,lowpass=f=4800,equalizer=f=2000:width_type=o:width=1.5:g=3.5,aecho=0.8:0.8:14:0.12,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
    "three": (
        "en-GB-MaisieNeural",
        "+6%",
        "+12Hz",
        "equalizer=f=3500:width_type=o:width=2:g=2,loudnorm=I=-15:TP=-1.5:LRA=11",
    ),
}

LINES = {
    # Narrator lines
    "narrator_welcome": ("narrator", "Hi Artemis! Welcome to Artemis's Boo-Boo Clinic! Let's help our silly friends!"),
    "narrator_next": ("narrator", "Yay, Artemis! Who needs a bandaid next?"),
    "narrator_great": ("narrator", "Way to go, Doctor Artemis! You fixed the boo-boo!"),
    "narrator_all_done": ("narrator", "Whoa, Artemis! You helped every single friend! You are the best boo-boo doctor in the whole wide world! Let's play again!"),

    # FINN (Adventure Time) - Bed bouncing -> Knee boo-boo -> wants BLUE
    "finn_intro": ("finn", "Hey Artemis! Watch me bounce on this bed! Algebraic! Higher! Higher!"),
    "finn_ouch": ("finn", "Whoa! Bonk! Ow, my knee! Artemis, help! I need a BLUE bandaid! Only BLUE!"),
    "finn_protest1": ("finn", "What?! Nooo! Artemis, that is NOT blue! My knee has very specific emotional needs! I need a BLUE bandaid!"),
    "finn_protest2": ("finn", "Aaah! Mathematical disaster! Get that color away from my heroic knee! BLUE, Artemis, BLUE!"),
    "finn_protest3": ("finn", "Nope, nope, nope! Unacceptable! My knee literally refuses to heal unless it is BLUE!"),
    "finn_remind": ("finn", "Psst, Artemis! My knee is still waiting for a BLUE bandaid!"),
    "finn_heal": ("finn", "Yes! A BLUE bandaid! Oh my glob, Artemis, you are the greatest doctor in the Land of Ooo! Mathematical!"),

    # JAKE (Adventure Time) - Climbing gym -> Nose boo-boo -> wants YELLOW
    "jake_intro": ("jake", "Check it out, Artemis! I'm climbing to the top like a stretchy noodle giraffe!"),
    "jake_ouch": ("jake", "Whoa-oa-oa! Plop! Ouch, my snout! Artemis, buddy, I need a YELLOW bandaid! Gotta be YELLOW!"),
    "jake_protest1": ("jake", "Whoa, whoa, whoa! Hold the phone, Artemis! That ain't yellow! You're messing with my whole golden aesthetic! Gimme YELLOW!"),
    "jake_protest2": ("jake", "Eww, no way! My nose is allergic to every color except YELLOW! Look at me, I'm melting from pure drama!"),
    "jake_protest3": ("jake", "Buh-buh-buh-NO! Not that one! I need a shiny, glorious, bacon-pancake YELLOW bandaid, Artemis!"),
    "jake_remind": ("jake", "Hey Doctor Artemis! My poor nose is still begging for a YELLOW bandaid!"),
    "jake_heal": ("jake", "Aww yeah! YELLOW bandaid! Makin' bacon pancakes and fixin' boo-boos! Thank you, Doctor Artemis, you're a legend!"),

    # PIKACHU - Bed bouncing -> Ear/cheek boo-boo -> wants RED
    "pikachu_intro": ("pikachu", "Pika! Pika! Look Artemis! Boing, boing, boing! Pika-WHEEE!"),
    "pikachu_ouch": ("pikachu", "Pika-BONK! Ow-ow-ow! Artemis! Pika boo-boo! I want a RED bandaid! RED like my cheeks!"),
    "pikachu_protest1": ("pikachu", "Pika-NOOO! Pika-pika-NO! Artemis! That's not red! I want RED! Pika-CHUUU!"),
    "pikachu_protest2": ("pikachu", "Piii-kaaa?! Nuh-uh! Wrong color! Pika-pout! RED bandaid please, Artemis! RED!"),
    "pikachu_protest3": ("pikachu", "Pika-ewww! Bzzzt! Nope! My sparks only accept a RED bandaid, Artemis! Pika-RED!"),
    "pikachu_remind": ("pikachu", "Pika-pi? Artemis! Can I have a RED bandaid, please?"),
    "pikachu_heal": ("pikachu", "Pika-PIII! Yay, Artemis! A RED bandaid! Pika-pika-happy! Best doctor ever!"),

    # ELSA (Frozen) - Climbing gym -> Elbow boo-boo -> wants PINK (hilarious twist!)
    "elsa_intro": ("elsa", "Behold, Artemis! A majestic royal climb! Though these icy heels are definitely not safety-approved..."),
    "elsa_ouch": ("elsa", "Oh dear! Whoa! Ouch, my royal elbow! Artemis, darling, I simply must have a PINK bandaid! Only PINK!"),
    "elsa_protest1": ("elsa", "Excuse me?! Artemis! That is NOT pink! I am the Queen of Arendelle, and I cannot let it go until I get a PINK bandaid!"),
    "elsa_protest2": ("elsa", "Brrr! Absolutely not! The cold never bothered me anyway, except when someone brings the wrong color! PINK, Artemis! Sparkling PINK!"),
    "elsa_protest3": ("elsa", "Gasp! The audacity! Put that away at once! Only a fabulous PINK bandaid may touch this royal boo-boo!"),
    "elsa_remind": ("elsa", "Artemis, sweetie? My royal elbow is patiently waiting for a PINK bandaid!"),
    "elsa_heal": ("elsa", "Oh! Magnificent! A glorious PINK bandaid! Thank you, Doctor Artemis! Now I can truly let it go! Woo-hoo!"),

    # WOODY (Toy Story) - Bed bouncing -> Knee/boot boo-boo -> wants GREEN
    "woody_intro": ("woody", "Yeehaw! Watch this, Artemis! Ride 'em, bouncy mattress! Hold onto your hat!"),
    "woody_ouch": ("woody", "Whoa there! Flop! Ouch, my knee! Partner Artemis, I got a boo-boo and I need a GREEN bandaid!"),
    "woody_protest1": ("woody", "Whoa there, partner! Hold your horses, Artemis! That ain't green! This boo-boo ONLY respects a GREEN bandaid!"),
    "woody_protest2": ("woody", "Whoa-ho-ho, no siree! Reach for the sky, and put that wrong color right back! I need GREEN, Artemis, GREEN!"),
    "woody_protest3": ("woody", "Aw, horsefeathers! Artemis, are you trying to pull a fast one on Sheriff Woody? Gimme that GREEN bandaid, partner!"),
    "woody_remind": ("woody", "Howdy, Artemis! Sheriff Woody still needs a GREEN bandaid, partner!"),
    "woody_heal": ("woody", "Yeehaw! GREEN bandaid! You've got a friend in me, Doctor Artemis! Best fixer in the whole toy box!"),

    # BUZZ LIGHTYEAR (Toy Story) - Climbing gym -> Arm/helmet boo-boo -> wants PURPLE
    "buzz_intro": ("buzz", "Space Doctor Artemis! Initiating launch sequence from the Rainbow Climbing Tower! To infinity, and..."),
    "buzz_ouch": ("buzz", "Whoa! Gravity is still operational! Ow, my arm! Artemis, emergency! Deploy a PURPLE bandaid!"),
    "buzz_protest1": ("buzz", "Red alert! Red alert! Artemis, abort mission! That is NOT purple! Star Command regulations strictly require a PURPLE bandaid!"),
    "buzz_protest2": ("buzz", "Negative, Space Doctor Artemis! My scanners detect an unauthorized bandaid color! Deploy the PURPLE bandaid immediately!"),
    "buzz_protest3": ("buzz", "Falling with style was part of the plan, but THAT color is NOT! PURPLE, Artemis! For the safety of the galaxy!"),
    "buzz_remind": ("buzz", "Space Doctor Artemis, come in! Still awaiting one PURPLE bandaid! Over!"),
    "buzz_heal": ("buzz", "Mission accomplished! PURPLE bandaid locked in! To infinity, and Artemis! You are a certified Space Doctor!"),

    # NUMBERBLOCK THREE - Bed bouncing -> Middle block boo-boo -> wants ORANGE
    "three_intro": ("three", "Look at me, Artemis! Look at me! One, two, THREE giant bounces!"),
    "three_ouch": ("three", "Wobbly-wobble! Bonk! Oh dear, my middle block! Artemis! I need an ORANGE bandaid! One, two, three, ORANGE for me!"),
    "three_protest1": ("three", "One, two, three, NOOO! Artemis, that's not orange! Look at me! I am Numberblock Three and I ONLY want an ORANGE bandaid!"),
    "three_protest2": ("three", "Oh, fiddlesticks! Wrong color, Artemis! Count with me: one, two, three, bring the ORANGE one, please!"),
    "three_protest3": ("three", "No, no, no! Three times NO! My blocks are wobbling with drama! ORANGE, Artemis, ORANGE!"),
    "three_remind": ("three", "One, two, three! Artemis, please give me an ORANGE bandaid!"),
    "three_heal": ("three", "One! Two! Three! Hooray! An ORANGE bandaid! Look at me, Artemis! You are THREE times the best doctor ever! Ta-da!"),
}


async def gen_one(sem, key, char_id, text):
    voice, rate, pitch, af = PROFILES[char_id]
    raw_path = RAW_DIR / f"{key}.mp3"
    out_path = OUT_DIR / f"{key}.mp3"
    if out_path.exists() and out_path.stat().st_size > 1500:
        return key, "cached"
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                await comm.save(str(raw_path))
                # Apply subtle audio polish & compact 48k mono mp3 for instant web loading
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-loglevel", "error",
                        "-i", str(raw_path),
                        "-af", af,
                        "-ac", "1", "-ar", "24000", "-b:a", "48k",
                        str(out_path),
                    ],
                    check=True,
                )
                return key, "ok"
            except Exception as e:
                if attempt == 2:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))


async def main():
    sem = asyncio.Semaphore(6)
    tasks = [gen_one(sem, k, c, t) for k, (c, t) in LINES.items()]
    results = await asyncio.gather(*tasks)
    ok = sum(1 for _, s in results if s in ("ok", "cached"))
    total_bytes = sum(p.stat().st_size for p in OUT_DIR.glob("*.mp3"))
    print(f"Generated {ok}/{len(LINES)} voice clips! Total audio size: {total_bytes / 1024:.1f} KB")


if __name__ == "__main__":
    asyncio.run(main())
