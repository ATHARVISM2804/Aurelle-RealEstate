#!/usr/bin/env python3
"""Portrait frame tier for phones: assets/seq/<film>/pt/ (608 x 1080 AVIF).

The films are 16:9. A phone held upright shows only the middle quarter of a
landscape frame, so the landscape `sd` tier gives it a 332 x 720 picture. This
cuts a 9:16 window out of the 1920 x 1080 `hd` frames instead, which gives the
same phone 499 x 1080, and lets the window follow the subject (the tower, the
bed, the skyline) rather than sit dead centre.

    python tools/make-frames-portrait.py            # both films
    python tools/make-frames-portrait.py hero       # one film
    python tools/make-frames-portrait.py --sheet    # also write a contact sheet per film

Needs ffmpeg (with libaom-av1) on PATH. Works on Windows, macOS and Linux.

TRACK: for each film, (hd frame number, x of the window's centre in the 1920 px
frame). Between two entries the window glides (smoothstep); neither film has a
hard cut, so it never jumps. To re-frame a scene, edit the numbers and run again.
"""
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_W, SRC_H = 1920, 1080
OUT_W, OUT_H = 608, 1080          # 9:16
STEP = 2                          # every 2nd hd frame: the odd files are the original (not interpolated) frames
CRF = 32                          # libaom quantiser; ~0.985 SSIM against the hd source

TRACK = {
    # arrival: skyline over the clouds, then the tower
    'hero': [(1, 955), (340, 960), (365, 992), (540, 992), (600, 958), (717, 955)],
    # tour: entrance, lobby, lift, living room, bedroom, balcony, roof terrace
    'tour': [(1, 950), (97, 960), (121, 960), (145, 942), (217, 945), (241, 925), (265, 932), (289, 960),
             (313, 985), (337, 985), (361, 960), (409, 960), (433, 780), (505, 780), (553, 980), (577, 1140),
             (601, 1040), (625, 995), (649, 960), (673, 940), (697, 930), (721, 930), (745, 960), (896, 960)],
}


def centre_x(track, n):
    """Window centre for hd frame n: smoothstep between the two nearest entries."""
    if n <= track[0][0]:
        return track[0][1]
    for (a, xa), (b, xb) in zip(track, track[1:]):
        if a <= n <= b:
            t = (n - a) / (b - a)
            t = t * t * (3 - 2 * t)
            return xa + (xb - xa) * t
    return track[-1][1]


def crop_x(track, n):
    x = round(centre_x(track, n) - OUT_W / 2)
    return max(0, min(SRC_W - OUT_W, x))


def encode(job):
    src, dst, x = job
    cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src,
           '-vf', f'crop={OUT_W}:{OUT_H}:{x}:0,format=yuv420p',
           '-c:v', 'libaom-av1', '-still-picture', '1', '-usage', 'allintra', '-cpu-used', '6',
           '-crf', str(CRF), '-b:v', '0',
           # the hd frames are full-range sRGB; say so, or phones show them washed out
           '-color_range', 'pc', '-colorspace', 'smpte170m', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1',
           '-f', 'avif', dst]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(dst):
        raise RuntimeError(f'{src}: {r.stderr.strip()[-400:]}')
    return os.path.getsize(dst)


def sheet(film, out_dir, count):
    """A contact sheet of every 12th portrait frame, to check the framing by eye."""
    lst = os.path.join(out_dir, '_sheet.txt')
    picks = list(range(1, count + 1, 12))
    with open(lst, 'w') as f:
        f.write('ffconcat version 1.0\n')
        for i in picks:
            f.write(f"file '{os.path.join(out_dir, f'{i:04d}.avif').replace(os.sep, '/')}'\nduration 1\n")
    cols = 10
    rows = -(-len(picks) // cols)
    dst = os.path.join(ROOT, 'tools', f'_portrait-{film}.jpg')
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst,
                    '-vf', f'scale=152:270,tile={cols}x{rows}', '-frames:v', '1', dst], check=True)
    os.remove(lst)
    print(f'  sheet: {dst}')


def build(film, want_sheet):
    src_dir = os.path.join(ROOT, 'assets', 'seq', film, 'hd')
    out_dir = os.path.join(ROOT, 'assets', 'seq', film, 'pt')
    total = json.load(open(os.path.join(src_dir, 'manifest.json')))['count']
    os.makedirs(out_dir, exist_ok=True)
    for f in os.listdir(out_dir):
        if f.endswith('.avif'):
            os.remove(os.path.join(out_dir, f))
    jobs = []
    for k, n in enumerate(range(1, total + 1, STEP)):
        jobs.append((os.path.join(src_dir, f'{n:04d}.avif'), os.path.join(out_dir, f'{k + 1:04d}.avif'), crop_x(TRACK[film], n)))
    with ThreadPoolExecutor(max_workers=max(2, (os.cpu_count() or 4) - 2)) as ex:
        sizes = list(ex.map(encode, jobs))
    with open(os.path.join(out_dir, 'manifest.json'), 'w') as f:
        f.write(json.dumps({'count': len(jobs), 'width': OUT_W, 'height': OUT_H, 'ext': 'avif'}) + '\n')
    print(f'{film}: {len(jobs)} frames, {sum(sizes) / 1e6:.1f} MB, {sum(sizes) / len(sizes) / 1000:.0f} KB a frame')
    if want_sheet:
        sheet(film, out_dir, len(jobs))


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    for film in (args or list(TRACK)):
        build(film, '--sheet' in sys.argv)
