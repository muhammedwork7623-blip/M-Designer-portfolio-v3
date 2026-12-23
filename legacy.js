'use strict'
const home="/M-Designer-portfolio-v3/creative-v3/"+(new URLSearchParams(location.search).get('lang')==='en'?'en/':'')
const known=new Map(Object.entries({"google-ask-the-world":1,"barns-since-1992":1,"albaik-crispy-chicken":1,"albaik-best-with-us":2,"albaik-love-of-the-years":1,"albaik-crispy-addiction":1,"tazaj-crazy-taste":1,"tazaj-city-of-crispy":1,"tazaj-changes-your-mood":2,"tazaj-nothing-but-tazaj":1,"tazaj-jumua-not-complete":1,"shawarmer-different":1,"shawarmer-golden":1,"takohat-forget-your-troubles":2,"just-samboosa-authentic":1,"just-samboosa-mindblown":1,"falafel-burak-done-right":2,"al-yawm-goes-with-your-day":1,"al-adnan-dawali":1,"burger-mish-best-in-world":1,"the-cake-house-makes-your-day":1,"kayal-kunafa":1,"kayal-al-tawool":1,"sultan-fish-crispy":1,"ful-wazir-exceptional":1,"romansia-ideal-restaurant":1,"romansia-heart-loves-food":1,"mazaaq-irresistible-burger":2,"pizza-offers-beyond-imagination":2,"jahez-delivery-flies":2,"jahez-pizza-feast":1,"jahez-hunger-cant-wait":1,"hungerstation-legendary-speed":1,"gofood-at-your-door":1,"notion-arrab-afkarak":1,"almarai-all-vitamins":1,"almarai-labneh-worries":1,"almarai-labneh-heart":1,"almarai-irresistible-taste":1,"almarai-chocolate-milk":1,"saudia-cheese-of-kings":1,"almarai-strawberry-milk":2,"almarai-respectable-laban":1,"almarai-different-juices":2,"kinza-cola-splash":1,"kinza-forget-thirst":1,"kinza-freeze-the-moment":1,"berain-ice-water":1,"bajah-coffee-day":1,"bajah-you-deserve-the-best":1,"aseer-time-flavour":1,"aseer-time-indulge":1,"aseer-time-real-refresh":1,"national-poultry-mandi":2,"national-poultry-burger-starts-here":1,"almarai-royal-hummus":1,"almarai-mood-car":1,"al-ulali-no-other-taste":1,"al-ulali-for-the-ones-who-matter":1,"indomie-other-world":1,"marami-different-chips":1,"sadia-field-fry":1,"country-cornflakes-protein":1,"almarai-real-watermelon":1,"jarir-best-devices":2,"jarir-cook-in-comfort":1,"jarir-safety-backpack":1,"centrepoint-travel-bag":1,"al-musafir-eat-anywhere":1,"qiddiya-best-tourism-city":2,"dubai-enjoy-the-vibe":1,"dubai-present-meets-future":1,"almarai-ramadan-kareem":1,"sadia-ramadan-offers":1,"vimto-ramadan-kareem":1,"jarir-eid-mubarak":1,"jarir-not-just-online":1}))
const work=location.hash.match(/^#(?:work|project)\/([a-z0-9-]+)(?:\/(\d+))?$/)
const section={about:'#designer',designer:'#designer',contact:'#contact',projects:'#archive',archive:'#archive',work:'#archive',selected:'#selected'}
if(work&&known.has(work[1])){
 const variant=Number(work[2]||1)
 location.replace(home+'project/'+work[1]+'/'+(variant>1&&variant<=known.get(work[1])?'?v='+variant:''))
}else if(work){
 location.replace(home+'#archive')
}else{
 const key=location.hash.slice(1)
 location.replace(home+(Object.hasOwn(section,key)?section[key]:''))
}
