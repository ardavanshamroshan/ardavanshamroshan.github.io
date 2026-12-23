"""Build the small variable Latin face. The original handles other scripts."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

base = Path(__file__).resolve().parents[1] / "library"
font = TTFont(base / "IBMPlexMono-Var-Roman-6UH-6Itl.woff2")
options = subset.Options()
options.name_IDs = ["*"]
small = subset.Subsetter(options=options)
small.populate(unicodes=[*range(256), *range(0x2000,0x20A0), *range(0x2190,0x2300), *range(0x2500,0x25A0)])
small.subset(font)
for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16, 25):
        record.string = ("DirectoryMono" if record.nameID in (6, 25)
                         else "Directory Mono").encode(record.getEncoding())
font.flavor = "woff2"
font.save(base / "mono-latin.woff2")
