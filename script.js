const b=document.querySelector('.burger'),n=document.querySelector('nav');
b.onclick=()=>b.setAttribute('aria-expanded',n.classList.toggle('open'));
n.onclick=e=>e.target.tagName==='A'&&n.classList.remove('open');
document.getElementById('y').textContent=new Date().getFullYear();
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&(e.target.classList.add('in'),io.unobserve(e.target))),{threshold:.12});
document.querySelectorAll('section .cards article,.gallery img,.split>div').forEach(el=>{el.classList.add('reveal');io.observe(el)});
document.querySelectorAll('.gallery img').forEach(i=>i.onclick=()=>{const d=document.createElement('div');d.className='lb';d.innerHTML=`<img src="${i.src}" alt="${i.alt}">`;d.onclick=()=>d.remove();document.body.append(d)});
document.getElementById('form').onsubmit=e=>{e.preventDefault();e.target.querySelector('.thanks').hidden=false;e.target.reset()};
