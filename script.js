const displayEl = document.getElementById('display');
const buttons = Array.from(document.querySelectorAll('.btn'));
let current = '';
let lastResult = null;

function updateDisplay(text){
  displayEl.textContent = text === '' ? '0' : text;
}

function sanitizeExpression(expr){
  expr = expr.replace(/[×]/g, '*').replace(/[÷]/g, '/').replace(/[−–—]/g, '-');
  if(/[^0-9.+\-*/()%\s]/.test(expr)) throw new Error('Invalid characters');
  return expr;
}

function evaluateExpression(expr){
  try{
    expr = sanitizeExpression(expr);
    expr = expr.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
    const fn = new Function('return ('+expr+')');
    const res = fn();
    if(typeof res === 'number' && !isFinite(res)) throw new Error('Math error');
    return res;
  }catch(e){
    throw e;
  }
}

function handleInput(value){
  if(value === 'clear'){
    current = '';
    lastResult = null;
    updateDisplay('0');
    return;
  }
  if(value === 'backspace'){
    current = current.slice(0,-1);
    updateDisplay(current);
    return;
  }
  if(value === 'neg'){
    if(current === ''){
      current = '-';
    } else if(/^-/.test(current)){
      current = current.replace(/^-/, '');
    } else {
      current = '-' + current;
    }
    updateDisplay(current);
    return;
  }
  if(value === 'percent'){
    current += '%';
    updateDisplay(current);
    return;
  }
  if(value === '='){
    try{
      const res = evaluateExpression(current || String(lastResult || 0));
      lastResult = res;
      current = String(res);
      updateDisplay(current);
    }catch(e){
      updateDisplay('Error');
      current = '';
      lastResult = null;
    }
    return;
  }
  if(['+','-','*','/'].includes(value)){
    if(current === '' && lastResult != null){
      current = String(lastResult) + value;
    } else {
      current += value;
    }
    updateDisplay(current);
    return;
  }
  current += value;
  updateDisplay(current);
}

buttons.forEach(btn => {
  btn.addEventListener('click', e => {
    const num = btn.dataset.num;
    const action = btn.dataset.action;
    if(num !== undefined){
      handleInput(num);
    }else if(action !== undefined){
      handleInput(action);
    }
  });
});

window.addEventListener('keydown', (e) => {
  const key = e.key;
  if((/^[0-9]$/.test(key)) || key === '.'){
    handleInput(key);
    e.preventDefault();
    return;
  }
  if(key === 'Enter' || key === '='){
    handleInput('=');
    e.preventDefault();
    return;
  }
  if(key === 'Backspace'){
    current = current.slice(0,-1);
    updateDisplay(current);
    e.preventDefault();
    return;
  }
  if(key === 'Escape'){
    handleInput('clear');
    e.preventDefault();
    return;
  }
  if(['+','-','*','/','%','(' , ')'].includes(key)){
    handleInput(key);
    e.preventDefault();
    return;
  }
});

updateDisplay('0');
