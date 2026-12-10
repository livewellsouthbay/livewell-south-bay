I='../assets/img/'
def card(cls):
    return f'''
<div class="{cls}">
  <div class="top"><img class="logo" src="{I}horizontal-logo.png" alt="Live Well South Bay"></div>
  <h1>A Plant&#8209;Based Lifestyle<br>Speaker Series</h1>
  <p class="sub"><b>Can food help you feel better?</b> Find out from the experts. Then taste for yourself.</p>
  <div class="pills"><span>Expert talks</span><span>Live cooking demos</span><span>Book signings</span><span>Raffles and door prizes</span></div>
  <div class="feature">
    <div class="leaf"><img src="{I}michael-greger.jpg" alt="" style="object-position:50% 30%"></div>
    <div><p class="meet">Meet New York Times bestselling author</p><h2>Dr. Michael<br>Greger</h2><p class="talk">How Not to Hurt</p><p class="date">Sunday, Feb. 28</p></div>
    <div class="food"><img src="{I}food-bowl-sweet-potato.jpg" alt=""></div>
  </div>
  <p class="label">Plus expert speakers</p>
  <div class="docs">
    <div class="doc"><div class="leaf"><img src="{I}brenda-davis.jpg" alt=""></div><div><b>Brenda Davis, RD</b><span>Thrive at 50 and Beyond<br>Sunday, Feb. 21</span></div></div>
    <div class="doc"><div class="leaf ph">Photo</div><div><b>Dr. Angie Sadeghi</b><span>Your Gut Microbiome<br>Sunday, Mar. 7</span></div></div>
    <div class="doc"><div class="leaf"><img src="{I}brooke-goldner.jpg" alt="" style="object-position:50% 20%"></div><div><b>Dr. Brooke Goldner</b><span>Hyper-Nourish and Move<br>Sunday, Mar. 14</span></div></div>
  </div>
  <div class="mid">
    {'''<div class="learn"><p class="label">Learn how to</p><ul><li>Lower blood sugar</li><li>Reduce “bad” LDL cholesterol</li><li>Tame chronic inflammation</li><li>Minimize joint pain</li></ul><p class="closer">And most importantly, enjoy life at any age.</p></div>'''}
    <div><p class="label">Featured chefs</p>
      <div class="chefs">
        <div class="chef"><div class="ring"><img src="{I}eydie-desser.jpg" alt=""></div><b>Eydie Desser</b><span>Feb. 21</span></div>
        <div class="chef"><div class="ring"><img src="{I}chef-aj.jpg" alt="" style="object-position:50% 20%"></div><b>Chef AJ</b><span>Feb. 28</span></div>
        <div class="chef"><div class="ring"><img src="{I}ayesha-sherzai.jpg" alt=""></div><b>Dr. Ayesha Sherzai</b><span>Mar. 7</span></div>
        <div class="chef"><div class="ring"><img src="{I}brooke-goldner-smoothie.jpg" alt=""></div><b>Dr. Brooke Goldner</b><span>Mar. 14</span></div>
      </div>
    </div>
  </div>
  <div class="bar">
    <div><p class="when">Sundays, 5 to 7 p.m.</p><p class="dates">Feb. 21 and 28, Mar. 7 and 14, 2027</p><p class="where">South Bay Adventist Church, 401 S. Prospect Ave., Redondo Beach. Free parking.</p><p class="extra">Free, fun and engaging health lectures, live cooking demos, book signings, raffles, door prizes and more.</p></div>
    <div class="save"><div class="qr"><img src="qr.svg" alt=""></div><div><p class="cta">Save your free seat</p><p class="url">livewellsouthbay.vercel.app</p></div></div>
  </div>
</div>'''
t=open('flyer.html').read()
open('full.html','w').write(t.replace('<!--CONTENT-->',card('page')))
open('half.html','w').write(t.replace('<!--CONTENT-->',card('half')))
open('twoup.html','w').write(t.replace('<!--CONTENT-->','<div class="sheet">'+card('half')+card('half')+'</div>'))
