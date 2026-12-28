"""Contact sheet for checking the art by eye. Needs the files make_portraits.py wrote.
Usage: python3 make_sheet.py <art folder> <out.png> <columns> <scale> name[+prop] ...
Example: python3 make_sheet.py art/cast sheet.png 4 7 fo_kev fo_kev+mic cpt_moreau+boat"""
from PIL import Image
import sys
art,out,cols,sc=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); names=sys.argv[5:]
z=48*sc; g=sc*3; rows=-(-len(names)//cols)
s=Image.new('RGB',(cols*(z+g)+g,rows*(z+g)+g),(14,10,5))
for i,k in enumerate(names):
    who,*props=k.split('+'); im=Image.open(f'{art}/{who}.png').convert('RGBA')
    for q in props: im.alpha_composite(Image.open(f'{art}/props/{q}.png'))
    s.paste(im.convert('RGB').resize((z,z),0),(g+(i%cols)*(z+g),g+(i//cols)*(z+g)))
s.save(out)
