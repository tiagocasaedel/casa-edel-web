from PIL import Image
D='/home/claude/casa-edel-web/img/portada/'
for k in 'dm':
    for n in '012': i=Image.open(f'/home/claude/cuadra/{k}{n}.png'); print(k,n,i.size); i.save(D+f'cuadra-{k}{n}.webp',quality=84 if n=='2' else 80,alpha_quality=85,method=6)
