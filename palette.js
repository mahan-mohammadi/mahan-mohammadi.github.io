/* Mahan / Lab — instrument palette. Colors encode data, not UI decoration. */
window.LabPalette = (() => {
  const hex = { background:'#191b1a', surface:'#232623', grid:'#303530', rule:'#51574f', muted:'#a7ada1', ink:'#e5e3db', paper:'#f4f2ed', oxide:'#d38b6c', rust:'#ad5c42', sage:'#a9b69e', slate:'#8caaa8', stone:'#c0b49d', darkSage:'#45564d', darkRust:'#653d30', darkSlate:'#425c5e' };
  const rgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mix = (a,b,t) => a.map((v,i)=>Math.round(v+(b[i]-v)*Math.max(0,Math.min(1,t))));
  const ramp = (t, stops) => {const x=Math.max(0,Math.min(1,t))*(stops.length-1), i=Math.min(stops.length-2,Math.floor(x));return mix(stops[i],stops[i+1],x-i);};
  const rgbTokens = Object.fromEntries(Object.entries(hex).map(([k,v])=>[k,rgb(v)]));
  const swatches = ['ink','oxide','sage','slate','stone','rust'].map(k=>hex[k]);
  const put = (data,i,c) => {data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];data[i+3]=255;};
  return Object.freeze({...hex, rgb:Object.freeze(rgbTokens), mix, ramp, swatches:Object.freeze(swatches), put});
})();
