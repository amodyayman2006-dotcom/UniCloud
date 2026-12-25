from PIL import Image,ImageDraw,ImageFilter
import sys
S=1024
mark=Image.open(sys.argv[1]).convert('L').point(lambda v:max(0,min(255,(190-v)*3)));mark=mark.crop(mark.getbbox())
def icon(scale):
    g=Image.new('RGB',(2,2));g.putdata([(27,37,89),(66,99,235),(66,99,235),(121,80,242)]);bg=g.resize((S,S),Image.BILINEAR).convert('RGBA')
    glow=Image.new('L',(S,S),0);ImageDraw.Draw(glow).ellipse((-200,-420,900,420),fill=70);bg.paste((255,255,255),(0,0),glow.filter(ImageFilter.GaussianBlur(90)))
    m=mark.copy();m.thumbnail((int(S*scale),)*2,Image.LANCZOS);p=((S-m.width)//2,(S-m.height)//2)
    sh=Image.new('L',(S,S),0);sh.paste(m,(p[0],p[1]+22));bg.paste((10,16,60),(0,0),sh.filter(ImageFilter.GaussianBlur(18)).point(lambda v:v//2))
    bg.paste((255,255,255),p,m);return bg
r=Image.new('L',(S,S),0);ImageDraw.Draw(r).rounded_rectangle((0,0,S-1,S-1),230,fill=255)
a=icon(.68);a.putalpha(r)
for n,s,im in [('logo',512,a),('icon-192',192,a),('icon-512',512,a),('maskable',512,icon(.54)),('apple',180,icon(.66))]:im.resize((s,s),Image.LANCZOS).save(f'public/{n}.png')
import json
for c,(x,y) in {'violet':((76,29,149),(147,51,234)),'green':((6,60,50),(5,150,105)),'rose':((110,16,50),(225,29,72))}.items():
    ramp=Image.linear_gradient('L').resize((S,S)).rotate(45);base=Image.composite(Image.new('RGBA',(S,S),y+(255,)),Image.new('RGBA',(S,S),x+(255,)),ramp)
    m=mark.copy();m.thumbnail((int(S*.62),)*2);base.paste((255,255,255),((S-m.width)//2,(S-m.height)//2),m)
    for n,s in [('192',192),('512',512),('apple',180)]:base.resize((s,s)).save(f'public/{c}-{n}.png')
    man=json.load(open('public/manifest.webmanifest'));man['theme_color']='#%02x%02x%02x'%y;man['icons']=[{'src':f'{c}-{s}.png','sizes':f'{s}x{s}','type':'image/png'} for s in (192,512)];json.dump(man,open(f'public/{c}.webmanifest','w'))
