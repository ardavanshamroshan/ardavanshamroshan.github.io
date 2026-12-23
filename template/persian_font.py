"""Generate the shared web face, retaining contextual shaping and the weight axis."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

base = Path(__file__).resolve().parents[1] / "library"
font = TTFont(base / "Estedad-Variable.woff2")
options = subset.Options()
options.name_IDs = ["*"]
small = subset.Subsetter(options=options)
small.populate(unicodes=[*range(256), *range(0x600,0x700), *range(0x750,0x780),
                         *range(0x870,0x900), *range(0x2000,0x2070), *range(0x20a0,0x20d0),
                         *range(0x2190,0x2200), 0xfdfc, 0xfeff])
small.subset(font)
instantiateVariableFont(font, {"KSHD": 100}, inplace=True)
for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16, 25):
        record.string = ("DirectoryPersian" if record.nameID in (6, 25)
                         else "Directory Persian").encode(record.getEncoding())
font.flavor = "woff2"
font.save(base / "persian.woff2")
