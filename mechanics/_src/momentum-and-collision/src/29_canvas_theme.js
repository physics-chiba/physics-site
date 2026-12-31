/* ===== 29_canvas_theme.js ===== */
/* =========================================================================
   図の中（canvas）の色を、ページのデザイン（紙・墨・オレンジ）にそろえる【お試し】
   ・UI の色（文字のグレー・線・面・オレンジの文字）だけを、あたたかい紙の色系に置きかえる。
   ・物理の約束の色（A の赤・B の青・力積のマゼンタ・内力・重力の黒・ばねの緑…）は表にないので一切変わらない。
   ・canvas に色を入れる瞬間（fillStyle / strokeStyle）に置きかえるので、個々の作図コードは書きかえない。
   ========================================================================= */
(function(){
  "use strict";
  const MAP = {
    "#1b1f24":"#14171c",            // 墨（文字・物体の輪郭）
    "#31465e":"#2b323c",            // 濃いスレート → あたたかい墨
    "#5b6672":"#5f6670", "#8b96a2":"#8d9097", "#9aa4ae":"#9c9a94", "#9aa4b0":"#9c9a94",
    "#aab3bd":"#aaa69c", "#b9c2cc":"#c4beb2", "#c3ccd6":"#d3cdc1", "#c9d1d9":"#d6d0c4",
    "#dfe5ea":"#e9e4da", "#e6eaef":"#ece7de", "#eef1f4":"#f1ede6",
    "#f4f6f9":"#f6f3ee", "#f6f7f9":"#f6f3ee", "#f7f9fb":"#f8f6f1", "#fbfdff":"#fbfaf7", "#f4f7fa":"#f6f3ee", "#f2f2f2":"#f3f0ea",
    "#fdf8ee":"#fcf6ec", "#fff7ec":"#fdf4e8",
    "#fdf3f2":"#fbf0ec",            // A の領域（うすい赤）
    "#eef4fb":"#eef3f8",            // B の領域（うすい青）
    "#c2700f":"#c9670c", "#b4540a":"#9c4e06", "#e59a3c":"#e8a462",
    "#333":"#2b323c", "#555":"#a9a193", "#333333":"#2b323c", "#555555":"#a9a193"
  };
  const P2D = (typeof CanvasRenderingContext2D!=="undefined")? CanvasRenderingContext2D.prototype : null;
  if(!P2D) return;
  ["fillStyle","strokeStyle"].forEach(prop=>{
    const d = Object.getOwnPropertyDescriptor(P2D, prop); if(!d || !d.set) return;
    Object.defineProperty(P2D, prop, { configurable:true, enumerable:d.enumerable, get:d.get,
      set(v){ if(typeof v === "string"){ const k = v.toLowerCase(); if(MAP.hasOwnProperty(k)) v = MAP[k]; } d.set.call(this, v); } });
  });
  window.CANVAS_THEME = { MAP };
})();

