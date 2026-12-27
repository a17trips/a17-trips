/* ===== A17 trips — server frontend ===== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* anchors from OpenStreetMap */
  var HURGHADA = [27.2226, 33.8307];
  var AIRPORT = [27.1800, 33.7884];
  var EL_GOUNA = [27.3989, 33.6742];
  var MAKADI = [26.9850, 33.9100];
  var SAHL_HASHEESH = [27.0484, 33.8868];
  var SOMA = [26.8354, 33.9421];
  var SAFAGA = [26.7633, 33.9384];

  var ZONES = ['داخلي', 'مكادي', 'الجونه', 'سهل حشيش', 'سفاجا'];
  var ZONE_LABEL = { 'داخلي': 'داخلي', 'مكادي': 'مكادي', 'الجونه': 'الجونه', 'سهل حشيش': 'سهل حشيش', 'سفاجا': 'سفاجا (خارجي)' };
  /* hotels she has already decided by hand, whatever the map says */
  var HOTEL_ZONE_FIXED = { 'titanicpalace': 'داخلي', 'titanicresort': 'داخلي' };
  function hotelFixedZone(name) {
    var k = String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!k) return null;
    if (HOTEL_ZONE_FIXED[k]) return HOTEL_ZONE_FIXED[k];
    var keys = Object.keys(HOTEL_ZONE_FIXED);
    for (var i = 0; i < keys.length; i++) {
      if (k.indexOf(keys[i]) === 0) return HOTEL_ZONE_FIXED[keys[i]];
    }
    return null;
  }
  var VEHICLES = ['كوستر', 'مكروباص', 'ليموزين', 'اتوبيس'];
  var KIND_LABEL = { hotel: 'فندق', resort: 'منتجع', apartments: 'شقق فندقية', guest_house: 'بيت ضيافة', motel: 'موتيل', hostel: 'هوستل', mall: 'مول', cafe: 'مقهى', restaurant: 'مطعم', attraction: 'مكان سياحي', beach: 'بحر', bay: 'بحر', suburb: 'منطقة', town: 'مدينة', village: 'قرية', city: 'مدينة' };

function km(a,b){var R=6371,t=Math.PI/180,la1=a[0]*t,la2=b[0]*t,dLa=(b[0]-a[0])*t,dLo=(b[1]-a[1])*t;
  var h=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(la1)*Math.cos(la2)*Math.sin(dLo/2)*Math.sin(dLo/2);
  return 2*R*Math.asin(Math.min(1,Math.sqrt(h)));}
function nkm(n){return (Math.round(n*10)/10).toLocaleString('en-US',{maximumFractionDigits:1});}
function money(n){var v=Number(n)||0;return v.toLocaleString('en-US',{maximumFractionDigits:2});}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function todayISO(){var d=new Date();var p=function(x){return (x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function fmtDate(iso){
  try{var d=new Date(iso+'T12:00:00');
    return d.toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long'});
  }catch(e){return iso;}
}

function nkm(n){return (Math.round(n*10)/10).toLocaleString('en-US',{maximumFractionDigits:1});}
function money(n){var v=Number(n)||0;return v.toLocaleString('en-US',{maximumFractionDigits:2});}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function todayISO(){var d=new Date();var p=function(x){return (x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function fmtDate(iso){
  try{var d=new Date(iso+'T12:00:00');
    return d.toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long'});
  }catch(e){return iso;}
}

function money(n){var v=Number(n)||0;return v.toLocaleString('en-US',{maximumFractionDigits:2});}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function todayISO(){var d=new Date();var p=function(x){return (x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function fmtDate(iso){
  try{var d=new Date(iso+'T12:00:00');
    return d.toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long'});
  }catch(e){return iso;}
}

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function todayISO(){var d=new Date();var p=function(x){return (x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function fmtDate(iso){
  try{var d=new Date(iso+'T12:00:00');
    return d.toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long'});
  }catch(e){return iso;}
}

function todayISO(){var d=new Date();var p=function(x){return (x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function fmtDate(iso){
  try{var d=new Date(iso+'T12:00:00');
    return d.toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long'});
  }catch(e){return iso;}
}

function fmtDate(iso){
  try{var d=new Date(iso+'T12:00:00');
    return d.toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long'});
  }catch(e){return iso;}
}

function toast(msg){
  var t=$('#toast'); t.firstElementChild.textContent=msg; t.classList.add('show');
  clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove('show');},2200);
}

function suggestZone(lat,lon){
  var p=[lat,lon];
  var dG=km(EL_GOUNA,p), dM=km(MAKADI,p), dS=km(SOMA,p), dSf=km(SAFAGA,p), dSH=km(SAHL_HASHEESH,p), dH=km(HURGHADA,p);
  if(dG<=7)  return {zone:'الجونه',conf:'high',reason:'داخل الجونة (على '+nkm(dG)+' كم من مركزها).',near:'الجونة'};
  if(dSH<=4.5) return {zone:'سهل حشيش',conf:'high',reason:'داخل سهل حشيش (على '+nkm(dSH)+' كم من مركزها).',near:'سهل حشيش'};
  if(dM<=6.5)  return {zone:'مكادي',conf:'high',reason:'داخل مكادي باي (على '+nkm(dM)+' كم من مركزها).',near:'مكادي'};
  if(dS<=11||dSf<=12||(lat<26.90 && dSf<=45))
             return {zone:'سفاجا',conf:'high',reason:'جنوب سهل حشيش: '+(dS<=dSf?nkm(dS)+' كم من سوما باي':nkm(dSf)+' كم من سفاجا')+'.',near:(dS<=dSf?'سوما باي':'سفاجا')};
  if(dH<=20) return {zone:'داخلي',conf:'high',reason:'داخل الغردقة، '+nkm(dH)+' كم من وسط البلد.',near:'الغردقة'};
  if(dH<=27) return {zone:'داخلي',conf:'mid',alt:'مكادي',reason:nkm(dH)+' كم من الغردقة — على الحد، قريبة من سهل حشيش/مكادي.',near:'حد الغردقة'};
  var best=[['مكادي',dM],['سهل حشيش',dSH],['سفاجا',dSf],['الجونه',dG]].sort(function(a,b){return a[1]-b[1];})[0];
  return {zone:best[0],conf:'low',reason:'بعيدة ('+nkm(dH)+' كم من الغردقة). أقرب منطقة معروفة: '+best[0]+'.',near:best[0]};
}

function cleanName(o){
  var n=(o.name||'').trim();
  if(n) return n;
  var first=(o.display_name||'').split(',')[0]||'';
  return first.trim()||'—';
}

function nominatim(q){
  var url='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=ar,en&countrycodes=eg'
        + '&viewbox=33.30,27.70,34.45,26.55&q='+encodeURIComponent(q);
  return fetch(url,{headers:{'Accept':'application/json'}}).then(function(r){
    if(!r.ok) throw new Error('nominatim '+r.status);
    return r.json();
  }).then(function(j){
    return (j||[]).map(function(o){
      return {name:cleanName(o), addr:o.display_name||'', lat:parseFloat(o.lat), lon:parseFloat(o.lon), src:'OSM', kind:(o.type||o.category||'').toLowerCase()};
    });
  });
}

function photon(q){
  var url='https://photon.komoot.io/api/?q='+encodeURIComponent(q)+'&limit=8&lat=27.2226&lon=33.8307'
        + '&bbox=33.30,26.55,34.45,27.70';
  return fetch(url).then(function(r){ if(!r.ok) throw new Error('photon '+r.status); return r.json(); })
  .then(function(j){
    return ((j&&j.features)||[]).map(function(f){
      var p=f.properties||{}, c=f.geometry.coordinates;
      var addr=[p.street,p.district,p.city,p.state].filter(Boolean).join('، ');
      return {name:(p.name||p.street||'—'), addr:addr, lat:c[1], lon:c[0], src:'OSM', kind:(p.osm_value||p.osm_key||'').toLowerCase()};
    });
  });
}

function scorePlace(r,q){
  var n=(r.name||'').toLowerCase(), s=0;
  if(n===q) s+=5; else if(n.indexOf(q)===0) s+=4; else if(n.indexOf(q)>=0) s+=3;
  var toks=q.split(/\s+/).filter(function(t){return t.length>2;});
  toks.forEach(function(t){ if(n.indexOf(t)>=0) s+=1; });
  if(r.kind==='hotel'||r.kind==='resort') s+=3;
  else if(r.kind==='apartments'||r.kind==='guest_house') s+=1;
  return s;
}

function kindLabel(k){ return KIND_LABEL[k]||''; }
function scorePlace(r,q){
  var n=(r.name||'').toLowerCase(), s=0;
  if(n===q) s+=5; else if(n.indexOf(q)===0) s+=4; else if(n.indexOf(q)>=0) s+=3;
  var toks=q.split(/\s+/).filter(function(t){return t.length>2;});
  toks.forEach(function(t){ if(n.indexOf(t)>=0) s+=1; });
  if(r.kind==='hotel'||r.kind==='resort') s+=3;
  else if(r.kind==='apartments'||r.kind==='guest_house') s+=1;
  return s;
}

function nominatimAny(q){
  var url='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=ar,en&countrycodes=eg&q='+encodeURIComponent(q);
  return fetch(url,{headers:{'Accept':'application/json'}}).then(function(r){
    if(!r.ok) throw new Error('nominatim '+r.status);
    return r.json();
  }).then(function(j){
    return (j||[]).map(function(o){
      return {name:cleanName(o), addr:o.display_name||'', lat:parseFloat(o.lat), lon:parseFloat(o.lon), src:'OSM', kind:(o.type||o.category||'').toLowerCase()};
    });
  });
}
function photonAny(q){
  var url='https://photon.komoot.io/api/?q='+encodeURIComponent(q)+'&limit=8';
  return fetch(url).then(function(r){ if(!r.ok) throw new Error('photon '+r.status); return r.json(); })
  .then(function(j){
    return ((j&&j.features)||[]).map(function(f){
      var p=f.properties||{}, c=f.geometry.coordinates;
      var addr=[p.street,p.district,p.city,p.state,p.country].filter(Boolean).join('، ');
      return {name:(p.name||p.street||'—'), addr:addr, lat:c[1], lon:c[0], src:'OSM', kind:(p.osm_value||p.osm_key||'').toLowerCase()};
    });
  });
}
/* same search as the hotel field, but without the Hurghada distance filter and
   without the local viewbox: «إلى» can be القاهره / الاقصر / أي مكان في مصر */
function geocodeAny(q){
  var key='any:'+q.trim().toLowerCase();
  var cache=readGeo();
  if(cache[key]) return Promise.resolve(cache[key]);
  var first=nominatimAny(q).catch(function(){ return []; });
  return first.then(function(out){
    if(out && out.length) return out;
    return photonAny(q).catch(function(){ return []; });
  }).then(function(out){
    out=(out||[]).map(function(r){ r.score=scorePlace(r,key); return r; })
      .filter(function(r){ return !isNaN(r.lat) && !isNaN(r.lon); })
      .sort(function(a,b){ return b.score-a.score; }).slice(0,6);
    if(out.length){ cache[key]=out; writeGeo(cache); }
    return out;
  });
}

function geocode(q){
  var key=q.trim().toLowerCase();
  var cache=readGeo();
  if(cache[key]) return Promise.resolve(cache[key]);
  var first=nominatim(q).catch(function(e){ console.warn('nominatim failed',e); return []; });
  return first.then(function(out){
    if(out && out.length) return out;
    return photon(q).catch(function(e){ console.warn('photon failed',e); return []; });
  }).then(function(out){
    out=(out||[]).map(function(r){
      r.d=km(HURGHADA,[r.lat,r.lon]);
      r.score=scorePlace(r,key);
      return r;
    }).filter(function(r){return r.d<160 && !isNaN(r.lat) && !isNaN(r.lon);})
      .sort(function(a,b){ return (b.score-a.score)||(a.d-b.d); }).slice(0,6);
    if(out.length){ cache[key]=out; writeGeo(cache); }
    return out;
  });
}

function ensureMap(){
  if(map||typeof L==='undefined') return;
  try{
    map=L.map('map',{zoomControl:true,zoomControlOptions:{position:'topright'},scrollWheelZoom:false,attributionControl:true}).setView(HURGHADA,11);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,
      attribution:'© مساهمو OpenStreetMap'
    }).addTo(map);
    if(map.attributionControl) map.attributionControl.setPrefix(false);
    hurgPin=L.circleMarker(HURGHADA,{radius:4,color:'#0ea5e9',weight:2,fillColor:'#0ea5e9',fillOpacity:1}).addTo(map).bindTooltip('الغردقة');
    map.on('click',function(e){
      if(!state.hotel) return;
      state.hotel.lat=e.latlng.lat; state.hotel.lon=e.latlng.lng;
      state.hotel.manual=true;
      afterCoords();
      var mn=$('#mapNote'); if(mn) mn.textContent='المسافة بالخط المستقيم من وسط الغردقة. اضغط مرة أخرى على الخريطة إذا أردت تحريك الدبوس.';
      toast('تم وضع الدبوس يدويًا، وأُعيد اقتراح المنطقة');
    });
    map.on('tileerror',function(){ var f=$('#mapFallback'); if(f) f.style.display='grid'; });
  }catch(e){ console.warn(e); }
}

function drawMap(){
  ensureMap();
  if(!map||!state.hotel||state.hotel.lat==null) return;
  var p=[state.hotel.lat,state.hotel.lon];
  if(!pin){ pin=L.circleMarker(p,{radius:9,color:'#ffffff',weight:3,fillColor:'#0f766e',fillOpacity:1}).addTo(map); }
  else { pin.setLatLng(p); }
  pin.bindTooltip(state.hotel.name||'الفندق');
  if(!line){ line=L.polyline([p,HURGHADA],{color:'#0f766e',weight:2,opacity:.65,dashArray:'5 6'}).addTo(map); }
  else { line.setLatLngs([p,HURGHADA]); }
  var b=L.latLngBounds([p,HURGHADA]).pad(0.35);
  map.fitBounds(b,{animate:false});
  setTimeout(function(){ if(map) map.invalidateSize(); },120);
}

function fmtDateTime(iso){
  try{ var d=new Date(iso);
    return d.toLocaleString('ar-EG-u-nu-latn',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  }catch(e){ return ''; }
}

function crc32(u8){var c=0xFFFFFFFF;for(var i=0;i<u8.length;i++){c=CRC_TABLE[(c^u8[i])&0xFF]^(c>>>8);}return (c^0xFFFFFFFF)>>>0;}
function Writer(){this.buf=new Uint8Array(4096);this.len=0;}
Writer.prototype.ensure=function(n){
  if(this.len+n>this.buf.length){var nb=new Uint8Array(Math.max(this.buf.length*2,this.len+n));nb.set(this.buf.subarray(0,this.len));this.buf=nb;}
};
Writer.prototype.u16=function(v){this.ensure(2);this.buf[this.len++]=v&255;this.buf[this.len++]=(v>>>8)&255;};
Writer.prototype.u32=function(v){this.ensure(4);this.buf[this.len++]=v&255;this.buf[this.len++]=(v>>>8)&255;this.buf[this.len++]=(v>>>16)&255;this.buf[this.len++]=(v>>>24)&255;};
Writer.prototype.bytes=function(b){this.ensure(b.length);this.buf.set(b,this.len);this.len+=b.length;};
Writer.prototype.out=function(){return this.buf.subarray(0,this.len);};

function zipStore(files){
  var enc=new TextEncoder(), parts=[], central=[], offset=0;
  files.forEach(function(f){
    var name=enc.encode(f.name), data=f.data, crc=crc32(data);
    var lh=new Writer();
    lh.u32(0x04034b50); lh.u16(20); lh.u16(0x0800); lh.u16(0); lh.u16(0); lh.u16(0x21);
    lh.u32(crc); lh.u32(data.length); lh.u32(data.length); lh.u16(name.length); lh.u16(0);
    lh.bytes(name);
    var lhOut=lh.out();
    parts.push(lhOut, data);
    var ch=new Writer();
    ch.u32(0x02014b50); ch.u16(20); ch.u16(20); ch.u16(0x0800); ch.u16(0); ch.u16(0); ch.u16(0x21);
    ch.u32(crc); ch.u32(data.length); ch.u32(data.length); ch.u16(name.length); ch.u16(0); ch.u16(0);
    ch.u16(0); ch.u16(0); ch.u32(0); ch.u32(offset);
    ch.bytes(name);
    central.push(ch.out());
    offset += lhOut.length + data.length;
  });
  var cdSize=0; central.forEach(function(c){cdSize+=c.length;});
  var eocd=new Writer();
  eocd.u32(0x06054b50); eocd.u16(0); eocd.u16(0); eocd.u16(files.length); eocd.u16(files.length);
  eocd.u32(cdSize); eocd.u32(offset); eocd.u16(0);
  var eocdOut=eocd.out();
  var total=offset+cdSize+eocdOut.length;
  var out=new Uint8Array(total), p=0;
  parts.forEach(function(c){ out.set(c,p); p+=c.length; });
  central.forEach(function(c){ out.set(c,p); p+=c.length; });
  out.set(eocdOut,p);
  return out;
}

function zipStore(files){
  var enc=new TextEncoder(), parts=[], central=[], offset=0;
  files.forEach(function(f){
    var name=enc.encode(f.name), data=f.data, crc=crc32(data);
    var lh=new Writer();
    lh.u32(0x04034b50); lh.u16(20); lh.u16(0x0800); lh.u16(0); lh.u16(0); lh.u16(0x21);
    lh.u32(crc); lh.u32(data.length); lh.u32(data.length); lh.u16(name.length); lh.u16(0);
    lh.bytes(name);
    var lhOut=lh.out();
    parts.push(lhOut, data);
    var ch=new Writer();
    ch.u32(0x02014b50); ch.u16(20); ch.u16(20); ch.u16(0x0800); ch.u16(0); ch.u16(0); ch.u16(0x21);
    ch.u32(crc); ch.u32(data.length); ch.u32(data.length); ch.u16(name.length); ch.u16(0); ch.u16(0);
    ch.u16(0); ch.u16(0); ch.u32(0); ch.u32(offset);
    ch.bytes(name);
    central.push(ch.out());
    offset += lhOut.length + data.length;
  });
  var cdSize=0; central.forEach(function(c){cdSize+=c.length;});
  var eocd=new Writer();
  eocd.u32(0x06054b50); eocd.u16(0); eocd.u16(0); eocd.u16(files.length); eocd.u16(files.length);
  eocd.u32(cdSize); eocd.u32(offset); eocd.u16(0);
  var eocdOut=eocd.out();
  var total=offset+cdSize+eocdOut.length;
  var out=new Uint8Array(total), p=0;
  parts.forEach(function(c){ out.set(c,p); p+=c.length; });
  central.forEach(function(c){ out.set(c,p); p+=c.length; });
  out.set(eocdOut,p);
  return out;
}

function colLetter(n){ // 1 -> A
  var s=''; while(n>0){ var m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=Math.floor((n-1)/26); } return s;
}

function xmlEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function cell(ref,val,style){
  if(val===null||val===undefined||val==='') return '<c r="'+ref+'"'+(style?' s="'+style+'"':'')+'/>';
  if(typeof val==='number'&&isFinite(val)) return '<c r="'+ref+'"'+(style?' s="'+style+'"':'')+'><v>'+val+'</v></c>';
  return '<c r="'+ref+'" t="inlineStr"'+(style?' s="'+style+'"':'')+'><is><t xml:space="preserve">'+xmlEsc(val)+'</t></is></c>';
}

function cell(ref,val,style){
  if(val===null||val===undefined||val==='') return '<c r="'+ref+'"'+(style?' s="'+style+'"':'')+'/>';
  if(typeof val==='number'&&isFinite(val)) return '<c r="'+ref+'"'+(style?' s="'+style+'"':'')+'><v>'+val+'</v></c>';
  return '<c r="'+ref+'" t="inlineStr"'+(style?' s="'+style+'"':'')+'><is><t xml:space="preserve">'+xmlEsc(val)+'</t></is></c>';
}

function sheetXml(rows, widths, freeze){
  var cols='';
  if(widths&&widths.length){
    cols='<cols>'+widths.map(function(w,i){return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>';}).join('')+'</cols>';
  }
  var body=rows.map(function(r,ri){
    var cells=r.map(function(v,ci){ return cell(colLetter(ci+1)+(ri+1), v, ri===0?1:(typeof v==='number'?2:0)); }).join('');
    return '<row r="'+(ri+1)+'">'+cells+'</row>';
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    +'<sheetViews><sheetView rightToLeft="1" workbookViewId="0" tabSelected="1">'
    +(freeze?'<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>':'')
    +'</sheetView></sheetViews>'
    +'<sheetFormatPr defaultRowHeight="17"/>'+cols
    +'<sheetData>'+body+'</sheetData></worksheet>';
}

function buildXlsx(trips){
  var enc=new TextEncoder();
  var head=['التاريخ','الوقت','اسم الرحلة','الفندق','المنطقة','نوع المركبة','الفردات','اسم السائق','رقم السائق','السعر (ج.م)','كم من الغردقة','الحالة'];
  var rows=[head];
  var sumPrice=0, sumLegs=0;
  trips.forEach(function(t){
    if(t.status!=='cancelled'){ sumPrice+=Number(t.price)||0; sumLegs+=Number(t.legs)||0; }
    rows.push([
      t.date||'', t.time||'', t.type||'', t.hotel||'',
      ZONE_LABEL[t.zone]||t.zone||'', t.vehicle||'',
      Number(t.legs)===2?'فردتان':'فردة',
      t.driverName||'', t.driver?String(t.driver):'', (t.price==null?'':Number(t.price)),
      t.distKm!=null?Number(t.distKm):'',
      t.status==='cancelled'?'ملغية':'نشطة'
    ]);
  });
  rows.push(['الإجمالي (بدون الملغية)','','','','','',sumLegs,'','',sumPrice,'','']);

  var dayMap={};
  trips.forEach(function(t){
    if(t.status==='cancelled') return;
    var d=dayMap[t.date]=dayMap[t.date]||{n:0,legs:0,money:0};
    d.n++; d.legs+=Number(t.legs)||0; d.money+=Number(t.price)||0;
  });
  var dayRows=[['التاريخ','اليوم','عدد الرحلات','الفردات','الإجمالي (ج.م)']];
  /* cancelled rows are listed on the trips sheet with الحالة=ملغية and left out of totals */
  Object.keys(dayMap).sort().reverse().forEach(function(d){
    dayRows.push([d, fmtDate(d), dayMap[d].n, dayMap[d].legs, dayMap[d].money]);
  });

  var files=[
    {name:'[Content_Types].xml', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      +'<Default Extension="xml" ContentType="application/xml"/>'
      +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
      +'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
      +'<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
      +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
      +'</Types>')},
    {name:'_rels/.rels', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
      +'</Relationships>')},
    {name:'xl/workbook.xml', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      +'<sheets><sheet name="الرحلات" sheetId="1" r:id="rId1"/><sheet name="ملخص الأيام" sheetId="2" r:id="rId2"/></sheets>'
      +'</workbook>')},
    {name:'xl/_rels/workbook.xml.rels', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
      +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>'
      +'<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
      +'</Relationships>')},
    {name:'xl/styles.xml', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      +'<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF0F766E"/><name val="Calibri"/></font></fonts>'
      +'<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
      +'<fill><patternFill patternType="solid"><fgColor rgb="FFE3F4F1"/><bgColor indexed="64"/></patternFill></fill></fills>'
      +'<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
      +'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
      +'<cellXfs count="3">'
      +'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
      +'<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>'
      +'<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
      +'</cellXfs></styleSheet>')},
    {name:'xl/worksheets/sheet1.xml', data:enc.encode(sheetXml(rows,[12,9,12,26,14,13,10,16,15,12,12,10],true))},
    {name:'xl/worksheets/sheet2.xml', data:enc.encode(sheetXml(dayRows,[12,24,12,10,14],true))}
  ];
  return zipStore(files);
}



  /* ---------- state ---------- */
  var state = { fromPlaces: [], toPlaces: [], toPlace: null, collectCurrency: 'EGP', driverPhone: '', driverName: '', month: new Date().toISOString().slice(0, 7), rangeStart: new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10), older: 0, trips: [], alerts: [], me: null, moneyVisible: false, hotel: null, sug: null, zone: null, zoneTouched: false, type: null, legs: null, vehicle: null, editId: null, priceOnly: false, presence: null, presenceTime: '' };
  var map = null, pin = null, line = null, hurgPin = null;
  var GEO_KEY = 'a17_geo_cache', PIN_KEY = 'a17_pin', SEEN_KEY = 'a17_alerts_seen';

  function readGeo() { try { return JSON.parse(localStorage.getItem(GEO_KEY) || '{}'); } catch (e) { return {}; } }
  function writeGeo(o) { try { localStorage.setItem(GEO_KEY, JSON.stringify(o)); } catch (e) {} }
  function getPinHash() { try { return localStorage.getItem(PIN_KEY) || ''; } catch (e) { return ''; } }
  function hashPin(v) { var h = 5381; v = String(v); for (var i = 0; i < v.length; i++) h = ((h << 5) + h + v.charCodeAt(i)) >>> 0; return 'p' + h.toString(36) + '_' + v.length; }
  function savePinHash(v) { try { localStorage.setItem(PIN_KEY, hashPin(v)); } catch (e) {} }
  function clearPinHash() { try { localStorage.removeItem(PIN_KEY); } catch (e) {} }

  /* ---------- api ---------- */
  function api(method, path, body) {
    var hdr = {};
    if (body) hdr['Content-Type'] = 'application/json';
    var who = actorName();
    if (who) hdr['X-Actor'] = encodeURIComponent(who);
    return fetch('/api' + path, {
      method: method,
      credentials: 'same-origin',
      headers: (hdr['Content-Type'] || hdr['X-Actor']) ? hdr : undefined,
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (r.status === 401) { showLogin(); throw new Error('auth'); }
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(j.error || 'error');
        return j;
      });
    });
  }

  /* ---------- identity / auth ---------- */
  function showLogin() { $('#loginScreen').classList.add('show'); }
  function hideLogin() { $('#loginScreen').classList.remove('show'); }
  /* ---------- who is using this phone ---------- */
  /* the ops and driver accounts are shared between several people, so the phone
     keeps a name for itself and every change carries it to the server */
  var ACTOR_PREFIX = 'a17_actor:';
  function actorKey() { return ACTOR_PREFIX + ((state.me && state.me.id) || 'anon'); }
  function actorName() { try { return String(localStorage.getItem(actorKey()) || '').trim(); } catch (e) { return ''; } }
  function setActorName(v) { try { localStorage.setItem(actorKey(), String(v || '').trim().slice(0, 40)); } catch (e) {} }
  function actorRole() { return !!(state.me && (state.me.role === 'ops' || state.me.role === 'driver')); }

  function askActor(force) {
    if (!actorRole()) return;
    var cur = actorName();
    if (cur && !force) return;
    $('#actorInp').value = cur;
    $('#actorErr').classList.remove('show');
    $('#actorHint').textContent = cur
      ? 'هذا الاسم يُسجَّل مع كل تعديل من هذا الهاتف. غيّره إذا صار الهاتف عند شخص آخر.'
      : 'هذا الحساب مشترك: اكتب اسمك ليُسجَّل مع كل تعديل من هذا الهاتف.';
    openSheet('#sheetActor');
    setTimeout(function () { try { $('#actorInp').focus(); } catch (e) {} }, 350);
  }
  function saveActor() {
    var v = String($('#actorInp').value || '').trim();
    if (v.length < 2) { $('#actorErr').textContent = 'اكتب الاسم (حرفان على الأقل)'; $('#actorErr').classList.add('show'); return; }
    setActorName(v);
    closeSheet('#sheetActor');
    renderIdentity();
    toast('تم حفظ الاسم');
  }

  function renderIdentity() {
    var me = state.me || {};
    var who = actorRole() ? actorName() : '';
    $('#uName').textContent = (me.name || '—') + (who ? ' · ' + who : '');
    $('#idChip').title = who ? 'اضغط لتغيير الاسم' : (me.roleLabel || '');
    var chip = $('#idChip');
    if (chip) { chip.style.cursor = actorRole() ? 'pointer' : ''; }
    $('#uAv').textContent = (me.name || '•').trim().charAt(0);
    var hero = $('#heroCard'); if (hero) hero.hidden = !state.moneyVisible;
    $('#btnAdd').hidden = me.role !== 'ops';
    $('#btnExport').hidden = me.role !== 'owner';
    $('#btnExportTop').hidden = me.role !== 'owner';
    $('#btnAlerts').hidden = !(me.role === 'owner' || me.role === 'ahmed');
    var nm = $('#navMonth'); if (nm) nm.hidden = !(me.role === 'owner' || me.role === 'ahmed');
    var topSub = $('#topSub');
    if (topSub) topSub.textContent = me.role === 'ops' ? 'التشغيلات — إدخال الرحلات'
      : (me.role === 'ahmed' ? 'التشغيلات — عرض'
      : (me.role === 'driver' ? 'التشغيلات — أوبريشن عم أحمد' : 'التشغيلات والرحلات'));
    renderAlertBadge();
    renderAccGate();
  }
  function doLogin() {
    var email = $('#loginEmail').value.trim(), pass = $('#loginPass').value;
    var err = $('#loginErr');
    err.classList.remove('show');
    api('POST', '/login', { email: email, password: pass }).then(function (j) {
      state.me = j.me; accUnlocked = false; hideLogin(); renderIdentity(); switchPage('ops'); askActor(false); return refresh();
    }).catch(function (e) {
      err.textContent = e.message === 'auth' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة' : (e.message || 'تعذّر الدخول');
      err.classList.add('show');
    });
  }
  function doLogout() {
    api('POST', '/logout').catch(function () {}).then(function () {
      state.me = null; state.trips = []; state.alerts = []; alertsPrimed = false; stopAlertWatch(); accUnlocked = false; closeSheet('#sheetDay');
      closeSheet('#sheetAlerts'); showLogin();
      $('#loginPass').value = '';
    });
  }

  /* ---------- data ---------- */
  var alertsPrimed = false;
  function refresh() {
    return Promise.all([
      api('GET', '/trips?from=' + state.rangeStart + '&to=' + todayISO()),
      ((state.me && (state.me.role === 'owner' || state.me.role === 'ahmed')) ? api('GET', '/alerts').catch(function () { return { alerts: [] }; }) : Promise.resolve({ alerts: [] }))
    ]).then(function (r) {
      state.trips = r[0].trips || [];
      state.older = r[0].older || 0;
      state.moneyVisible = !!r[0].moneyVisible;
      state.alerts = r[1].alerts || [];
      checkNewAlerts(state.alerts, !alertsPrimed);
      alertsPrimed = true;
      startAlertWatch();
      renderIdentity();
      renderList(); renderAcc(); renderAlertBadge();
      if (state.moneyVisible && !$('#pageMonth').hidden) renderMonth();
    });
  }

  /* ---------- list ---------- */
  function typeTag(t) {
    var cls = t === 'بحر' ? 'sea' : (t === 'مطار' ? 'air' : (t === 'أوفر داي' ? 'over' : (t === 'تجميعة' ? 'group' : 'tour')));
    return '<span class="tag ' + cls + '">' + esc(t) + '</span>';
  }
  function renderList() {
    var q = ($('#q').value || '').trim().toLowerCase();
    var list = state.trips.slice();
    if (q) list = list.filter(function (t) {
      var who = [t.createdBy, t.updatedBy, t.cancelledBy, t.departedBy]
        .concat((t.history || []).map(function (e) { return e.by; }))
        .filter(Boolean).join(' ');
      return [t.hotel, t.driver, t.driverName, t.zone, t.type, t.vehicle, t.date, t.presence, t.presenceTime, who].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    var money_ok = state.moneyVisible;
    var sumMoney = 0, sumLegs = 0, daySet = {};
    list.forEach(function (t) {
      if (t.status === 'cancelled') return;
      sumMoney += Number(t.price) || 0; sumLegs += Number(t.legs) || 0; daySet[t.date] = 1;
    });
    $('#heroMoney').textContent = money_ok ? money(sumMoney) : '—';
    $('#heroTrips').textContent = list.filter(function (t) { return t.status !== 'cancelled'; }).length;
    $('#heroLegs').textContent = sumLegs;
    $('#heroDays').textContent = Object.keys(daySet).length;
    $('#heroPeriod').textContent = money_ok ? (q ? 'نتيجة البحث' : 'كل الأيام') : 'المبالغ مخفية';

    var groups = {};
    list.forEach(function (t) { (groups[t.date] = groups[t.date] || []).push(t); });
    var dates = Object.keys(groups).sort().reverse();
    var html = '';
    dates.forEach(function (d) {
      var arr = groups[d].slice().sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); });
      var dm = 0, dl = 0, cancelled = 0;
      arr.forEach(function (t) {
        if (t.status === 'cancelled') { cancelled++; return; }
        dm += Number(t.price) || 0; dl += Number(t.legs) || 0;
      });
      var isToday = d === todayISO();
      html += '<section class="day"><div class="day-head"><div class="day-top">'
        + '<div class="day-date"><b>' + esc(fmtDate(d)) + '</b><span>' + esc(d) + '</span></div>'
        + (isToday ? '<span class="today-pill">اليوم</span>' : '')
        + '</div>'
        + (money_ok ? '<div class="day-sum">'
          + '<span class="sum-chip"><b>' + (arr.length - cancelled) + '</b> رحلة</span>'
          + (cancelled ? '<span class="sum-chip" style="background:#fef2f2;border-color:#fecaca;color:#b91c1c"><b>' + cancelled + '</b> ملغية</span>' : '')
          + '<span class="sum-chip"><b>' + dl + '</b> فردة</span>'
          + '<span class="sum-chip money"><b>' + money(dm) + '</b> ج.م</span>'
          + '</div>' : '')
        + '</div>';
      arr.forEach(function (t) {
        var cn = t.status === 'cancelled';
        html += '<button class="trip' + (cn ? ' cancelled' : '') + '" data-id="' + esc(t.id) + '">'
          + '<div class="t-time"><b>' + esc(t.time || '--:--') + '</b><span>' + esc(t.vehicle || '') + '</span></div>'
          + '<div class="t-main"><p class="t-hotel">' + esc(t.hotel || '—') + '</p>'
          + '<div class="t-meta">'
          + (cn ? '<span class="tag cancel"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 3l9 16H3z"/><path d="M12 9v4M12 16.5v.5"/></svg>ملغية</span>' : '')
          + typeTag(t.type)
          + (t.type === 'أوفر داي' ? '' : (t.zone ? '<span class="tag zone">' + esc(ZONE_LABEL[t.zone] || t.zone) + '</span>' : '<span class="tag warn">بدون منطقة</span>'))
          + '<span class="tag legs">' + (Number(t.legs) === 2 ? 'فردتان' : 'فردة') + '</span>'
          + (t.presence ? '<span class="tag">تواجد: ' + esc(t.presence) + ' ' + esc(t.presenceTime || t.time || '') + '</span>' : '')
          + '</div>'
          + '<div class="t-sub">' + (t.driverName ? '<i>' + esc(t.driverName) + '</i>' : '') + (t.driver ? '<i>' + esc(t.driver) + '</i>' : '') + '</div>'
          + '</div>'
          + (money_ok ? '<div class="t-price"><b>' + (t.price == null ? '—' : money(t.price)) + '</b><span>' + (t.price == null ? 'بدون سعر' : 'ج.م') + '</span></div>' : '')
          + '</button>';
      });
      html += '</section>';
    });
    $('#days').innerHTML = html;
    $('#emptyWrap').innerHTML = list.length ? '' : '<div class="empty"><div class="art"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h18"/><path d="M5 17l1.5-6h11L19 17"/><path d="M8 11V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4"/></svg></div><h3>' + (q ? 'لا نتائج للبحث' : 'لا توجد رحلات بعد') + '</h3><p>' + (q ? 'جرّب اسمًا آخر.' : ((state.me && state.me.role === 'ops') ? 'اضغط على «رحلة جديدة» وستظهر أول رحلة هنا.' : 'بمجرد إدخال الأوبريشن رحلة، ستظهر هنا.')) + '</p></div>';
    $$('#days .trip').forEach(function (b) { b.onclick = function () { openDetail(b.dataset.id); }; });
    var more = $('#loadOlder');
    if (more) more.onclick = function () {
      var d = new Date(state.rangeStart + 'T00:00:00');
      d.setDate(d.getDate() - 21);
      state.rangeStart = d.toISOString().slice(0, 10);
      refresh();
    };
    var wrapMore = $('#moreWrap');
    if (wrapMore) wrapMore.innerHTML = state.older > 0
      ? '<button class="btn btn-ghost" id="loadOlder" style="width:100%;margin:10px 0 4px">عرض أيام أقدم (' + state.older + ' رحلة)</button>'
      : '';
  }

  /* ---------- sheets ---------- */
  function openSheet(sel) {
    var s = $(sel); s.classList.add('open'); document.body.style.overflow = 'hidden';
    setTimeout(function () {
      if (sel === '#sheetForm' && map) { map.invalidateSize(); if (state.hotel && state.hotel.lat != null) { drawMap(); setTimeout(function () { if (map) map.invalidateSize(); }, 150); } }
    }, 320);
  }
  function closeSheet(sel) { var s = $(sel); if (s) s.classList.remove('open'); document.body.style.overflow = ''; }

  /* ---------- zone UI ---------- */
  function renderZone() {
    var zc = $('#zcZone'), why = $('#zcWhy'), ev = $('#zcEv'), act = $('#zcAct'), card = $('#zoneCard');
    var h = state.hotel, sug = state.sug, chips = $('#zoneChips'), orEl = $('#zoneOr');
    if (!h || h.lat == null) {
      zc.textContent = '—'; zc.className = 'zc-zone';
      why.textContent = 'تُحتسب المنطقة تلقائيًا من موقع الفندق على الخريطة. اختر الفندق من نتائج البحث أو ضع الدبوس.';
      ev.textContent = ''; act.innerHTML = ''; card.classList.remove('ok');
      if (chips) chips.innerHTML = '';
      if (orEl) orEl.hidden = true;
      return;
    }
    var shown = state.zone;
    var sugLabel = sug ? (ZONE_LABEL[sug.zone] || sug.zone) : '';
    zc.textContent = shown ? ZONE_LABEL[shown] : (sug ? 'مقترح: ' + sugLabel : '—');
    zc.className = 'zc-zone' + (shown ? ' z-' + shown : '');
    card.classList.add('ok');
    why.textContent = shown
      ? 'تُحتسب المنطقة من موقع الفندق، وليست حقلًا يُكتب.'
      : 'الاقتراح غير مؤكد — المنطقة فارغة حتى يختار أحد.';
    var confTxt = sug ? (sug.conf === 'high' ? 'ثقة عالية' : (sug.conf === 'mid' ? 'ثقة متوسطة' : 'ثقة ضعيفة')) : '';
    ev.textContent = 'الدليل: ' + nkm(h.d) + ' كم من وسط الغردقة' + (sug && sug.near ? ' · أقرب منطقة: ' + sug.near : '') + (sug ? ' · ' + sug.reason : '') + (confTxt ? ' · ' + confTxt : '') + (h.manual ? ' · الدبوس موضوع يدويًا' : '');
    var owner = state.me && state.me.role === 'owner';
    act.innerHTML = owner
      ? '<span class="zc-confirmed" style="color:var(--ink2)">أنتِ وحدك من يمكنها تغييرها</span>'
      : '<span class="zc-confirmed" style="color:var(--ink2)">صاحبة العمل وحدها من تغيّرها</span>';
    if (owner) {
      if (chips) chips.innerHTML = ZONES.map(function (z) {
        return '<button type="button" class="chip' + (state.zone === z ? ' on' : '') + '" data-zone="' + esc(z) + '">' + esc(ZONE_LABEL[z]) + '</button>';
      }).join('');
      if (orEl) orEl.hidden = false;
      if (chips) $$('.chip', chips).forEach(function (c) {
        c.onclick = function () { state.zone = c.dataset.zone; state.zoneTouched = true; renderZone(); };
      });
    } else {
      if (chips) chips.innerHTML = '';
      if (orEl) orEl.hidden = true;
    }
  }

  /* ---------- hotel search ---------- */
  var searchTimer = null, searchSeq = 0;
  function onHotelInput() {
    var q = $('#fHotel').value.trim();
    clearTimeout(searchTimer);
    var res = $('#results');
    if (state.hotel && (state.hotel.name || '') !== q) {
      state.hotel = null; state.sug = null; state.zone = null;
      $('#picked').classList.remove('show'); renderZone();
    }
    if (q.length < 2) { res.innerHTML = ''; return; }
    $('#hotelHint').innerHTML = '<span class="spin"></span> جارٍ البحث عن "' + esc(q) + '"...';
    searchTimer = setTimeout(function () {
      var seq = ++searchSeq;
      geocode(q).then(function (list) {
        if (seq !== searchSeq) return;
        if (!list.length) {
          $('#hotelHint').textContent = 'لا نتيجة لهذا الاسم على الخريطة. جرّب كتابته بالإنجليزية، أو ضع الدبوس بنفسك.';
          res.innerHTML = '<button type="button" class="manual-btn" id="btnManualPin">لم أجد الفندق — ضع الدبوس على الخريطة</button>';
          var mb = $('#btnManualPin'); if (mb) mb.onclick = showManualMap;
          return;
        }
        $('#hotelHint').textContent = list.length + ' نتيجة — اضغط على الفندق الصحيح:';
        res.innerHTML = list.map(function (r, i) {
          return '<button type="button" class="res" data-i="' + i + '"><span class="res-ic"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg></span>'
            + '<span class="res-t"><b>' + esc(r.name) + (kindLabel(r.kind) ? '<span class="res-kind" style="display:inline-block;vertical-align:middle">' + esc(kindLabel(r.kind)) + '</span>' : '') + '</b><span>' + esc(r.addr) + '</span></span>'
            + '<span class="res-km">' + nkm(r.d) + ' كم</span></button>';
        }).join('');
        $$('#results .res').forEach(function (btn) { btn.onclick = function () { pickHotel(list[Number(btn.dataset.i)]); }; });
      });
    }, 650);
  }
  function showManualMap() {
    var name = $('#fHotel').value.trim();
    state.hotel = { name: name || 'مكان', addr: '', lat: null, lon: null, manual: true };
    state.zone = null; state.sug = null;
    $('#results').innerHTML = '';
    $('#hotelHint').textContent = 'اضغط على موقع الفندق على الخريطة، وسأحسب المسافة وأقترح المنطقة.';
    $('#picked').classList.add('show');
    $('#pkName').textContent = state.hotel.name;
    $('#pkAddr').textContent = 'الدبوس غير موضوع بعد';
    $('#pkKm').textContent = 'اضغط على الخريطة أدناه';
    var mn = $('#mapNote'); if (mn) mn.textContent = 'اضغط على موقع الفندق على الخريطة لأحسب المسافة.';
    ensureMap();
    if (map) { map.setView(HURGHADA, 11, { animate: false }); setTimeout(function () { map.invalidateSize(); }, 150); }
    renderZone();
  }
  function pickHotel(r) {
    state.hotel = { name: r.name, addr: r.addr, lat: r.lat, lon: r.lon };
    state.zone = null; state.sug = null; state.zoneTouched = false;
    $('#fHotel').value = r.name;
    $('#results').innerHTML = '';
    $('#hotelHint').textContent = 'إذا لم يكن هذا الفندق الصحيح، غيّر الاسم أو اضغط على الخريطة وضع الدبوس بنفسك.';
    afterCoords();
  }
  function afterCoords() {
    var h = state.hotel;
    if (!h || h.lat == null) { renderZone(); return; }
    h.d = km(HURGHADA, [h.lat, h.lon]);
    state.sug = suggestZone(h.lat, h.lon);
    var fixed = hotelFixedZone(h.name);
    if (fixed) {
      state.sug = { zone: fixed, conf: 'high', reason: 'فندق مسجّل عند صاحبة العمل على أنه ' + ZONE_LABEL[fixed] + '.', near: h.name, fixed: true };
      if (!state.zoneTouched) state.zone = fixed;
    } else if (!state.zoneTouched) {
      /* only an unambiguous match fills the field by itself */
      state.zone = state.sug && state.sug.conf === 'high' ? state.sug.zone : null;
    }
    $('#pkName').textContent = h.name || '—';
    $('#pkAddr').textContent = h.addr || 'إحداثيات محفوظة';
    $('#pkKm').textContent = 'على ' + nkm(h.d) + ' كم من وسط الغردقة · ' + nkm(km(AIRPORT, [h.lat, h.lon])) + ' كم من المطار';
    $('#picked').classList.add('show');
    drawMap(); renderZone();
    var f = $('#mapFallback'); if (f) f.style.display = 'none';
  }

  /* ---------- form ---------- */
  function applyTypeMode() {
    var isOver = state.type === 'أوفر داي';
    var rc = $('#routeCard'); if (rc) rc.hidden = false;      /* من / وإلى on every trip */
    var hotelCard = $('#fHotel') ? $('#fHotel').closest('.card') : null;
    if (hotelCard) hotelCard.hidden = isOver;                 /* أوفر داي takes its place from «إلى» */
    $('#results').innerHTML = '';
    var mn = $('#mapNote'); if (mn) mn.style.display = isOver ? 'none' : 'block';
    var picked = $('#picked'); if (picked) picked.classList.toggle('show', !isOver && !!(state.hotel && state.hotel.lat != null));
    var zc = $('#zoneCard');
    if (zc) zc.style.display = (!isOver || (state.hotel && state.hotel.lat != null)) ? 'block' : 'none';
    if (isOver) applyRouteLocation();
    renderLegs();
  }

  /* «من / وإلى»: pickups and destination, each carrying its own location */
  function renderFromList() {
    var w = $('#fromList');
    if (!w) return;
    w.innerHTML = state.fromPlaces.map(function (p, i) {
      return '<span class="from-chip">' + esc(p.name) + '<button type="button" data-i="' + i + '" aria-label="حذف">✕</button></span>';
    }).join('');
    $$('#fromList .from-chip button').forEach(function (b) {
      b.onclick = function () { state.fromPlaces.splice(Number(b.dataset.i), 1); renderFromList(); applyRouteLocation(); };
    });
  }
  function renderToList() {
    var w = $('#toList');
    if (!w) return;
    w.innerHTML = state.toPlaces.map(function (p, i) {
      return '<span class="from-chip">' + esc(p.name) + '<button type="button" data-i="' + i + '" aria-label="حذف">✕</button></span>';
    }).join('');
    $$('#toList .from-chip button').forEach(function (b) {
      b.onclick = function () { state.toPlaces.splice(Number(b.dataset.i), 1); state.toPlace = state.toPlaces[0] || null; renderToList(); applyRouteLocation(); };
    });
  }
  function addToPlace(place) {
    if (!place || !place.name) return;
    if (state.toPlaces.some(function (p) { return p.name === place.name; })) return;
    state.toPlaces.push(place);
    state.toPlace = state.toPlaces[0];
    $('#fTo').value = '';
    $('#toResults').innerHTML = '';
    $('#toHint').hidden = true;
    renderToList();
    applyRouteLocation();
  }
  function resRowHtml(r, i) {
    return '<button type="button" class="res" data-i="' + i + '"><span class="res-ic"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg></span>'
      + '<span class="res-t"><b>' + esc(r.name) + '</b><span>' + esc(r.addr) + '</span></span></button>';
  }
  /* the zone keeps working off these locations: the destination first, then the pickups */
  function applyRouteLocation() {
    var isOver = state.type === 'أوفر داي';
    if (!isOver && state.hotel && state.hotel.lat != null) return;   /* the hotel is the anchor */
    var src = null;
    var toWithCoords = state.toPlaces.filter(function (p) { return p.lat != null; })[0];
    if (toWithCoords) src = { name: toWithCoords.name, addr: '', lat: toWithCoords.lat, lon: toWithCoords.lon };
    if (!src) {
      var fp = state.fromPlaces.filter(function (p) { return p.lat != null; })[0];
      if (fp) src = { name: fp.name, addr: '', lat: fp.lat, lon: fp.lon };
    }
    if (src) {
      src.d = km(HURGHADA, [src.lat, src.lon]);
      state.hotel = src;
      /* the zone only means something inside the local area; القاهره / الاقصر are outside it */
      if (src.d <= 60) {
        state.sug = suggestZone(src.lat, src.lon);
        var fx = hotelFixedZone(src.name);
        if (fx) {
          state.sug = { zone: fx, conf: 'high', reason: 'مكان مسجّل عند صاحبة العمل على أنه ' + ZONE_LABEL[fx] + '.', near: src.name, fixed: true };
          if (!state.zoneTouched) state.zone = fx;
        } else if (!state.zoneTouched) {
          state.zone = state.sug && state.sug.conf === 'high' ? state.sug.zone : null;
        }
      } else {
        state.sug = null;
        state.zone = null;
        state.zoneTouched = false;
      }
    } else {
      state.hotel = null; state.sug = null; state.zone = null;
    }
    renderZone();
    var zc = $('#zoneCard');
    if (zc) zc.style.display = ((src && src.d <= 60) || (!isOver && state.hotel && state.hotel.lat != null)) ? 'block' : 'none';
  }
  var fromTimer = null, fromSeq = 0, toTimer = null, toSeq = 0;
  function onFromInput() {
    var q = $('#fFromSearch').value.trim();
    clearTimeout(fromTimer);
    var res = $('#fromResults');
    if (q.length < 2) { res.innerHTML = ''; return; }
    res.innerHTML = '<div class="hint" style="padding:8px">جارٍ البحث عن "' + esc(q) + '"…</div>';
    fromTimer = setTimeout(function () {
      var seq = ++fromSeq;
      geocode(q).then(function (list) {
        if (seq !== fromSeq) return;
        if (!list.length) { res.innerHTML = '<div class="hint" style="padding:8px">لا نتيجة لهذا الاسم. جرّب اسمًا آخر.</div>'; return; }
        res.innerHTML = list.map(resRowHtml).join('');
        $$('#fromResults .res').forEach(function (b) {
          b.onclick = function () {
            var r = list[Number(b.dataset.i)];
            if (!state.fromPlaces.some(function (p) { return p.name === r.name; })) {
              state.fromPlaces.push({ name: r.name, lat: r.lat, lon: r.lon });
            }
            $('#fFromSearch').value = ''; res.innerHTML = '';
            renderFromList(); applyRouteLocation();
          };
        });
      });
    }, 550);
  }
  function onToInput() {
    var q = $('#fTo').value.trim();
    clearTimeout(toTimer);
    var res = $('#toResults');
    if (!q) { res.innerHTML = ''; $('#toHint').hidden = true; return; }
    /* what she types can always be added as it is */
    var addRow = '<button type="button" class="res add-row" data-add="1"><span class="res-ic">＋</span>'
      + '<span class="res-t"><b>إضافة «' + esc(q) + '»</b><span>كما هي، بدون موقع على الخريطة</span></span></button>';
    res.innerHTML = addRow;
    var wireAdd = function () {
      $$('#toResults .add-row').forEach(function (b) { b.onclick = function () { addToPlace({ name: q, lat: null, lon: null }); }; });
    };
    wireAdd();
    if (q.length < 2) return;
    toTimer = setTimeout(function () {
      var seq = ++toSeq;
      geocodeAny(q).then(function (list) {
        if (seq !== toSeq) return;
        if (!list.length) { $('#toHint').hidden = false; $('#toHint').textContent = 'لا يوجد مكان بهذا الاسم على الخريطة — يمكنك إضافته كما هو.'; return; }
        $('#toHint').hidden = true;
        res.innerHTML = addRow + list.map(resRowHtml).join('');
        wireAdd();
        $$('#toResults .res').forEach(function (b) {
          if (b.dataset.add) return;
          b.onclick = function () {
            var r = list[Number(b.dataset.i)];
            addToPlace({ name: r.name, lat: r.lat, lon: r.lon });
          };
        });
      });
    }, 550);
  }
  /* ---------- contact picker (driver phone) ---------- */
  /* Android Chrome only, and only over https/localhost. Everywhere else the
     field stays a normal typed input: the button stays hidden and nothing runs.
     The API returns arrays ({ tel: [...], name: [...] }) and tel can hold more
     than one number, so everything here is read defensively. */
  function contactsSupported() {
    return !!(navigator.contacts && typeof navigator.contacts.select === 'function');
  }
  /* diagnostic build tag: it shows in the line under the number field, so a
     screenshot proves which build the phone is actually running */
  var PICK_VER = 'v3';
  function errName(e) { return (e && (e.name || e.message)) ? String(e.name || e.message) : 'unknown'; }
  function errMsg(e) { return (e && e.message) ? String(e.message).slice(0, 120) : ''; }
  /* some Android contact stores hand back Arabic-Indic digits */
  function toAsciiDigits(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }
  function showPickHint(msg) {
    var h = $('#pickHint');
    if (!h) return;
    h.hidden = !msg;
    h.textContent = msg || '';
  }
  var pickBusy = false, pickAutoDone = false, pickWatchdog = null;

  function firstVal(v) {
    if (v == null) return '';
    if (Object.prototype.toString.call(v) === '[object Array]') {
      for (var i = 0; i < v.length; i++) {
        var s = firstVal(v[i]);
        if (s) return s;
      }
      return '';
    }
    if (typeof v === 'object') return firstVal(v.value || v.tel || v.number || v.text || '');
    return String(v).replace(/^\s+|\s+$/g, '');
  }

  function normPhone(v) {
    /* spaces, dashes, brackets, Arabic-Indic digits, and +20 / 0020 / 20 prefixes */
    var s = toAsciiDigits(v).replace(/[^\d+]/g, '').replace(/\+/g, '');
    if (/^0020\d{10}$/.test(s)) s = '0' + s.slice(4);        /* 0020 100 123 4567 */
    else if (/^20\d{10}$/.test(s)) s = '0' + s.slice(2);     /* 20 100 123 4567  */
    return s;                                                 /* 01001234567      */
  }

  /* times are typed and shown as 24-hour HH:MM */
  function normTime(v) {
    var raw = String(v == null ? '' : v).replace(/[^\d]/g, '');
    if (!raw) return '';
    var h, m;
    if (raw.length <= 2) { h = Number(raw); m = 0; }
    else if (raw.length === 3) { h = Number(raw.slice(0, 1)); m = Number(raw.slice(1)); }
    else { h = Number(raw.slice(0, raw.length - 2)); m = Number(raw.slice(-2)); }
    if (!(h >= 0 && h <= 23) || !(m >= 0 && m <= 59)) return '';
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  function bindTimeField(sel) {
    var el = $(sel);
    if (!el) return;
    el.addEventListener('blur', function () {
      var v = normTime(el.value);
      if (el.value.trim() && !v) { toast('الوقت بنظام 24 ساعة، مثال 07:30'); el.value = ''; return; }
      el.value = v;
      if (sel === '#fReturnTime') renderLegs();
    });
    el.addEventListener('input', function () { if (sel === '#fReturnTime') renderLegs(); });
  }

  /* ---------- presence: فندق follows the departure time, مندوب is typed ---------- */
  function renderPresence() {
    $$('#presenceChips .chip').forEach(function (b) { b.classList.toggle('on', b.dataset.presence === state.presence); });
    var isRep = state.presence === 'مندوب';
    var wrap = $('#presenceTimeWrap'); if (wrap) wrap.hidden = !isRep;
    var pt = $('#fPresenceTime');
    if (pt) { pt.disabled = !isRep || pt.classList.contains('locked'); if (!isRep) pt.value = ''; }
    var hint = $('#presenceHint');
    if (hint) {
      hint.textContent = isRep
        ? 'اكتب وقت التواجد بنظام 24 ساعة، مثال 11:30 — مطلوب قبل الحفظ.'
        : 'وقت التواجد هو وقت الذهاب نفسه: ' + (normTime($('#fTime').value) || '—');
    }
  }

  var CUR_LABEL = { EGP: 'ج.م', EUR: 'يورو', USD: 'دولار' };
  function curLabel(c) { return CUR_LABEL[c] || CUR_LABEL.EGP; }
  function renderCurChips() {
    $$('#curChips .chip').forEach(function (b) {
      b.classList.toggle('active', (b.dataset.cur || 'EGP') === state.collectCurrency);
    });
  }

  function applyDriverFields() {
    var f = $('#fDriver'), n = $('#fDriverName');
    if (f && !f.disabled && f.value !== String(state.driverPhone == null ? '' : state.driverPhone)) f.value = String(state.driverPhone == null ? '' : state.driverPhone);
    if (n && !n.disabled && n.value !== String(state.driverName == null ? '' : state.driverName)) n.value = String(state.driverName == null ? '' : state.driverName);
  }
  function setPickDiag(msg) {
    var d = $('#pickDiag');
    if (!d) return;
    if (!msg) { d.hidden = true; d.textContent = ''; return; }
    d.hidden = false;
    d.textContent = msg;
  }

  function setFieldValue(sel, val) {
    var el = $(sel);
    if (!el || el.disabled) return false;
    el.value = val;
    try {
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) {}
    /* some Android builds drop a programmatic value while the picker sheet is
       still closing, so the value is written again right after */
    setTimeout(function () { if (el.value !== val) el.value = val; }, 60);
    return true;
  }

  function endPick() {
    pickBusy = false;
    if (pickWatchdog) { clearTimeout(pickWatchdog); pickWatchdog = null; }
  }

  function pickDriverContact() {
    /* Chrome on Android only opens the picker when the call happens inside the
       tap itself: nothing asynchronous, and no DOM work, runs before it */
    var fld = $('#fDriver');
    if (fld && fld.disabled) return;          /* a locked field cannot take the value */
    if (pickBusy) return;

    var api = navigator.contacts;
    var hasApi = !!api, fnType = api ? typeof api.select : 'none';
    if (!hasApi || fnType !== 'function') {
      setPickDiag(PICK_VER + ' · contacts: ' + (hasApi ? 'yes' : 'no') + ' · select: ' + fnType + ' · secure: ' + (window.isSecureContext ? 'yes' : 'no'));
      showPickHint('الاختيار من جهات الاتصال غير متاح على هذا المتصفح — اكتب الرقم يدويًا.');
      return;
    }

    pickBusy = true;
    pickWatchdog = setTimeout(endPick, 60000);

    var pending;
    try {
      pending = api.select(['name', 'tel'], { multiple: false });
    } catch (e) {
      endPick();
      setPickDiag(PICK_VER + ' · threw ' + errName(e) + ': ' + errMsg(e));
      showPickHint('رفض المتصفح فتح جهات الاتصال — اكتب الرقم يدويًا.');
      return;
    }
    setPickDiag(PICK_VER + ' · opened, waiting for the sheet…');
    if (!pending || typeof pending.then !== 'function') {
      endPick();
      setPickDiag(PICK_VER + ' · select returned ' + (typeof pending) + ', not a promise');
      return;
    }

    pending.then(function (list) {
      endPick();
      showPickHint('');
      var n = (list && list.length) ? list.length : 0;
      if (!n) { setPickDiag(PICK_VER + ' · 0 back (closed, or nothing picked)'); return; }
      var c = list[0] || {};
      var tel = firstVal(c.tel);
      var nm = firstVal(c.name);
      var telArr = Object.prototype.toString.call(c.tel) === '[object Array]' ? c.tel : (c.tel == null ? [] : [c.tel]);
      var rawFirst = '';
      try {
        rawFirst = telArr.length ? (typeof telArr[0] === 'object' ? JSON.stringify(telArr[0]) : String(telArr[0])) : '';
      } catch (e) { rawFirst = ''; }
      if (!tel) {
        try { localStorage.setItem('a17_last_pick', JSON.stringify(c).slice(0, 500)); } catch (e) {}
        setPickDiag(PICK_VER + ' · ' + n + ' back · tel[0] · name: ' + (nm || '—') + ' · no number on this contact');
        if (nm) { state.driverName = nm; applyDriverFields(); }
        showPickHint('جهة الاتصال هذه لا تحتوي على رقم مسجّل — اكتب الرقم يدويًا.');
        return;
      }
      var digits = normPhone(tel);
      /* the form keeps its own copy of these two values, so a re-render can never
         wipe what the picker returned: write the state, then render from it */
      if (digits) state.driverPhone = digits;
      if (nm && !String(state.driverName || '').trim()) state.driverName = nm;
      applyDriverFields();
      setTimeout(applyDriverFields, 300);
      var el = $('#fDriver');
      var wrote = !!(el && !el.disabled && el.value === digits);
      setPickDiag(PICK_VER + ' · ' + n + ' back · tel[' + telArr.length + ']: ' + (rawFirst || '—')
        + ' · name: ' + (nm || '—') + ' · wrote: ' + (wrote ? digits : 'no'));
      if (!digits) showPickHint('الرقم في جهة الاتصال غير مقروء — اكتب الرقم يدويًا.');
      else if (!wrote) showPickHint('تمت قراءة الرقم لكن الحقل لا يقبل الكتابة — اكتبه يدويًا.');
    }).catch(function (err) {
      endPick();
      setPickDiag(PICK_VER + ' · error ' + errName(err) + (errMsg(err) ? ': ' + errMsg(err) : ''));
      try { localStorage.setItem('a17_pick_error', errName(err) + ': ' + errMsg(err)); } catch (e) {}
      if (errName(err) !== 'AbortError') showPickHint('جهات الاتصال مقفلة أو غير متاحة — اكتب الرقم يدويًا.');
    });
  }

  function openForm(trip, opts) {
    state.priceOnly = !!(opts && opts.priceOnly);
    state.editId = trip ? trip.id : null;
    state.hotel = trip && trip.lat != null ? { name: trip.hotel, addr: trip.addr || '', lat: trip.lat, lon: trip.lon } : null;
    state.zone = trip ? trip.zone : null;
    state.zoneTouched = !!(trip && trip.zoneMode === 'manual');
    state.type = trip ? trip.type : null;
    state.legs = trip ? trip.legs : null;
    state.vehicle = trip ? trip.vehicle : null;
    state.sug = null;
    $('#formTitle').textContent = state.priceOnly ? 'تعديل السعر' : (trip ? 'تعديل الرحلة' : 'رحلة جديدة');
    $('#btnSave').textContent = state.priceOnly ? 'حفظ السعر' : (trip ? 'حفظ التعديل' : 'حفظ الرحلة');
    $('#fDate').value = trip ? trip.date : todayISO();
    $('#fTime').value = trip ? trip.time : '';
    $('#fHotel').value = trip ? trip.hotel : '';
    state.collectCurrency = (trip && trip.collectCurrency) || 'EGP';
    $('#fCollectAmount').value = trip && trip.collectAmount != null ? trip.collectAmount : '';
    $('#fCollectBy').value = trip ? (trip.collectBy || '') : '';
    renderCurChips();
    state.driverPhone = trip ? (trip.driver || '') : '';
    state.driverName = trip ? (trip.driverName || '') : '';
    applyDriverFields();
    setPickDiag('');
    showPickHint('');
    $('#fReturnTime').value = trip ? (trip.returnTime || '') : '';
    var pblk0 = $('#presenceBlock'); if (pblk0) pblk0.hidden = false;
    state.presence = (trip && trip.presence) || 'فندق';
    state.presenceTime = trip ? (trip.presenceTime || '') : '';
    var ptf0 = $('#fPresenceTime'); if (ptf0) ptf0.value = state.presence === 'مندوب' ? state.presenceTime : '';
    state.fromPlaces = (trip && trip.fromPlaces ? trip.fromPlaces : []).slice();
    state.toPlaces = (trip && trip.toPlaces && trip.toPlaces.length ? trip.toPlaces
      : (trip && trip.toPlace && trip.toPlace.name ? [trip.toPlace] : [])).map(function (p) { return Object.assign({}, p); });
    state.toPlace = state.toPlaces[0] || null;
    $('#fFromSearch').value = '';
    $('#fromResults').innerHTML = '';
    $('#toResults').innerHTML = '';
    $('#fTo').value = '';
    renderFromList(); renderToList();
    $('#fPrice').value = trip && trip.price != null ? trip.price : '';
    $('#results').innerHTML = '';
    pickAutoDone = false;
    renderType(); renderLegs(); renderVehicleChips();
    applyTypeMode();
    var isDriverRole = state.me && (state.me.role === 'driver' || state.me.role === 'ahmed');
    lockFields(state.priceOnly || isDriverRole);
    if (isDriverRole) {
      $('#fDriverName').disabled = false; $('#fDriverName').classList.remove('locked');
      $('#fDriver').disabled = false; $('#fDriver').classList.remove('locked');
      var pbDrv = $('#btnPickContact');
      if (pbDrv) { pbDrv.hidden = !contactsSupported(); pbDrv.disabled = false; }
      $('#formTitle').textContent = 'بيانات السائق';
      $('#btnSave').textContent = 'حفظ اسم ورقم السائق';
      if (state.me.role === 'driver') {
        $$('#presenceChips .chip').forEach(function (b) { b.classList.remove('locked'); });
        var ptf = $('#fPresenceTime'); if (ptf) { ptf.classList.remove('locked'); ptf.disabled = state.presence !== 'مندوب'; }
      }
      /* ahmed keeps driver name and number only: the presence control is not his,
         so it is hidden rather than shown greyed out */
      if (state.me.role === 'ahmed') {
        var pblk = $('#presenceBlock');
        if (pblk) pblk.hidden = true;
      }
    }
    /* on a phone without the contacts API (iPhone Safari, older Android) say so
       once instead of leaving her wondering where the picker went */
    var phoneish = (navigator.maxTouchPoints > 0) && Math.min(window.innerWidth || 999, (window.screen && screen.width) || 999) <= 820;
    if (!contactsSupported() && phoneish && $('#fDriver') && !$('#fDriver').disabled) {
      showPickHint('الاختيار من جهات الاتصال غير متاح على هذا المتصفح — اكتب الرقم يدويًا.');
    }
    var note = $('#formNote');
    if (note) {
      if (isDriverRole) {
        note.hidden = false;
        note.textContent = (state.me.role === 'driver')
          ? 'تعديل اسم ورقم السائق والتواجد فقط. بقية بيانات الرحلة مقفلة ولا تتغير من هنا.'
          : 'تعديل اسم ورقم السائق فقط. بقية بيانات الرحلة مقفلة ولا تتغير من هنا.';
      } else {
        note.hidden = true;
        note.textContent = '';
      }
    }
    var collectCard = $('#collectCard');
    if (collectCard) collectCard.hidden = !(state.me && state.me.role === 'ops');
    var priceFld = $('#fPrice') ? $('#fPrice').closest('.fld') : null;
    var priceCard = priceFld ? priceFld.closest('.card') : null;
    if (priceCard) priceCard.hidden = !state.moneyVisible;
    if (state.hotel && state.hotel.lat != null) { $('#picked').classList.add('show'); afterCoords(); } else { $('#picked').classList.remove('show'); renderZone(); }
    if (state.priceOnly && state.moneyVisible) setTimeout(function () { var pf = $('#fPrice'); if (pf) { pf.focus(); try { pf.select(); } catch (e) {} } }, 380);
    applyDriverFields();
    renderPresence();
    openSheet('#sheetForm');
  }
  function lockFields(on) {
    var base = ['#fDate', '#fTime', '#fReturnTime', '#fHotel', '#fDriver', '#fDriverName', '#fFromSearch', '#fTo', '#fPresenceTime'];
    if (!state.priceOnly) base = base.concat(['#fPrice', '#fCollectAmount', '#fCollectBy']);
    base.forEach(function (sel) {
      var el = $(sel); if (!el) return; el.disabled = on; el.classList.toggle('locked', on);
    });
    if (state.priceOnly) { var pf = $('#fPrice'); if (pf) { pf.disabled = false; pf.classList.remove('locked'); } }
    /* the pick button only belongs where the number can actually be written */
    var pb = $('#btnPickContact');
    if (pb) { pb.hidden = on || !contactsSupported(); pb.disabled = on; }
    $$('#segType .seg-btn, #segLegs .seg-btn, #vehicleChips .chip, #zoneChips .chip, #presenceChips .chip').forEach(function (b) { b.classList.toggle('locked', on); });
  }
  function renderType() { $$('#segType .seg-btn').forEach(function (b) { b.classList.toggle('on', b.dataset.type === state.type); }); applyTypeMode(); }
  function computeLegs() {
    var rt = $('#fReturnTime') ? normTime($('#fReturnTime').value) : '';
    return (state.type === 'مطار' || rt) ? 2 : 1;
  }
  function renderLegs() {
    state.legs = computeLegs();
    var el = $('#legsAuto');
    if (el) el.textContent = Number(state.legs) === 2 ? 'فردتان' : 'فردة';
  }
  function renderVehicleChips() {
    $('#vehicleChips').innerHTML = VEHICLES.map(function (v) {
      return '<button type="button" class="chip' + (state.vehicle === v ? ' on' : '') + '" data-veh="' + esc(v) + '">' + esc(v) + '</button>';
    }).join('');
    $$('#vehicleChips .chip').forEach(function (c) { c.onclick = function () { state.vehicle = c.dataset.veh; renderVehicleChips(); }; });
  }

  function saveForm() {
    /* the driver-details role saves exactly two fields and nothing else */
    if (state.me && (state.me.role === 'driver' || state.me.role === 'ahmed')) {
      if (!state.editId) { toast('غير مسموح'); return; }
      var drvId = state.editId;
      var drvBody = {
        driverName: String(state.driverName == null ? '' : state.driverName).trim(),
        driver: String(state.driverPhone == null ? '' : state.driverPhone).trim()
      };
      if (state.me.role === 'driver') {
        drvBody.presence = state.presence || 'فندق';
        drvBody.presenceTime = (state.presence === 'مندوب') ? normTime($('#fPresenceTime').value) : normTime($('#fTime').value);
      }
      api('PATCH', '/trips/' + drvId, drvBody).then(function (r) {
        closeSheet('#sheetForm'); state.editId = null;
        return refresh().then(function () { return r; });
      }).then(function (r) { toast('تم الحفظ'); offerWhatsApp(pickSaved(r, drvId)); }).catch(function (e) { toast(e.message); });
      return;
    }
    if (state.priceOnly) {
      var p = $('#fPrice').value === '' ? null : Number($('#fPrice').value);
      var prId = state.editId;
      api('PATCH', '/trips/' + prId, { price: p }).then(function (r) {
        closeSheet('#sheetForm'); state.priceOnly = false; state.editId = null;
        return refresh().then(function () { return r; });
      }).then(function (r) { toast('تم حفظ السعر'); offerWhatsApp(pickSaved(r, prId)); }).catch(function (e) { toast(e.message); });
      return;
    }
    var body = {
      date: $('#fDate').value, time: normTime($('#fTime').value), returnTime: normTime($('#fReturnTime').value), type: state.type,
      presence: state.presence || 'فندق',
      presenceTime: (state.presence === 'مندوب') ? normTime($('#fPresenceTime').value) : normTime($('#fTime').value),
      hotel: state.type === 'أوفر داي' ? state.toPlaces.map(function (p) { return p.name; }).join(' + ') : $('#fHotel').value.trim(),
      addr: state.hotel ? state.hotel.addr : '',
      lat: state.hotel && state.hotel.lat != null ? state.hotel.lat : null,
      lon: state.hotel && state.hotel.lon != null ? state.hotel.lon : null,
      distKm: state.hotel && state.hotel.lat != null ? Math.round(km(HURGHADA, [state.hotel.lat, state.hotel.lon]) * 10) / 10 : null,
      zone: state.type === 'أوفر داي' ? null : state.zone,
      zoneMode: state.zoneTouched ? 'manual' : 'auto',
      vehicle: state.vehicle, legs: computeLegs(),
      collectAmount: $('#fCollectAmount') && $('#fCollectAmount').value !== '' ? Number($('#fCollectAmount').value) : null,
      collectCurrency: state.collectCurrency || 'EGP',
      collectBy: $('#fCollectBy') ? $('#fCollectBy').value.trim() : '',
      driverName: String(state.driverName == null ? $('#fDriverName').value : state.driverName).trim(),
      driver: String(state.driverPhone == null ? $('#fDriver').value : state.driverPhone).trim(),
      pickup: state.fromPlaces.map(function (p) { return p.name; }).join(' + '),
      fromPlaces: state.fromPlaces.map(function (p) { return { name: p.name, lat: p.lat, lon: p.lon }; }),
      toPlaces: state.toPlaces.map(function (p) { return { name: p.name, lat: p.lat, lon: p.lon }; }),
      toPlace: state.toPlaces[0] ? { name: state.toPlaces[0].name, lat: state.toPlaces[0].lat, lon: state.toPlaces[0].lon } : null,
      price: $('#fPrice').value === '' ? null : Number($('#fPrice').value)
    };
    var missing = [];
    if (!body.date) missing.push('التاريخ');
    if (!body.time) missing.push('الوقت');
    if (!body.type) missing.push('اسم الرحلة');
    if (!body.hotel) missing.push(state.type === 'أوفر داي' ? 'المكان في «إلى»' : 'اسم الفندق');
    if (!body.vehicle) missing.push('نوع المركبة');
    if (!body.legs) missing.push('عدد الفردات');
    if (body.presence === 'مندوب' && !body.presenceTime) missing.push('وقت التواجد');
    if (missing.length) { toast('ناقص: ' + missing.join('، ')); return; }
    var fullId = state.editId;
    var req = fullId ? api('PATCH', '/trips/' + fullId, body) : api('POST', '/trips', body);
    req.then(function (r) {
      closeSheet('#sheetForm'); state.editId = null;
      return refresh().then(function () { return r; });
    }).then(function (r) { toast('تم الحفظ'); offerWhatsApp(pickSaved(r, fullId)); }).catch(function (e) { toast(e.message); });
  }

  /* ---------- detail ---------- */
  function openDetail(id) {
    var t = state.trips.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    var rows = '';
    function row(k, v) { if (v === undefined || v === null || v === '') return; rows += '<div class="dl"><span>' + k + '</span><b>' + v + '</b></div>'; }
    var cn = t.status === 'cancelled';
    row('التاريخ', esc(fmtDate(t.date)) + ' · ' + esc(t.date));
    row('وقت الذهاب', esc(t.time || '—'));
    if (t.returnTime) row('وقت العودة', esc(t.returnTime));
    if (t.presence) row('التواجد', esc(t.presence) + (t.presenceTime || t.time ? ' · ' + esc(t.presenceTime || t.time) : ''));
    row('اسم الرحلة', esc(t.type || '—'));
    if (t.type !== 'أوفر داي') row('المنطقة', esc(ZONE_LABEL[t.zone] || t.zone || '—'));
    var fromNames = (t.fromPlaces || []).map(function (p) { return p.name; }).filter(Boolean);
    if (fromNames.length || t.pickup) row('من', esc(fromNames.length ? fromNames.join(' + ') : t.pickup));
    var toNames = (t.toPlaces || []).map(function (p) { return p.name; }).filter(Boolean);
    if (!toNames.length && t.toPlace && t.toPlace.name) toNames = [t.toPlace.name];
    if (toNames.length) row('إلى', esc(toNames.join(' + ')));
    row('نوع المركبة', esc(t.vehicle || '—'));
    row('عدد الفردات', Number(t.legs) === 2 ? 'فردتان' : 'فردة');
    row('اسم السائق', esc(t.driverName || '—'));
    row('رقم السائق', t.driver ? '<a href="tel:' + esc(t.driver) + '" style="color:var(--brand);text-decoration:none">' + esc(t.driver) + '</a>' : '—');
    if (state.moneyVisible) row('السعر', t.price == null ? '<span style="color:var(--ink3)">بدون سعر بعد</span>' : esc(money(t.price)) + ' ج.م');
    if (t.collectAmount != null) row('التحصيل', esc(money(t.collectAmount)) + ' ' + esc(curLabel(t.collectCurrency)) + (t.collectBy ? ' — ' + esc(t.collectBy) : ''));
    if (t.type !== 'أوفر داي') {
      row('المسافة من الغردقة', t.distKm != null ? nkm(t.distKm) + ' كم' : '—');
    }
    row('أُضيفت', esc(fmtDateTime(t.createdAt)) + ' — ' + esc(t.createdBy || ''));
    if (t.updatedAt && (t.history || []).length > 1) row('آخر تعديل', esc(fmtDateTime(t.updatedAt)) + ' — ' + esc(t.updatedBy || ''));
    var hist = (t.history || []).slice().reverse().map(function (e) {
      var what;
      if (e.act === 'create') what = 'أُضيفت الرحلة';
      else if (e.act === 'cancel') what = 'أُلغيت الرحلة';
      else if (e.act === 'depart') what = 'انطلقت الرحلة';
      else if (e.act === 'restore') what = 'أُعيدت الرحلة إلى العمل';
      else what = 'عُدّل: ' + ((e.fields && e.fields.length) ? e.fields.join('، ') : '—');
      return '<div class="hist-row' + (e.act === 'create' ? ' dim' : '') + '"><span class="hist-dot"></span><div class="hist-b"><b>' + esc(what) + '</b><span>' + esc(fmtDateTime(e.at)) + ' · ' + esc(e.by || '') + '</span></div></div>';
    }).join('');
    $('#detailBody').innerHTML =
      (cn ? '<div class="cancel-banner">هذه الرحلة ملغية — ' + esc(t.cancelledBy || '') + ' · ' + esc(fmtDateTime(t.cancelledAt)) + '</div>' : '')
      + '<div class="detail-hero"><h3>' + esc(t.hotel || '—') + '</h3>'
      + '<p>' + esc(fmtDate(t.date)) + ' · ' + esc(t.time || '') + (t.returnTime ? ' ← ' + esc(t.returnTime) : '') + ' · ' + esc(t.type || '') + '</p>'
      + (state.moneyVisible ? (t.price == null ? '<div class="amt" style="font-size:18px;opacity:.85">بدون سعر</div>' : '<div class="amt">' + money(t.price) + ' <span style="font-size:13px;font-weight:500">ج.م</span></div>') : '<div class="amt" style="font-size:18px;opacity:.75">المبلغ مخفي</div>')
      + '</div>'
      + '<div class="card" style="padding:4px 14px">' + rows + '</div>'
      + '<div class="card"><p class="card-t">سجل التعديلات</p><div class="hist">' + (hist || '<p class="hint" style="margin:0">لا توجد تعديلات بعد.</p>') + '</div></div>';

    var role = state.me ? state.me.role : '';
    var foot = '';
    if (role === 'ahmed' || role === 'driver') foot = '<button class="btn btn-soft" id="btnEdit" style="flex:1">اسم ورقم السائق</button>';
    else if (role === 'owner') foot = '<button class="btn btn-soft" id="btnEdit" style="flex:1">تعديل السعر</button>';
    else foot = '<button class="btn btn-soft" id="btnEdit" style="flex:1">تعديل</button>'
      + '<button class="btn btn-ghost" id="btnDeparted">' + (t.departedAt ? 'انطلقت ✓' : 'انطلقت') + '</button>'
      + '<button class="btn btn-ghost" id="btnCancelTrip" style="color:#b91c1c;border-color:#fecaca">' + (cn ? 'إرجاع' : 'إلغاء') + '</button>';
    $('#detailFoot').innerHTML = foot;
    var be = $('#btnEdit');
    if (be) be.onclick = function () { closeSheet('#sheetDetail'); setTimeout(function () { openForm(t, role === 'owner' ? { priceOnly: true } : undefined); }, 200); };
    var bc = $('#btnCancelTrip');
    if (bc) bc.onclick = function () {
      if (!cn && !confirm('هل تريد إلغاء هذه الرحلة؟ ستبقى ظاهرة ومعلّمة «ملغية».')) return;
      api('POST', '/trips/' + t.id + (cn ? '/restore' : '/cancel')).then(function () { closeSheet('#sheetDetail'); return refresh(); })
        .then(function () { toast(cn ? 'أُعيدت الرحلة إلى العمل' : 'أُلغيت الرحلة'); }).catch(function (e) { toast(e.message); });
    };
    var bd = $('#btnDeparted');
    if (bd) bd.onclick = function () {
      if (!confirm('هل تريد تسجيل أن هذه الرحلة انطلقت؟ سيُرسل تنبيه إلى أحمد.')) return;
      api('POST', '/trips/' + t.id + '/depart').then(function () { closeSheet('#sheetDetail'); return refresh(); })
        .then(function () { toast('تم تسجيل أن الرحلة انطلقت'); }).catch(function (e) { toast(e.message); });
    };
    openSheet('#sheetDetail');
  }

  /* ---------- alerts ---------- */
  /* ---------- alert sound + vibration ---------- */
  /* Browsers block audio until the page has been touched, so the audio context is
     created (and unlocked with a silent tick) on the first tap/scroll/key, not on load. */
  var actx = null, audioUnlocked = false, alertIdsKey = 'a17_alert_ids', alertTimer = null;
  function unlockAudio() {
    if (audioUnlocked) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = actx || new AC();
      if (actx.state === 'suspended') actx.resume();
      var o = actx.createOscillator(), g = actx.createGain();
      g.gain.value = 0.0001;
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 0.02);
      audioUnlocked = true;
    } catch (e) {}
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, unlockAudio, { passive: true });
  });

  function alertBeep() {
    try { if (navigator.vibrate) navigator.vibrate([140, 70, 140]); } catch (e) {}
    try {
      if (!actx) return;
      if (actx.state === 'suspended') actx.resume();
      var t0 = actx.currentTime + 0.02;
      [880, 1180].forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        var t = t0 + i * 0.18;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.26, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + 0.2);
      });
    } catch (e) {}
  }

  function alertKey(a) { return a.id || ((a.at || '') + '|' + (a.tripId || '') + '|' + (a.kind || '')); }
  function checkNewAlerts(alerts, quiet) {
    var seen = {};
    try { (JSON.parse(localStorage.getItem(alertIdsKey) || '[]') || []).forEach(function (k) { seen[k] = 1; }); } catch (e) {}
    var fresh = (alerts || []).filter(function (a) { return !seen[alertKey(a)]; });
    (alerts || []).forEach(function (a) { seen[alertKey(a)] = 1; });
    var ids = Object.keys(seen);
    if (ids.length > 300) ids = ids.slice(ids.length - 300);
    try { localStorage.setItem(alertIdsKey, JSON.stringify(ids)); } catch (e) {}
    if (!quiet && fresh.length) alertBeep();
    return fresh.length;
  }

  function canGetAlerts() { return !!(state.me && (state.me.role === 'owner' || state.me.role === 'ahmed')); }

  function pollAlerts() {
    if (!canGetAlerts() || document.hidden) return Promise.resolve();
    return api('GET', '/alerts').then(function (j) {
      state.alerts = j.alerts || [];
      checkNewAlerts(state.alerts, false);
      renderAlertBadge();
      var sheet = $('#sheetAlerts');
      if (sheet && sheet.classList.contains('open')) renderAlerts();
    }).catch(function () {});
  }
  function startAlertWatch() {
    if (alertTimer || !canGetAlerts()) return;
    alertTimer = setInterval(pollAlerts, 45000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pollAlerts(); });
  }
  function stopAlertWatch() { if (alertTimer) { clearInterval(alertTimer); alertTimer = null; } }

  function renderAlertBadge() {
    var dot = $('#alertDot'); if (!dot) return;
    var seen = '';
    try { seen = localStorage.getItem(SEEN_KEY) || ''; } catch (e) {}
    var n = state.alerts.filter(function (a) { return a.at > seen; }).length;
    dot.textContent = n > 9 ? '9+' : String(n);
    dot.style.display = n ? 'grid' : 'none';
  }
  function alertMeta(a) {
    if (a.kind === 'cancel') return { t: 'أُلغيت رحلة', c: '#dc2626', ic: '✕' };
    if (a.kind === 'restore') return { t: 'أُعيدت رحلة إلى العمل', c: '#0f766e', ic: '↺' };
    if (a.kind === 'depart') return { t: 'انطلقت رحلة', c: '#0284c7', ic: '↗' };
    return { t: 'تنبيه', c: '#5c6f7a', ic: '•' };
  }
  function renderAlerts() {
    var w = $('#alertsList'); if (!w) return;
    if (!state.alerts.length) { w.innerHTML = '<p class="hint" style="text-align:center;margin:24px 0">لا توجد تنبيهات بعد.</p>'; return; }
    w.innerHTML = state.alerts.map(function (a) {
      var m = alertMeta(a);
      return '<div class="card" style="padding:12px;margin-bottom:8px"><div style="display:flex;gap:9px;align-items:flex-start">'
        + '<span style="width:26px;height:26px;border-radius:9px;background:' + m.c + '1a;color:' + m.c + ';display:grid;place-items:center;font-weight:800;flex:0 0 auto">' + m.ic + '</span>'
        + '<div style="flex:1;min-width:0"><b style="font-size:13px;color:' + m.c + '">' + m.t + '</b>'
        + '<div style="font-size:12.5px;font-weight:700;margin-top:2px">' + esc(a.hotel || '—') + '</div>'
        + '<div style="font-size:12px;color:var(--ink2);margin-top:4px;font-weight:700">' + esc(a.time || '--:--') + (a.returnTime ? ' ← ' + esc(a.returnTime) : '') + ' · ' + esc(a.vehicle || '—') + ' · ' + (Number(a.legs) === 2 ? 'فردتان' : 'فردة') + (a.type ? ' · ' + esc(a.type) : '') + (a.zone ? ' · ' + esc(ZONE_LABEL[a.zone] || a.zone) : '') + '</div>'
        + '<div style="font-size:12px;color:var(--ink2);margin-top:2px">السائق: ' + (a.driver ? '<a href="tel:' + esc(a.driver) + '" style="color:var(--brand);text-decoration:none;font-weight:700">' + esc(a.driver) + '</a>' : '<span style="color:var(--ink3)">غير مسجّل</span>') + (a.driverName ? ' · ' + esc(a.driverName) : '') + '</div>'
        + '<div style="font-size:11px;color:var(--ink3);margin-top:3px">' + esc(a.date || '') + ' · ' + esc(fmtDateTime(a.at)) + (a.by ? ' · ' + esc(a.by) : '') + '</div>'
        + '</div></div></div>';
    }).join('');
  }
  function renderAccCollect(c) {
    var w = $('#accCollect');
    if (!w) return;
    c = c || { byCurrency: [], byCollector: [] };
    var cur = c.byCurrency || [], by = c.byCollector || [];
    var html = '<div class="card" style="margin-top:12px"><p class="card-t">التحصيلات</p>';
    if (!cur.length) {
      html += '<p class="hint" style="margin:0">لم يسجّل أحد تحصيلًا بعد. الأوبريشن يسجّله مع كل رحلة.</p></div>';
      w.innerHTML = html;
      return;
    }
    html += '<p class="card-sub">حسب العملة</p>';
    cur.forEach(function (x) {
      html += '<div class="dl"><span>' + esc(curLabel(x.currency)) + ' · ' + x.count + (x.count === 1 ? ' رحلة' : ' رحلات') + '</span>'
        + '<b>' + esc(money(x.total)) + ' ' + esc(curLabel(x.currency)) + '</b></div>';
    });
    html += '<p class="card-sub" style="margin-top:14px">حسب من حصّل</p>';
    by.forEach(function (p) {
      html += '<div class="coll-who"><b>' + esc(p.name) + '</b><span>' + p.count + (p.count === 1 ? ' رحلة' : ' رحلات') + '</span></div>';
      p.byCurrency.forEach(function (x) {
        html += '<div class="dl"><span>' + esc(curLabel(x.currency)) + '</span><b>' + esc(money(x.total)) + ' ' + esc(curLabel(x.currency)) + '</b></div>';
      });
    });
    html += '</div>';
    w.innerHTML = html;
  }

  function subscribePush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) { toast('هذا الهاتف لا يدعم الإشعارات'); return; }
    api('GET', '/push/key').then(function (k) {
      if (!k.key) { toast('الإشعارات غير مهيّأة على الخادم'); return; }
      return navigator.serviceWorker.register('/sw.js').then(function () {
        return navigator.serviceWorker.ready;
      }).then(function (reg) {
        return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64(k.key) });
      }).then(function (sub) {
        return api('POST', '/push/subscribe', sub.toJSON ? sub.toJSON() : sub);
      }).then(function () { toast('تم تشغيل الإشعارات على هذا الهاتف'); });
    }).catch(function (e) { toast('تعذّر تشغيل الإشعارات'); });
  }
  function urlBase64(s) {
    var p = '='.repeat((4 - s.length % 4) % 4);
    var b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
    var arr = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) arr[i] = b.charCodeAt(i);
    return arr;
  }

  /* ---------- accounts ---------- */
  var accUnlocked = false;
  function renderAccGate() {
    var role = state.me ? state.me.role : '';
    var lock = $('#accLock'), body = $('#accBody'), t = $('#accLockTitle'), tx = $('#accLockText'), btn = $('#btnAccAction');
    if (role === 'ops' || !role) {
      lock.hidden = false; body.hidden = true;
      t.textContent = 'هذه الصفحة غير متاحة لك';
      tx.textContent = 'صفحة الحسابات لصاحبة العمل وأحمد ١٧ فقط.';
      btn.hidden = true;
      return;
    }
    if (accUnlocked) { lock.hidden = true; body.hidden = false; return; }
    lock.hidden = false; body.hidden = true;
    btn.hidden = false;
    btn.onclick = function () { openPinSheet(getPinHash() ? 'unlock' : 'set'); };
    if (!getPinHash()) {
      t.textContent = 'إنشاء كلمة مرور لصفحة الحسابات';
      tx.textContent = 'ضعي كلمة مرور تعرفينها وحدك، وستُطلب منك في كل مرة تفتحينها. (هذا قفل إضافي على الهاتف فوق حسابك في التطبيق.)';
      btn.textContent = 'إنشاء كلمة المرور';
    } else {
      t.textContent = 'الصفحة مقفلة';
      tx.textContent = 'أدخلي كلمة المرور التي وضعتِها.';
      btn.textContent = 'افتحي بكلمة المرور';
    }
  }
  var pinMode = 'unlock';
  function openPinSheet(mode) {
    pinMode = mode;
    $('#pinErr').classList.remove('show');
    $('#pin1').value = ''; $('#pin2').value = '';
    var isSet = mode === 'set';
    $('#pinTitle').textContent = isSet ? 'كلمة مرور جديدة لصفحة الحسابات' : 'أدخلي كلمة مرور الحسابات';
    $('#pinHint').textContent = isSet ? 'اختاري كلمة مرور (٤ أرقام أو أكثر).' : 'كلمة المرور التي وضعتِها.';
    $('#pin2Wrap').hidden = !isSet;
    $('#btnPinGo').textContent = isSet ? 'حفظ وفتح' : 'فتح';
    $('#btnForgotPin').hidden = isSet || !getPinHash();
    $('#pinNote').textContent = 'هذا قفل على هذا الهاتف. الحماية الحقيقية أصبحت من حسابك على الخادم.';
    openSheet('#sheetPin');
  }
  function submitPin() {
    var v = $('#pin1').value.trim(), err = $('#pinErr');
    err.classList.remove('show');
    if (pinMode === 'set') {
      if (v.length < 4) { err.textContent = '٤ أرقام على الأقل'; err.classList.add('show'); return; }
      if (v !== $('#pin2').value.trim()) { err.textContent = 'كلمتا المرور غير متطابقتين'; err.classList.add('show'); return; }
      savePinHash(v); accUnlocked = true; closeSheet('#sheetPin'); renderAccGate(); renderAcc(); renderMonthGate(); if (!$('#pageMonth').hidden) renderMonth(); toast('تم حفظ كلمة المرور'); return;
    }
    if (hashPin(v) !== getPinHash()) { err.textContent = 'كلمة المرور غير صحيحة'; err.classList.add('show'); $('#pin1').value = ''; return; }
    accUnlocked = true; closeSheet('#sheetPin'); renderAccGate(); renderAcc(); renderMonthGate(); if (!$('#pageMonth').hidden) renderMonth(); toast('فُتحت');
  }
  function renderAcc() {
    if (!state.moneyVisible) return;
    api('GET', '/accounts').then(function (d) {
      $('#accMoney').textContent = money(d.total);
      $('#accPriced').textContent = d.pricedCount;
      $('#accUnpriced').textContent = d.unpricedCount;
      $('#accCancelled').textContent = d.cancelledCount;
      var html = '';
      (d.days || []).forEach(function (day) {
        html += '<section class="day"><div class="day-head"><div class="day-top"><div class="day-date"><b>' + esc(fmtDate(day.date)) + '</b><span>' + esc(day.date) + '</span></div>'
          + '<span class="sum-chip money"><b>' + money(day.total) + '</b> ج.م</span></div></div>';
        day.trips.slice().sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); }).forEach(function (t) {
          html += '<button class="trip" data-accid="' + esc(t.id) + '"><div class="t-time"><b>' + esc(t.time || '--:--') + '</b><span>' + esc(t.vehicle || '') + '</span></div>'
            + '<div class="t-main"><p class="t-hotel">' + esc(t.hotel || '—') + '</p><div class="t-meta">' + typeTag(t.type) + '<span class="tag legs">' + (Number(t.legs) === 2 ? 'فردتان' : 'فردة') + '</span></div>'
            + '<div class="t-sub">' + (t.driverName ? '<i>' + esc(t.driverName) + '</i>' : '') + (t.driver ? '<i>' + esc(t.driver) + '</i>' : '') + '</div></div>'
            + '<div class="t-price"><b>' + money(t.price) + '</b><span>ج.م</span></div></button>';
        });
        html += '</section>';
      });
      if ((d.unpriced || []).length) {
        html += '<section class="day"><div class="day-head"><div class="day-top"><div class="day-date"><b>رحلات بدون سعر</b><span>لا يزال سعرها مطلوبًا منك</span></div>'
          + '<span class="sum-chip" style="background:#fef6e7;border-color:#fbe3b6;color:#b45309"><b>' + d.unpriced.length + '</b></span></div></div>';
        d.unpriced.forEach(function (t) {
          html += '<button class="trip" data-accid="' + esc(t.id) + '"><div class="t-time"><b>' + esc(t.time || '--:--') + '</b><span>' + esc(t.vehicle || '') + '</span></div>'
            + '<div class="t-main"><p class="t-hotel">' + esc(t.hotel || '—') + '</p><div class="t-meta">' + typeTag(t.type) + '<span class="tag warn">بدون سعر</span></div>'
            + '<div class="t-sub">' + (t.driverName ? '<i>' + esc(t.driverName) + '</i>' : '') + '<i>' + esc(t.date || '') + '</i></div></div>'
            + '<div class="t-price"><b>—</b><span>حددي السعر</span></div></button>';
        });
        html += '</section>';
      }
      if (!html) html = '<div class="empty" style="padding:28px 16px"><h3>لا توجد حسابات بعد</h3><p>بمجرد تحديد سعر أي رحلة، ستظهر هنا تلقائيًا.</p></div>';
      $('#accLedger').innerHTML = html;
      renderAccCollect(d.collections);
      $$('#accLedger .trip').forEach(function (btn) {
        btn.onclick = function () {
          var t = state.trips.filter(function (x) { return x.id === btn.dataset.accid; })[0];
          if (!t) return;
          if (state.me.role === 'owner') openForm(t, { priceOnly: true }); else openDetail(t.id);
        };
      });
    }).catch(function () {});
  }

  /* ---------- export ---------- */
  function exportXlsx() {
    if (!state.moneyVisible) { toast('التصدير لصاحبة العمل فقط'); return; }
    var trips = state.trips.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    if (!trips.length) { toast('لا توجد رحلات للتصدير'); return; }
    try {
      var bytes = buildXlsx(trips);
      var blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'A17-trips-' + todayISO() + '.xlsx';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      toast('تم تصدير الملف');
    } catch (e) { toast('فشل التصدير'); }
  }

  /* ---------- month view (owner / ahmed: it carries money) ---------- */
  function monthLabel(ym) {
    try {
      var d = new Date(ym + '-01T12:00:00');
      return d.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' });
    } catch (e) { return ym; }
  }
  function monthShift(n) {
    var p = state.month.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1 + n, 1);
    state.month = d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1);
    renderMonth();
  }
  function renderMonthGate() {
    var role = state.me ? state.me.role : '';
    var lock = $('#monthLock'), body = $('#monthBody'), t = $('#monthLockTitle'), tx = $('#monthLockText'), btn = $('#btnMonthAction');
    if (!lock || !body) return;
    if (role !== 'owner' && role !== 'ahmed') { lock.hidden = true; body.hidden = true; return; }
    if (accUnlocked) { lock.hidden = true; body.hidden = false; return; }
    lock.hidden = false; body.hidden = true;
    btn.hidden = false;
    btn.onclick = function () { openPinSheet(getPinHash() ? 'unlock' : 'set'); };
    if (!getPinHash()) {
      t.textContent = 'إنشاء كلمة مرور لصفحة الشهر';
      tx.textContent = 'هذه الصفحة تعرض الأسعار والإجماليات، لذلك تُقفل بكلمة مرور الحسابات نفسها. أدخليها مرة واحدة.';
      btn.textContent = 'إنشاء كلمة المرور';
    } else {
      t.textContent = 'الصفحة مقفلة';
      tx.textContent = 'أدخلي كلمة مرور الحسابات لعرض إجمالي الشهر.';
      btn.textContent = 'افتحي بكلمة المرور';
    }
  }
  function renderMonth() {
    if (!state.moneyVisible) return;
    api('GET', '/month?month=' + encodeURIComponent(state.month)).then(function (d) {
      $('#monthLabel').textContent = monthLabel(d.month || state.month);
      $('#monthMoney').textContent = money(d.total);
      $('#monthDays').textContent = (d.days || []).length;
      $('#monthTrips').textContent = d.tripsCount || 0;
      $('#monthUnpriced').textContent = d.unpricedCount || 0;
      var html = '';
      (d.days || []).forEach(function (day) {
        var bits = [];
        if (day.count) bits.push(day.count + (day.count === 1 ? ' رحلة' : ' رحلات'));
        if (day.legs) bits.push(day.legs + ' فردة');
        if (day.unpriced) bits.push(day.unpriced + ' بدون سعر');
        if (day.cancelled) bits.push(day.cancelled + ' ملغية');
        html += '<section class="day" style="margin-bottom:8px"><button class="mday" data-day="' + esc(day.date) + '">'
          + '<div class="day-date"><b>' + esc(fmtDate(day.date)) + '</b><span>' + esc(bits.join(' · ') || '—') + '</span></div>'
          + '<span class="sum-chip' + (day.total ? ' money' : '') + '"><b>' + money(day.total) + '</b> ج.م</span>'
          + '<span class="chev"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></span>'
          + '</button></section>';
      });
      if (!html) html = '<div class="empty" style="padding:28px 16px"><h3>هذا الشهر فارغ حتى الآن</h3><p>بمجرد إدخال رحلة في الشهر، ستظهر هنا بإجمالي يومها.</p></div>';
      $('#monthList').innerHTML = html;
      $$('#monthList .mday').forEach(function (b) { b.onclick = function () { openDaySheet(b.dataset.day); }; });
    }).catch(function (e) { toast(e.message || 'تعذّر جلب الشهر'); });
  }
  function openDaySheet(date) {
    $('#dayTitle').textContent = fmtDate(date);
    $('#dayList').innerHTML = '<p class="hint" style="text-align:center;margin:18px 0">جارٍ التحميل…</p>';
    $('#dayFoot').hidden = true;
    openSheet('#sheetDay');
    api('GET', '/trips?from=' + encodeURIComponent(date) + '&to=' + encodeURIComponent(date)).then(function (r) {
      var list = (r.trips || []).slice().sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); });
      var total = 0, unpriced = 0;
      var html = '';
      list.forEach(function (t) {
        var cn = t.status === 'cancelled';
        if (!cn && t.price != null) total += Number(t.price) || 0;
        if (!cn && t.price == null) unpriced++;
        html += '<section class="day" style="margin-bottom:8px"><button class="trip' + (cn ? ' cancelled' : '') + '" data-tripid="' + esc(t.id) + '">'
          + '<div class="t-time"><b>' + esc(t.time || '--:--') + '</b><span>' + esc(t.vehicle || '') + '</span></div>'
          + '<div class="t-main"><p class="t-hotel">' + esc(t.hotel || '—') + '</p>'
          + '<div class="t-meta">' + typeTag(t.type) + '<span class="tag legs">' + (Number(t.legs) === 2 ? 'فردتان' : 'فردة') + '</span>'
          + (t.returnTime ? '<span class="tag">عودة ' + esc(t.returnTime) + '</span>' : '')
          + (t.presence ? '<span class="tag">تواجد: ' + esc(t.presence) + ' ' + esc(t.presenceTime || t.time || '') + '</span>' : '')
          + (t.zone ? '<span class="tag">' + esc(ZONE_LABEL[t.zone] || t.zone) + '</span>' : '')
          + (cn ? '<span class="tag warn" style="background:#fde8e8;border-color:#fbc9c9;color:#b91c1c">ملغية</span>' : '') + '</div>'
          + '<div class="t-sub">' + (t.driverName ? '<i>' + esc(t.driverName) + '</i>' : '') + (t.driver ? '<i>' + esc(t.driver) + '</i>' : '') + '</div></div>'
          + '<div class="t-price"><b>' + (t.price == null ? '—' : money(t.price)) + '</b><span>' + (t.price == null ? 'بدون سعر' : 'ج.م') + '</span></div>'
          + '</button></section>';
      });
      $('#dayList').innerHTML = html || '<p class="hint" style="text-align:center;margin:18px 0">لا توجد رحلات في هذا اليوم.</p>';
      $('#dayTotal').textContent = money(total);
      $('#dayFoot').hidden = !list.length;
      $('#dayFoot').querySelector('span').textContent = unpriced
        ? 'إجمالي اليوم (' + unpriced + ' رحلة بدون سعر غير محسوبة)'
        : 'إجمالي اليوم';
      $$('#dayList .trip').forEach(function (b) { b.onclick = function () { closeSheet('#sheetDay'); openDetail(b.dataset.tripid); }; });
    }).catch(function () {
      $('#dayList').innerHTML = '<p class="hint" style="text-align:center;margin:18px 0">تعذّر جلب رحلات هذا اليوم.</p>';
    });
  }

  /* ---------- pages ---------- */
  function switchPage(p) {
    var role = state.me ? state.me.role : '';
    if (p === 'month' && role !== 'owner' && role !== 'ahmed') p = 'ops';
    $('#pageOps').hidden = p !== 'ops';
    $('#pageAcc').hidden = p !== 'acc';
    var pm = $('#pageMonth'); if (pm) pm.hidden = p !== 'month';
    $$('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.page === p); });
    if (p === 'acc') { renderAccGate(); if (accUnlocked) renderAcc(); }
    if (p === 'month') { renderMonthGate(); if (accUnlocked) renderMonth(); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- WhatsApp to the driver ---------- */
  /* offered right after a trip with a driver name and number is saved; nothing is
     sent until the person taps إرسال, and the same trip is never asked twice
     unless its details change */
  var WA_ROLES = { ahmed: 1, driver: 1 };   /* the two عم أحمد accounts only */
  var WA_KEY = 'a17_wa_asked';

  function waIntl(raw) {
    var d = toAsciiDigits(raw).replace(/[^\d+]/g, '').replace(/\+/g, '');
    if (!d) return '';
    if (d.indexOf('00') === 0) d = d.slice(2);           /* 0020… -> 20…               */
    if (/^0\d{10}$/.test(d)) return '20' + d.slice(1);    /* 01001234567 -> 201001234567 */
    if (/^1\d{9}$/.test(d)) return '20' + d;              /* 1001234567  -> 201001234567 */
    return d;                                             /* already international       */
  }
  function waValid(intl) { return /^\d{10,15}$/.test(intl); }

  function waFrom(t) {
    var list = [];
    if (t.fromPlaces && t.fromPlaces.length) list = t.fromPlaces.map(function (p) { return p.name; });
    else if (t.pickup) list = String(t.pickup).split(' + ');
    return list.filter(function (x) { return x && String(x).trim(); });
  }
  function waTo(t) {
    var list = [];
    if (t.toPlaces && t.toPlaces.length) list = t.toPlaces.map(function (p) { return p.name; });
    else if (t.toPlace && t.toPlace.name) list = [t.toPlace.name];
    else if (t.hotel && t.type === 'أوفر داي') list = String(t.hotel).split(' + ');
    return list.filter(function (x) { return x && String(x).trim(); });
  }

  function waText(t) {
    var from = waFrom(t), to = waTo(t);
    var lines = [];
    lines.push('تشغيلة ALAMID Travel');
    lines.push('التاريخ: ' + fmtDate(t.date) + (t.date ? ' ' + String(t.date).slice(0, 4) : ''));
    lines.push('اسم الرحلة: ' + (t.type || '—'));
    lines.push('من: ' + (from.length ? from.join('، ') : '—'));
    lines.push('إلى: ' + (to.length ? to.join('، ') : '—'));
    if (t.time) lines.push('وقت الذهاب: ' + t.time);
    if (t.returnTime) lines.push('وقت العودة: ' + t.returnTime);
    if (t.presence) lines.push('التواجد: ' + t.presence + ' ' + (t.presenceTime || t.time || ''));
    if (t.legs) lines.push('الفردات: ' + (Number(t.legs) === 2 ? 'فردتان' : 'فردة'));
    if (t.driverName) lines.push('السائق: ' + t.driverName);
    lines.push('');
    lines.push('ALAMID Travel');
    return lines.join('\n');
  }

  function waHash(t) {
    var s = [t.date, t.type, waFrom(t).join('|'), waTo(t).join('|'), t.time, t.returnTime, t.legs, t.driverName, waIntl(t.driver), t.presence, t.presenceTime].join('~');
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return 'h' + h.toString(36);
  }

  function pickSaved(r, id) {
    var t = (r && r.trip) || null;
    if (t && t.id) return t;
    var found = id ? state.trips.filter(function (x) { return x.id === id; })[0] : null;
    return found || t;
  }

  function offerWhatsApp(t) {
    if (!t || !t.id) return;
    if (!(state.me && WA_ROLES[state.me.role])) return;
    var name = String(t.driverName == null ? '' : t.driverName).trim();
    var phone = String(t.driver == null ? '' : t.driver).trim();
    if (!name || !phone) return;                    /* no driver details: no question */
    var intl = waIntl(phone), ok = waValid(intl);
    var h = waHash(t), asked = {};
    try { asked = JSON.parse(localStorage.getItem(WA_KEY) || '{}') || {}; } catch (e) { asked = {}; }
    if (asked[t.id] === h) return;                  /* same trip, same details: ask once */
    asked[t.id] = h;
    try { localStorage.setItem(WA_KEY, JSON.stringify(asked)); } catch (e) {}
    var text = waText(t);
    $('#waWho').textContent = name + ' (' + phone + ')';
    $('#waPreview').textContent = text;
    var note = $('#waNote');
    note.textContent = ok ? '' : 'رقم السائق غير مكتمل أو غير صالح للإرسال — عدّليه أولًا.';
    note.classList.toggle('show', !ok);
    var send = $('#waSend');
    send.disabled = !ok;
    send.onclick = function () {
      if (!ok || !$('#sheetWa').classList.contains('open')) return;
      closeSheet('#sheetWa');
      window.open('https://wa.me/' + intl + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    };
    openSheet('#sheetWa');
  }

  /* ---------- wiring ---------- */
  function wire() {
    $('#loginBtn').onclick = doLogin;
    $('#loginPass').addEventListener('keydown', function (e) { if (e.key === 'Enter') doLogin(); });
    $('#logoutBtn').onclick = doLogout;
    $('#pushBtn').onclick = subscribePush;
    $('#btnAdd').onclick = function () { openForm(null); };
    $('#actorSave').onclick = saveActor;
    $('#actorInp').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveActor(); } });
    var chip = $('#idChip');
    if (chip) chip.addEventListener('click', function () { if (actorRole()) askActor(true); });
    var waLater = $('#waLater');
    if (waLater) waLater.onclick = function () { closeSheet('#sheetWa'); };
    $('#btnExport').onclick = exportXlsx;
    $('#btnExportTop').onclick = exportXlsx;
    $('#btnSave').onclick = saveForm;
    ['#fDriver', '#fDriverName'].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      el.addEventListener('input', function () {
        if (sel === '#fDriver') state.driverPhone = el.value; else state.driverName = el.value;
      });
    });
    /* coming back from the contacts sheet: whatever happened to the DOM while the
       picker was open, the two driver fields are rendered again from the form state */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      var sf = $('#sheetForm');
      if (sf && sf.classList.contains('open')) {
        applyDriverFields();
        setTimeout(applyDriverFields, 250);
      }
      /* back from the contacts sheet: if the promise still has not settled, say so
         and free the button, so the next tap is not swallowed */
      if (pickBusy) {
        setPickDiag(PICK_VER + ' · back from the sheet, no result yet');
        setTimeout(function () {
          if (!pickBusy) return;
          endPick();
          setPickDiag(PICK_VER + ' · the picker never answered (no promise result)');
        }, 1500);
      }
    });
    if (contactsSupported()) {
      var pickBtn = $('#btnPickContact');
      if (pickBtn) { pickBtn.hidden = false; pickBtn.onclick = function (e) { e.preventDefault(); e.stopPropagation(); pickDriverContact(); }; }
      var phoneFld = $('#fDriver');
      if (phoneFld) phoneFld.addEventListener('click', function () {
        if (pickAutoDone || phoneFld.value.trim() || phoneFld.disabled) return;
        pickAutoDone = true;
        pickDriverContact();
      });
    }
    $('#q').addEventListener('input', renderList);
    $('#fHotel').addEventListener('input', onHotelInput);
    $('#fFromSearch').addEventListener('input', onFromInput);
    $('#fTo').addEventListener('input', onToInput);
    $('#fTo').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      var q = $('#fTo').value.trim();
      if (q) addToPlace({ name: q, lat: null, lon: null });
    });
    bindTimeField('#fTime');
    bindTimeField('#fReturnTime');
    bindTimeField('#fPresenceTime');
    $('#presenceChips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b || b.classList.contains('locked')) return;
      state.presence = b.dataset.presence;
      renderPresence();
    });
    $('#fTime').addEventListener('input', function () { if (state.presence === 'فندق') renderPresence(); });
    $('#fTime').addEventListener('blur', function () { if (state.presence === 'فندق') renderPresence(); });
    $('#segType').addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn'); if (!b) return;
      if (b.classList.contains('locked')) return;
      state.type = b.dataset.type;
      if (state.type !== 'أوفر داي' && !$('#fHotel').value.trim()) { state.hotel = null; state.sug = null; state.zone = null; }
      renderType();
    });
    $$('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () { var s = el.closest('.sheet'); if (s) closeSheet('#' + s.id); });
    });
    $$('.nav-btn').forEach(function (b) { b.onclick = function () { switchPage(b.dataset.page); }; });
    $('#btnAlerts').onclick = function () {
      renderAlerts(); openSheet('#sheetAlerts');
      try { localStorage.setItem(SEEN_KEY, new Date().toISOString()); } catch (e) {}
      setTimeout(renderAlertBadge, 200);
    };
    $('#btnPinGo').onclick = submitPin;
    $('#pin1').addEventListener('keydown', function (e) { if (e.key === 'Enter') { if (!$('#pin2Wrap').hidden) $('#pin2').focus(); else submitPin(); } });
    $('#pin2').addEventListener('keydown', function (e) { if (e.key === 'Enter') submitPin(); });
    $('#btnForgotPin').onclick = function () { if (!confirm('هل تحذفين كلمة المرور؟')) return; clearPinHash(); accUnlocked = false; closeSheet('#sheetPin'); renderAccGate(); };
    $('#btnChangePin').onclick = function () { openPinSheet('set'); };
    var imp = $('#importFile');
    if (imp) imp.onchange = function () {
      var f = imp.files && imp.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var payload = null;
        try { payload = JSON.parse(rd.result); } catch (e) { toast('الملف غير مقروء'); return; }
        var trips = payload.trips || payload;
        if (!Array.isArray(trips)) { toast('الملف لا يحتوي على رحلات'); return; }
        api('POST', '/import', { trips: trips }).then(function (r) {
          toast('تمت إضافة ' + r.added + ' رحلة، وتم تخطي ' + r.skipped);
          return refresh();
        }).catch(function (e) { toast(e.message); });
      };
      rd.readAsText(f);
    };
    $('#curChips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state.collectCurrency = b.dataset.cur || 'EGP';
      renderCurChips();
    });
    $('#monthPrev').onclick = function () { monthShift(-1); };
    $('#monthNext').onclick = function () { monthShift(1); };
    $('#btnLockAcc').onclick = function () { accUnlocked = false; renderAccGate(); switchPage('ops'); toast('تم إغلاق الصفحة'); };
    $('#fDate').value = todayISO();
  }

  /* ---------- boot ---------- */
  wire();
  api('GET', '/me').then(function (me) {
    state.me = me; hideLogin(); renderIdentity(); askActor(false); return refresh();
  }).catch(function () { showLogin(); });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
    navigator.serviceWorker.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.type !== 'a17-alert') return;
      alertBeep();
      pollAlerts();
    });
  }
})();
