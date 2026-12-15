const properties=[{id:1,type:'Apartamento',rooms:3,area:92,title:'Luz, tranquilidade e um terraço só seu',feature:'Terraço · Luz natural',image:'photo-1600210492486-724fe5c67fb0',description:'Um exemplo de apartamento com sala integrada, dois quartos e um terraço para aproveitar ao ar livre.'},{id:2,type:'Casa',rooms:4,area:180,title:'Mais espaço para viver do seu jeito',feature:'Jardim · Espaços amplos',image:'photo-1600596542815-ffad4c1539a9',description:'Um exemplo de casa com três quartos, jardim, áreas de convivência amplas e integração com o exterior.'},{id:3,type:'Apartamento',rooms:2,area:64,title:'Seu refúgio no meio da cidade',feature:'Design · Sala integrada',image:'photo-1600607687920-4e2a09cf159d',description:'Um exemplo de apartamento com um quarto, ambientes integrados e uma distribuição prática.'}];
const $=s=>document.querySelector(s);const image=p=>`https://images.unsplash.com/${p.image}?auto=format&fit=crop&w=900&q=80`;const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function render(){const f=new FormData($('#filters'));const q=normalize(f.get('query').trim());const visible=properties.filter(p=>(f.get('type')==='all'||p.type===f.get('type'))&&(f.get('rooms')==='all'||p.rooms>=Number(f.get('rooms')))&&normalize(p.title+' '+p.feature+' '+p.description).includes(q));$('#count').textContent=`${visible.length} ${visible.length===1?'imóvel ilustrativo':'imóveis ilustrativos'}`;$('#cards').innerHTML=visible.map(p=>`<article class="card"><div class="card-img"><img src="${image(p)}" alt="Imagem ilustrativa: ${p.title}" loading="lazy"><span class="badge">EXEMPLO · ${p.type.toUpperCase()}</span></div><div class="card-body"><p class="eyebrow">${p.feature}</p><h3>${p.title}</h3><div class="specs">${p.rooms} ambientes &nbsp;·&nbsp; ${p.area} m² ilustrativos</div><div class="card-bottom"><span>Indisponível para venda</span><button data-property="${p.id}" aria-label="Ver exemplo: ${p.title}">Ver ficha ↗</button></div></div></article>`).join('')||'<div class="empty"><h3>Nenhum exemplo encontrado com esses filtros.</h3><p>Tente outra busca ou conte o que você precisa.</p><a href="#busqueda">Preparar minha busca ↗</a></div>'}
$('#filters').addEventListener('submit',e=>{e.preventDefault();render()});$('#reset').onclick=()=>{$('#filters').reset();render()};$('#cards').onclick=e=>{const b=e.target.closest('[data-property]');if(!b)return;const p=properties.find(p=>p.id===Number(b.dataset.property));$('#modal-body').innerHTML=`<img src="${image(p)}" alt="Imagem ilustrativa do interior ou exterior"><p class="eyebrow">FICHA DEMONSTRATIVA · NÃO É UM ANÚNCIO REAL</p><h2>${p.title}</h2><p>${p.description}</p><p>${p.type} · ${p.rooms} ambientes · ${p.area} m² ilustrativos</p><p>Localização e preço: serão incluídos com o catálogo real.</p><button class="button" id="similar">Procuro algo parecido ↗</button>`;$('#property-modal').showModal();$('#similar').onclick=()=>{$('#lead-form [name=type]').value=p.type;$('#lead-form [name=details]').value=`Tenho interesse em um imóvel com ${p.feature.toLowerCase()}.`;$('#property-modal').close();$('#busqueda').scrollIntoView();$('#lead-form [name=name]').focus({preventScroll:true})}};
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});$('#privacy').onclick=()=>$('#privacy-modal').showModal();const leadEndpoint = location.hostname === 'floating-sandybrown-swan-12.hostingersite.com'
  ? 'https://tobiasezequielremax.tobias45890.chatgpt.site/api/leads'
  : '/api/leads';
for (const leadForm of document.querySelectorAll('[data-lead-form]')) {
  const status = leadForm.querySelector('[data-lead-status]');
  leadForm.addEventListener('invalid', event => {
    status.textContent = 'Confira o campo ' + event.target.labels[0].textContent.trim() + '.';
  }, true);
  leadForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = leadForm.querySelector('[type="submit"]');
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = 'Enviando sua consulta…';

    try {
      const response = await fetch(leadEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(leadForm)), purpose: leadForm.dataset.purpose })
      });
      if (!response.ok || !(await response.json()).ok) throw new Error('Falha no envio');
      leadForm.reset();
      status.textContent = 'Consulta enviada com sucesso!';
    } catch {
      status.textContent = 'Não foi possível confirmar o envio. Confira seus dados e tente novamente.';
    } finally {
      button.disabled = false;
    }
  });
}
render();
