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
    "finn_protest1": ("finn", "Haha, ooh, silly Artemis! That one's super pretty, wait, my goofy knee is whispering to me! It says, please give me a BLUE bandaid! Hehe, BLUE please!"),
    "finn_protest2": ("finn", "Whoa-ho-ho! Nice try, Doctor Artemis, you silly goose! My dramatic little knee only knows how to heal with BLUE! Pretty please, BLUE!"),
    "finn_protest3": ("finn", "Hehe, wait a second, Artemis! That color tickles my knee! Can we try a sparkly BLUE bandaid instead? Yay!"),
    "finn_remind": ("finn", "Psst, Artemis! My knee is still waiting for a BLUE bandaid!"),
    "finn_heal": ("finn", "Yes! A BLUE bandaid! Oh my glob, Artemis, you are the greatest doctor in the Land of Ooo! Mathematical!"),

    # JAKE (Adventure Time) - Climbing gym -> Nose boo-boo -> wants YELLOW
    "jake_intro": ("jake", "Check it out, Artemis! I'm climbing to the top like a stretchy noodle giraffe!"),
    "jake_ouch": ("jake", "Whoa-oa-oa! Plop! Ouch, my snout! Artemis, buddy, I need a YELLOW bandaid! Gotta be YELLOW!"),
    "jake_protest1": ("jake", "Hahaha, oh Artemis, you're cracking me up! That's a snazzy color, buddy, but my silly old snout is dreaming of bacon-pancake YELLOW! Can I have a YELLOW one, please?"),
    "jake_protest2": ("jake", "Whoa-ho, nice one, Doctor Artemis! Look, my goofy nose is doing a wiggly dance because it's waiting for YELLOW! Pretty please, YELLOW!"),
    "jake_protest3": ("jake", "Hehe, you're a cheeky little doctor, Artemis! I love that color, truly, but my nose is super picky and wants sunny YELLOW! YELLOW, please!"),
    "jake_remind": ("jake", "Hey Doctor Artemis! My poor nose is still begging for a YELLOW bandaid!"),
    "jake_heal": ("jake", "Aww yeah! YELLOW bandaid! Makin' bacon pancakes and fixin' boo-boos! Thank you, Doctor Artemis, you're a legend!"),

    # PIKACHU - Bed bouncing -> Ear/cheek boo-boo -> wants RED
    "pikachu_intro": ("pikachu", "Pika! Pika! Look Artemis! Boing, boing, boing! Pika-WHEEE!"),
    "pikachu_ouch": ("pikachu", "Pika-BONK! Ow-ow-ow! Artemis! Pika boo-boo! I want a RED bandaid! RED like my cheeks!"),
    "pikachu_protest1": ("pikachu", "Pika-hehehe! Oh silly Artemis! That color is cute, pika-pika, but my rosy cheeks want a RED bandaid! Pika-please, RED!"),
    "pikachu_protest2": ("pikachu", "Piii-kaaa, heehee! Tickles! Artemis, my silly pika-ears are wiggling for a RED bandaid! RED like my cheeks, please!"),
    "pikachu_protest3": ("pikachu", "Pika-giggle! Almost, Doctor Artemis! Can we try a shiny RED bandaid? Pika-please, RED!"),
    "pikachu_remind": ("pikachu", "Pika-pi? Artemis! Can I have a RED bandaid, please?"),
    "pikachu_heal": ("pikachu", "Pika-PIII! Yay, Artemis! A RED bandaid! Pika-pika-happy! Best doctor ever!"),

    # ELSA (Frozen) - Climbing gym -> Elbow boo-boo -> wants PINK (hilarious twist!)
    "elsa_intro": ("elsa", "Behold, Artemis! A majestic royal climb! Though these icy heels are definitely not safety-approved..."),
    "elsa_ouch": ("elsa", "Oh dear! Whoa! Ouch, my royal elbow! Artemis, darling, I simply must have a PINK bandaid! Only PINK!"),
    "elsa_protest1": ("elsa", "Oh, haha, how charming, Artemis! A lovely color, truly, though my ridiculously fancy royal elbow is hoping for a sparkly PINK bandaid! Pretty please, PINK?"),
    "elsa_protest2": ("elsa", "Tee-hee, oh Artemis, you silly sweetheart! Even an Ice Queen has a secret weakness, my elbow adores PINK! Could we try a PINK bandaid, darling?"),
    "elsa_protest3": ("elsa", "Haha, oopsie-daisy! That one gave my elbow the giggles! Would you be a dear, Doctor Artemis, and bring me a fabulous PINK bandaid?"),
    "elsa_remind": ("elsa", "Artemis, sweetie? My royal elbow is patiently waiting for a PINK bandaid!"),
    "elsa_heal": ("elsa", "Oh! Magnificent! A glorious PINK bandaid! Thank you, Doctor Artemis! Now I can truly let it go! Woo-hoo!"),

    # WOODY (Toy Story) - Bed bouncing -> Knee/boot boo-boo -> wants GREEN
    "woody_intro": ("woody", "Yeehaw! Watch this, Artemis! Ride 'em, bouncy mattress! Hold onto your hat!"),
    "woody_ouch": ("woody", "Whoa there! Flop! Ouch, my knee! Partner Artemis, I got a boo-boo and I need a GREEN bandaid!"),
    "woody_protest1": ("woody", "Hahaha, whoa there, silly partner Artemis! That's a mighty fine color, but my goofy cowboy knee is hollerin' for a GREEN bandaid! Pretty please, GREEN!"),
    "woody_protest2": ("woody", "Aw, shucks, Artemis, you made my hat bounce right off from laughing! Could you lasso me a lucky GREEN bandaid, partner?"),
    "woody_protest3": ("woody", "Yee-hee-hee! Good try, Doctor Artemis! My silly boot-scootin' knee is holdin' out for a GREEN bandaid! GREEN, please, partner!"),
    "woody_remind": ("woody", "Howdy, Artemis! Sheriff Woody still needs a GREEN bandaid, partner!"),
    "woody_heal": ("woody", "Yeehaw! GREEN bandaid! You've got a friend in me, Doctor Artemis! Best fixer in the whole toy box!"),

    # BUZZ LIGHTYEAR (Toy Story) - Climbing gym -> Arm/helmet boo-boo -> wants PURPLE
    "buzz_intro": ("buzz", "Space Doctor Artemis! Initiating launch sequence from the Rainbow Climbing Tower! To infinity, and..."),
    "buzz_ouch": ("buzz", "Whoa! Gravity is still operational! Ow, my arm! Artemis, emergency! Deploy a PURPLE bandaid!"),
    "buzz_protest1": ("buzz", "Haha! Delightful choice, Space Doctor Artemis! However, my extremely dramatic Space Ranger arm is requesting a galactic PURPLE bandaid! PURPLE, please!"),
    "buzz_protest2": ("buzz", "Ho-ho, silly Artemis! My sensors detect maximum cuteness, and also that my arm really, really wants a PURPLE bandaid! Pretty please, PURPLE!"),
    "buzz_protest3": ("buzz", "Hehe, nice try, Captain Artemis! To infinity, and a shiny PURPLE bandaid, please! My space suit will thank you!"),
    "buzz_remind": ("buzz", "Space Doctor Artemis, come in! Still awaiting one PURPLE bandaid! Over!"),
    "buzz_heal": ("buzz", "Mission accomplished! PURPLE bandaid locked in! To infinity, and Artemis! You are a certified Space Doctor!"),

    # NUMBERBLOCK THREE - Bed bouncing -> Middle block boo-boo -> wants ORANGE
    "three_intro": ("three", "Look at me, Artemis! Look at me! One, two, THREE giant bounces!"),
    "three_ouch": ("three", "Wobbly-wobble! Bonk! Oh dear, my middle block! Artemis! I need an ORANGE bandaid! One, two, three, ORANGE for me!"),
    "three_protest1": ("three", "Hee-hee-hee! Oh silly Artemis! One, two, three, that's a lovely color, wait, my giggly middle block wants an ORANGE bandaid! One, two, three, ORANGE for me, please!"),
    "three_protest2": ("three", "Haha, oopsie-wobble! You made my blocks giggle, Artemis! Count with me: one, two, three, let's try the ORANGE bandaid, please!"),
    "three_protest3": ("three", "Tee-hee! Almost, Doctor Artemis! My silly red blocks are doing a tickle dance for an ORANGE bandaid! ORANGE, please!"),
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
