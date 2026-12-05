"""Records every sentence of the game with a Microsoft neural voice into docs/v/<id>.mp3.

Usage:
    node tools/phrases.js > phrases.jsonl
    python tools/voices.py phrases.jsonl [--voice de-DE-SeraphinaMultilingualNeural] [--rate=-8%] [--force]

Existing files are kept unless --force is given, so adding words only records the new ones.
Needs the edge-tts package (pip install edge-tts).
"""

import argparse
import asyncio
import json
import pathlib

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "v"


async def record(item, voice, rate, pitch, force, gate, done):
    path = OUT / f"{item['id']}.mp3"
    if path.exists() and not force:
        return
    async with gate:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(item["text"], voice, rate=rate, pitch=pitch).save(str(path))
                done.append(item["text"])
                return
            except Exception as error:  # the service sometimes drops a connection; try again
                if attempt == 3:
                    print(f"FAILED {item['text']!r}: {error}")
                await asyncio.sleep(1.5 * (attempt + 1))


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("phrases")
    parser.add_argument("--voice", default="de-DE-SeraphinaMultilingualNeural")
    parser.add_argument("--rate", default="-8%")
    parser.add_argument("--pitch", default="+0Hz")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    items = [json.loads(line) for line in open(args.phrases, encoding="utf-8") if line.strip()]
    OUT.mkdir(parents=True, exist_ok=True)
    gate = asyncio.Semaphore(6)
    done = []
    await asyncio.gather(*(record(i, args.voice, args.rate, args.pitch, args.force, gate, done) for i in items))

    wanted = {f"{i['id']}.mp3" for i in items}
    stale = [p for p in OUT.glob("*.mp3") if p.name not in wanted]
    for p in stale:
        p.unlink()
    print(f"phrases: {len(items)}, recorded now: {len(done)}, removed old: {len(stale)}")


if __name__ == "__main__":
    asyncio.run(main())
