/* Demo-Modus: ersetzt cart_api.php und coupon_api.php. Nichts verlässt den Browser. */
(function(){
  const KEY='kk-demo-cart';
  const load=()=>{try{return JSON.parse(sessionStorage.getItem(KEY))||{}}catch(e){return {}}};
  const save=c=>{try{sessionStorage.setItem(KEY,JSON.stringify(c))}catch(e){}};
  const base=k=>(typeof resolveProductBaseId==='function'?resolveProductBaseId(k,window.PRODUCTS):String(k).split('_')[0]);
  const price=p=>parseFloat(String(p).replace(',','.'))||0;
  function respond(cart){
    let packs=0,total=0;
    for(const [k,q] of Object.entries(cart)){const b=base(k),p=window.PRODUCTS[b];if(!p){delete cart[k];continue}packs+=q;total+=q*price(p.price)}
    save(cart);
    const sh=typeof calculateShipping==='function'?calculateShipping(packs,'Deutschland'):{price:0,label:'',formatted:'0,00 €'};
    return {status:'ok',totalItems:packs,totalPacks:packs,totalPrice:total.toFixed(2).replace('.',',')+' €',items:cart,stocks:window.PRODUCT_STOCKS,shipping:sh};
  }
  const json=o=>Promise.resolve(new Response(JSON.stringify(o),{headers:{'Content-Type':'application/json'}}));
  const real=window.fetch.bind(window);
  window.fetch=function(url,opt){
    const u=String(url);let d={};try{d=JSON.parse(opt&&opt.body||'{}')}catch(e){}
    if(u.includes('cart_api.php')){
      const c=load(),key=d.key||d.id;
      if(d.action==='add'){const k=d.id+'_'+(d.size||'-');c[k]=Math.min(10,(c[k]||0)+(parseInt(d.qty,10)||1))}
      else if(d.action==='set_qty'&&c[key]!=null){const q=parseInt(d.qty,10)||0;if(q>0)c[key]=q;else delete c[key]}
      else if(d.action==='update_qty'&&c[key]!=null){const q=c[key]+(parseInt(d.change,10)||0);if(q>0)c[key]=q;else delete c[key]}
      else if(d.action==='remove')delete c[key];
      return json(respond(c));
    }
    if(u.includes('coupon_api.php')){
      const code=String(d.code||'').toUpperCase();
      if(code==='DEMO10')return json({valid:true,type:'percent',value:10});
      if(code==='VERSANDFREI')return json({valid:true,type:'free_shipping',value:0});
      return json({valid:false});
    }
    return real(url,opt);
  };
  document.addEventListener('DOMContentLoaded',()=>{const c=load();const n=Object.values(c).reduce((a,b)=>a+b,0);const el=document.getElementById('cart-count');if(el)el.innerText=n});
})();
