"""Derive the 9:16 Instagram Reels layout from the 16:9 film (same timeline, voice and cues)."""
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()


def rep(a, b):
    global s
    assert a in s, a[:70]
    s = s.replace(a, b, 1)


# Group photos become a wide band across the middle; text sits below on olive.
rep('<section class="scene" id="s5"><div class="photo shade-strong">', '<section class="scene band bg-olive" id="s5"><div class="photo">')
rep('<section class="scene" id="s10"><div class="photo shade-strong">', '<section class="scene band bg-olive" id="s10"><div class="photo">')
# Keep the subject in frame on full-height crops.
rep('<img src="img/pavlova-kitchen.webp" alt="" style="object-position:50% 45%">', '<img src="img/pavlova-kitchen.webp" alt="" style="object-position:24% 50%">')
rep('<img src="img/villa-golden.webp" alt="" style="object-position:50% 55%">', '<img src="img/villa-golden.webp" alt="" style="object-position:56% 55%">')
rep('<img src="img/mamoul-ingredients.webp" alt="">', '<img src="img/mamoul-ingredients.webp" alt="" style="object-position:58% 60%">')
rep('<img src="img/knafeh-hero.webp" alt="">', '<img src="img/knafeh-hero.webp" alt="" style="object-position:48% 50%">')

VERTICAL_CSS = '''
  /* ---- 9:16 Instagram Reels layout (1080 x 1920) ----
     Text stays inside the Reels safe area: clear of the top ~220px, the bottom ~440px
     (caption, audio, username) and the right-edge buttons. */
  html, body, #stage { width: 1080px; height: 1920px; }
  .t-xl { font-size: 124px; } .t-l { font-size: 104px; } .t-m { font-size: 74px; } .t-s { font-size: 58px; }
  .sans { font-size: 20px; }
  .bl { left: 84px; right: 150px; bottom: 470px; }
  .shade::after { background: linear-gradient(0deg, rgba(24,26,19,.82) 0%, rgba(24,26,19,.5) 28%, rgba(24,26,19,0) 52%); }
  .shade-strong::after { background: linear-gradient(0deg, rgba(24,26,19,.92) 0%, rgba(24,26,19,.66) 30%, rgba(24,26,19,.2) 50%, rgba(24,26,19,0) 62%); }
  .fws { flex-direction: column; gap: 0; }
  .fws .w { font-size: 190px; }
  .frame { width: 700px; height: 1050px; top: 40.5%; }
  .cut[data-kind=frame] .label { bottom: 440px; }
  .label { left: 84px; bottom: 470px; font-size: 64px; }
  .split-text { left: 84px; top: 250px; transform: none; width: 900px; }
  .split-text .serif { font-size: 86px !important; }
  .split-frame { left: 50%; right: auto; top: auto; bottom: 430px; width: 640px; height: 900px; transform: translateX(-50%); }
  .logo { width: 560px; }
  .women { width: 260px; }
  .aside { font-size: 50px; }
  .center .serif.t-l { font-size: 124px; }
  #s11 .center .serif.t-l { font-size: 100px; }
  #s12 .serif.t-s { font-size: 66px; }
  /* Band layout for group photos */
  .band .photo { top: 470px; bottom: auto; height: 760px; }
  .band .bl { bottom: 440px; }
'''
rep('</style>', VERTICAL_CSS + '</style>')
rep('<title>Three by Eva — Let the story unfold</title>', '<title>Three by Eva — Let the story unfold (9:16)</title>')
open(dst, 'w').write(s)
print('vertical layout written')
