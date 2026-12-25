/* Worked-example stepper shared by the instrument pages.
   Each step: { text: 'HTML string', apply: () => { set the instrument } }.
   Every apply sets the instrument to an absolute state, so Back works. */
function walkthrough({mount, title, scenario, steps}){
  const host = document.querySelector(mount);
  if(!host) return;
  host.className = 'walk';
  host.innerHTML =
    `<h2>Worked example: ${title}</h2>
     <p class="scenario">${scenario}</p>
     <div class="walk-body" hidden>
       <p class="walk-count"></p>
       <div class="walk-text" aria-live="polite"></div>
     </div>
     <div class="walk-nav">
       <button type="button" class="w-back" hidden>Back</button>
       <button type="button" class="w-next">Start the example</button>
     </div>`;
  const body = host.querySelector('.walk-body'), count = host.querySelector('.walk-count'),
        text = host.querySelector('.walk-text'), back = host.querySelector('.w-back'),
        next = host.querySelector('.w-next');
  let i = -1;
  function go(n){
    i = n;
    body.hidden = false;
    count.textContent = `Step ${i + 1} of ${steps.length}`;
    text.innerHTML = steps[i].text;
    if(steps[i].apply) steps[i].apply();
    back.hidden = i === 0;
    next.textContent = i === steps.length - 1 ? 'Start over' : 'Next step';
  }
  next.addEventListener('click', () => go(i === steps.length - 1 ? 0 : i + 1));
  back.addEventListener('click', () => go(i - 1));
}
