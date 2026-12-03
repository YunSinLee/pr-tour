// Synthetic source; never published as a real PR walkthrough.
const {readFileSync, writeFileSync, mkdirSync} = require('node:fs');
const path = 'packages/websocket_gateway/compatibility/legacy_authorization_response_dispatcher.py';
const identifier = 'legacy_websocket_authorization_response_dispatcher_with_backward_compatible_headers';
function stress(data, deleted = false) {
  data.overview = 'Follow the compatibility layer from the incoming WebSocket request to the authorization response. Read the server extension checks, message state changes, error handling and tests before changing the integration. '.repeat(8);
  const rows = Array.from({length:2000}, (_, i) => ({kind:deleted ? 'del' : 'context', old:i+1, new:deleted ? null : i+1,
    text:`${identifier}_${i + 1} = "https://gateway.example.com/authorization/compatibility/response?mode=legacy&locale=한국어"`}));
  data.files = {[path]:{path,oldPath:path,status:deleted ? 'D' : 'M',added:0,removed:deleted ? 2000 : 0,lineCount:deleted ? 0 : 2000,oldLineCount:2000,rows}};
  data.steps = Array.from({length:120}, (_, i) => ({id:i ? `step-${i}` : 'entry',title:`Inspect ${identifier} ${i + 1}`,heading:`Inspect ${identifier}`,
    group:'Compatibility',file:path,why:`Read the source for ${identifier}.`,check:'Confirm the selected snapshot and source side.',next:'Continue in reading order.',
    notes:Array.from({length:40}, (_, n) => ({title:`Inspect ${identifier} ${n + 1}`,text:`The identifier ${identifier} must remain readable. This synthetic fixture makes no claim about a real execution path.`,start:n*40+1,end:n*40+1,side:deleted ? 'left' : 'right'}))}));
  data.transitionSummary = {enabled:false};
  const side = deleted ? 'left' : 'right';
  const ref = (start, end) => ({path,file:path,side,start,end,text:`Synthetic ${identifier} · 日本語 한국어 🧪`,fileChanged:true,
    rows:rows.slice(start-1,end).map(row=>({line:row.old,text:row.text}))});
  data.reviewGroups = [{id:'synthetic',title:`Synthetic ${identifier} · 日本語 한국어 🧪`,intent:'UI stress fixture only; no real runtime relationship.',
    changes:[ref(1,120),ref(1601,1602)],relations:[{id:'contract',title:`Compare ${identifier}`,basis:'inferred',claim:'Synthetic contract comparison.',
      uncertainty:'Synthetic source cannot establish real runtime behavior.',from:ref(1,120),to:ref(1601,1602)}],limits:['No real PR evidence.']}];
  data.ungroupedChanges = [{file:path,path,side,start:1901,end:2000}];
  delete data.reviewComparison;
  return data;
}
function render(html, state) {
  let overview;
  const result = html.replace(/(<script type="application\/json" id="guide-data">)([\s\S]*?)(<\/script>)/, (_, a, json, b) => {
    const data = JSON.parse(json);
    if (state !== 'demo') stress(data, state === 'deleted');
    overview = data.overview;
    return a + JSON.stringify(data).replace(/</g, '\\u003c') + b;
  });
  // The builder also emits overview into static markup from this same field.
  const escaped = overview.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#x27;'}[c]));
  return result.replace(/(<div class="sidebar-intro"><h2>[^<]*<\/h2><p>)[\s\S]*?(<\/p>)/,(_,a,b)=>a+escaped+b);
}
module.exports = {stress, render};
if (require.main === module) {
  mkdirSync('.cache/reading-stress', {recursive:true});
  const html = readFileSync('docs/demo.en.html','utf8');
  for (const state of ['demo','worst','deleted']) {
    const toggle = `<nav aria-label="Dev fixture" style="position:fixed;bottom:70px;left:10px;z-index:20;background:#eee;padding:5px;font:12px system-ui">Synthetic QA · ${['demo','worst','deleted'].map(s => `<a style="margin:4px" href="${s}.html">${s}</a>`).join('')}</nav>`;
    writeFileSync(`.cache/reading-stress/${state}.html`,render(html,state).replace('</body>',toggle+'</body>'));
  }
  console.log('Open .cache/reading-stress/demo.html; switch Demo / Worst / Deleted. No real PR claims.');
}
