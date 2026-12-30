// GlowText by SWC script
const editable = document.getElementById('editable');

const fontFamily = document.getElementById('fontFamily');
const fontSize = document.getElementById('fontSize');
const fontSizeValue = document.getElementById('fontSizeValue');
const fontWeight = document.getElementById('fontWeight');

const fontColor = document.getElementById('fontColor');
const backColor = document.getElementById('backColor');

const textAlign = document.getElementById('textAlign');
const lineHeight = document.getElementById('lineHeight');
const lineHeightValue = document.getElementById('lineHeightValue');

const letterSpacing = document.getElementById('letterSpacing');
const letterSpacingValue = document.getElementById('letterSpacingValue');

const glow = document.getElementById('glow');
const glowValue = document.getElementById('glowValue');

const pad = document.getElementById('pad');
const padValue = document.getElementById('padValue');

const radius = document.getElementById('radius');
const radiusValue = document.getElementById('radiusValue');

const widthCtrl = document.getElementById('width');
const widthValue = document.getElementById('widthValue');

const wrapSelectionBtn = document.getElementById('wrapSelection');
const clearSelectionBtn = document.getElementById('clearSelection');

const sample1 = document.getElementById('sample1');
const sample2 = document.getElementById('sample2');
const sample3 = document.getElementById('sample3');

const exportBtn = document.getElementById('exportBtn');
const resetBtn = document.getElementById('resetBtn');

const exportModal = document.getElementById('exportModal');
const exportOutput = document.getElementById('exportOutput');
const closeModal = document.getElementById('closeModal');
const copyHtml = document.getElementById('copyHtml');
const downloadHtml = document.getElementById('downloadHtml');

// Basic formatting commands for bold, italic, underline via data-cmd buttons
document.querySelectorAll('[data-cmd]').forEach(btn => {
  btn.addEventListener('click', e => {
    const cmd = btn.getAttribute('data-cmd');
    document.execCommand(cmd, false, null);
    editable.focus();
  });
});

function applyContainerStyles(){
  editable.style.fontFamily = fontFamily.value;
  editable.style.fontSize = fontSize.value + 'px';
  fontSizeValue.textContent = fontSize.value + ' px';

  editable.style.fontWeight = fontWeight.value;
  editable.style.textAlign = textAlign.value;

  editable.style.lineHeight = lineHeight.value;
  lineHeightValue.textContent = lineHeight.value;

  editable.style.letterSpacing = letterSpacing.value + 'px';
  letterSpacingValue.textContent = letterSpacing.value + ' px';

  editable.style.padding = pad.value + 'px';
  padValue.textContent = pad.value + ' px';

  editable.style.borderRadius = radius.value + 'px';
  radiusValue.textContent = radius.value + ' px';

  editable.style.width = widthCtrl.value + 'px';
  widthValue.textContent = widthCtrl.value + ' px';

  // Glow is text shadow for the whole container content
  const g = parseInt(glow.value, 10);
  glowValue.textContent = g + ' px';
  const a1 = 'rgba(106,90,249,0.6)';
  const a2 = 'rgba(0,231,255,0.45)';
  const a3 = 'rgba(255,0,229,0.35)';
  editable.style.textShadow = g>0 ? `0 0 ${g/2}px ${a1}, 0 0 ${g}px ${a2}, 0 0 ${g*1.4}px ${a3}` : 'none';
}
[fontFamily, fontSize, fontWeight, textAlign, lineHeight, letterSpacing, glow, pad, radius, widthCtrl].forEach(ctrl => {
  ctrl.addEventListener('input', applyContainerStyles);
});

// Selection styling helpers
function wrapSelectionWithStyle(styleObj){
  const sel = window.getSelection();
  if(!sel || sel.rangeCount === 0) return;

  const range = sel.getRangeAt(0);
  if(range.collapsed) return;

  const span = document.createElement('span');
  Object.entries(styleObj).forEach(([k,v]) => span.style[k] = v);
  range.surroundContents(span);
  // Move caret after the span
  sel.removeAllRanges();
  const newRange = document.createRange();
  newRange.setStartAfter(span);
  newRange.setEndAfter(span);
  sel.addRange(newRange);
  editable.focus();
}

function clearSelectionInlineStyles(){
  const sel = window.getSelection();
  if(!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if(range.collapsed) return;

  // Expand to the smallest common ancestor and remove style attributes on spans inside selection
  const container = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, {
    acceptNode(node){
      if(!range.intersectsNode(node)) return NodeFilter.FILTER_REJECT;
      if(node.tagName === 'SPAN' && node.getAttribute('style')) return NodeFilter.FILTER_ACCEPT;
      return NodeFilter.FILTER_SKIP;
    }
  });
  const toClean = [];
  while(walker.nextNode()){
    toClean.push(walker.currentNode);
  }
  toClean.forEach(n => n.removeAttribute('style'));
}

wrapSelectionBtn.addEventListener('click', e => {
  e.preventDefault();
  wrapSelectionWithStyle({
    color: fontColor.value,
    backgroundColor: backColor.value === '#00000000' ? 'transparent' : backColor.value,
    fontFamily: fontFamily.value,
    fontSize: fontSize.value + 'px',
    fontWeight: fontWeight.value,
    letterSpacing: letterSpacing.value + 'px',
    lineHeight: lineHeight.value
  });
});

clearSelectionBtn.addEventListener('click', e => {
  e.preventDefault();
  clearSelectionInlineStyles();
  editable.focus();
});

// Colour inputs apply to current selection if any, else to container
function applyColorToSelectionOrContainer(){
  const sel = window.getSelection();
  if(sel && sel.rangeCount && !sel.getRangeAt(0).collapsed){
    wrapSelectionWithStyle({ color: fontColor.value });
  } else {
    editable.style.color = fontColor.value;
  }
}
fontColor.addEventListener('input', applyColorToSelectionOrContainer);

function applyBackColorToSelectionOrContainer(){
  const val = backColor.value;
  const sel = window.getSelection();
  if(sel && sel.rangeCount && !sel.getRangeAt(0).collapsed){
    wrapSelectionWithStyle({ backgroundColor: val === '#00000000' ? 'transparent' : val });
  } else {
    editable.style.background = val === '#00000000' ? 'transparent' : val;
  }
}
backColor.addEventListener('input', applyBackColorToSelectionOrContainer);

// Presets
function preset(p){
  fontFamily.value = p.family;
  fontSize.value = p.size;
  fontWeight.value = p.weight;
  lineHeight.value = p.lh;
  letterSpacing.value = p.ls;
  glow.value = p.glow;
  fontColor.value = p.color;
  applyContainerStyles();
  editable.style.color = p.color;
  editable.style.background = p.bg;
}
sample1.addEventListener('click', e => {
  e.preventDefault();
  preset({
    family:'Poppins, system-ui, Arial',
    size:28, weight:600, lh:1.4, ls:0.5, glow:24,
    color:'#eaf2ff',
    bg:'rgba(20,20,40,0.35)'
  });
});
sample2.addEventListener('click', e => {
  e.preventDefault();
  preset({
    family:'Inter, system-ui, Arial',
    size:22, weight:400, lh:1.6, ls:0, glow:18,
    color:'#cfe8ff',
    bg:'linear-gradient(135deg, rgba(106,90,249,0.15), rgba(0,231,255,0.08))'
  });
});
sample3.addEventListener('click', e => {
  e.preventDefault();
  preset({
    family:'Merriweather, Georgia, serif',
    size:26, weight:700, lh:1.5, ls:0.2, glow:30,
    color:'#fff0ff',
    bg:'rgba(0,0,0,0.25)'
  });
});

// Export
function collectContainerInlineStyle(){
  const styles = window.getComputedStyle(editable);
  const map = new Map([
    ['font-family', styles.fontFamily],
    ['font-size', styles.fontSize],
    ['font-weight', styles.fontWeight],
    ['line-height', styles.lineHeight],
    ['letter-spacing', styles.letterSpacing],
    ['text-align', styles.textAlign],
    ['color', styles.color],
    ['background', styles.backgroundImage !== 'none' ? styles.backgroundImage : styles.backgroundColor],
    ['padding', styles.padding],
    ['border-radius', styles.borderRadius],
    ['text-shadow', styles.textShadow]
  ]);
  // Build inline style string
  const styleStr = Array.from(map.entries()).map(([k,v]) => `${k}:${v}`).join(';');
  return styleStr;
}

function exportInline(){
  const wrapperStyle = collectContainerInlineStyle();
  const html = `<div style="${wrapperStyle}">${editable.innerHTML}</div>`;
  exportOutput.value = html;
  if(typeof exportModal.showModal === 'function'){
    exportModal.showModal();
  }else{
    alert('Here is your HTML. You can copy it now.');
  }
  const blob = new Blob([html], {type:'text/html'});
  const url = URL.createObjectURL(blob);
  downloadHtml.href = url;
}

exportBtn.addEventListener('click', e => { e.preventDefault(); exportInline(); });
closeModal.addEventListener('click', e => { e.preventDefault(); exportModal.close(); });

copyHtml.addEventListener('click', e => {
  e.preventDefault();
  exportOutput.select();
  document.execCommand('copy');
  copyHtml.textContent = 'Copied';
  setTimeout(()=>copyHtml.textContent='Copy to clipboard', 1200);
});

resetBtn.addEventListener('click', e => {
  e.preventDefault();
  editable.innerHTML = '<p><strong>Double click here</strong> and start typing your content. Select any text and use the controls to style it. When you export, you will get inline HTML ready to paste into your WordPress text block.</p><p>Tip. Try colour on selection, then adjust glow and line height for that dreamy look.</p>';
  fontFamily.value = 'Inter, system-ui, Arial';
  fontSize.value = 24;
  fontWeight.value = 400;
  textAlign.value = 'left';
  lineHeight.value = 1.4;
  letterSpacing.value = 0;
  glow.value = 22;
  pad.value = 20;
  radius.value = 16;
  widthCtrl.value = 720;
  fontColor.value = '#eaf2ff';
  backColor.value = '#00000000';
  applyContainerStyles();
});

// Initialise
applyContainerStyles();

// Keep plain text
;(() => {
  const field = id => document.getElementById(id);
  const control = field('toolExtra');
  control.addEventListener('click', () => {
    const box = field('editable');
    box.innerText = box.innerText;
    box.dispatchEvent(new Event('input', {bubbles:true}));
  });
})();
