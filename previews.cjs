// Render link preview layouts with the same fonts and local models as the wiki.
const fs = require('node:fs');
const path = require('node:path');

module.exports = async function previews(browser, source, origin) {
  const cards = await source.evaluate(() => {
    const cards = [{id:'wiki', title:'Tower Defense Elite', category:'Official Wiki',
      art:[towerList[2].image,towerList[0].image,towerList[4].image]}];
    for (const t of towerList) {
      cards.push({id:t.id,title:t.name,category:t.category + ' tower',art:[t.image]});
      const probe = document.body.appendChild(document.createElement('span'));
      probe.dataset.category = t.category;
      cards.at(-1).color = getComputedStyle(probe).getPropertyValue('--tier').trim();
      probe.remove();
    }
    for (const e of enemyList.filter(e => e.image)) {
      cards.push({id:e.id,title:e.name,category:e.size === 'Boss' ? 'Boss' : 'Enemy',art:[e.image],color:'#ff8977'});
    }
    for (const m of modeList) {
      cards.push({id:m.id,title:m.name,category:'Gamemode · ' + m.waves.length + ' waves',
        art:[finalBoss(m).image],color:'#ffce75'});
    }
    return cards;
  });
  const dir = path.join(__dirname,'assets/previews');
  fs.mkdirSync(dir,{recursive:true});
  const page = await browser.newPage({viewport:{width:1200,height:630}});
  await page.route('**/*',route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !url.pathname.startsWith('/assets/')) return route.abort();
    return route.fulfill({path:path.join(__dirname,url.pathname)});
  });
  await page.setContent(`<base href="${origin}/"><style>
    @font-face { font-family: Ubuntu; src:url('/assets/fonts/ubuntu-latin-700-normal.woff2') }
    body { margin:0; color:white; background:#191920; font:32px Ubuntu }
    main { position:relative; isolation:isolate; display:grid; height:630px; align-content:center; padding-left:70px;
      background:radial-gradient(circle at 79% 50%,color-mix(in srgb,var(--accent) 26%,transparent),transparent 53%) }
    main::before,main::after { content:""; position:absolute; z-index:-1; inset:0 }
    main::before { background:radial-gradient(#ffffff1c 2px,transparent 2.5px) center / 28px 28px;
      mask-image:linear-gradient(to right,transparent 25%,black) }
    main::after { inset:85px 60px auto auto; width:460px; height:460px; border-radius:50%;
      background:color-mix(in srgb,var(--accent) 14%,#292831); border:2px solid color-mix(in srgb,var(--accent) 55%,transparent);
      box-shadow:0 0 0 36px #ffffff08,0 0 0 38px #ffffff18,0 0 0 92px #ffffff05 }
    header { display:flex; align-items:center; gap:18px; font-size:29px; color:#e4dbe8; margin-bottom:40px }
    header img { width:160px; margin-left:-14px }
    b { font-size:27px; color:var(--accent); text-transform:uppercase; letter-spacing:3px }
    h1 { width:605px; font:92px/1.03 Ubuntu; letter-spacing:-3px; margin:15px 0 35px; text-wrap:balance }
    aside img { position:absolute; top:50%; left:76%; transform:translate(-50%,-50%); height:90%;
      width:47%; object-fit:contain; filter:drop-shadow(0 20px 16px #0007) }
    aside img:not(:only-child) { width:32%; top:53% }
    aside img:nth-child(2) { z-index:1; width:39% }
    aside img:first-child:not(:only-child) { left:63%; transform:translate(-50%,-50%) rotate(-9deg) }
    aside img:nth-child(3) { left:88%; transform:translate(-50%,-50%) rotate(9deg) }
  </style><main><header><img src="/assets/logo.png">Tower Defense Elite Wiki</header><b></b><h1></h1><aside></aside></main>`);
  for (const card of cards) {
    await page.evaluate(async card => {
      document.body.style.setProperty('--accent',card.color || '#dfa4f6');
      document.querySelector('b').textContent = card.category;
      const title = document.querySelector('h1');
      title.textContent = card.title;
      document.querySelector('aside').replaceChildren(...card.art.map(src => Object.assign(new Image(),{src})));
      await Promise.all([...document.images].map(img => img.decode()));
      await document.fonts.ready;
      if (title.scrollWidth > title.clientWidth) throw Error('Preview title overflow on ' + card.id);
    },card);
    await page.screenshot({path:path.join(dir,card.id + '.jpg'),type:'jpeg',quality:90});
  }
  await page.close();
};
