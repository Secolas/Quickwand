# Builds the intro's pictures from the chosen PixelLab ones (no API calls):
#   art/intro.png  the logo book opening, 9 frames of 64 x 64 (raw/logo/open_11.png, PixelLab animate-with-text-v3 from book_11),
#                  its grey-brown pages recoloured to the game's parchment (PL.paper)
#   art/logo.png   the logo and favicon: two crossed wands with sparking tips (raw/logo/wands_11.png, create-image-pixen)
import os
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));R=os.path.join(HERE,'raw','logo')
PAGE={(143,119,89):(230,214,176),(183,169,143):(238,224,190)}   # page -> PL.paper[1], page edge -> PL.paper[0]
s=Image.open(os.path.join(R,'open_11.png')).convert('RGBA');px=s.load()
for y in range(s.height):
    for x in range(s.width):
        p=px[x,y]
        if p[3] and p[:3] in PAGE:px[x,y]=PAGE[p[:3]]+(p[3],)
s.save(os.path.join(HERE,'intro.png'),optimize=True)
l=Image.open(os.path.join(R,'wands_11.png')).convert('RGBA');l.save(os.path.join(HERE,'logo.png'),optimize=True)
print('intro.png',s.size,'logo.png',l.size)
