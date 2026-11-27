'use strict';

// No analytics, form submissions, cookies or persistent answer storage.
const $ = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let age = 'young';
let currentStory = null;
let role = 'hero';
let stage = 0;
let chosen = null;
let compassStarted = false;
let compassAnswers = [];
let toastTimeout;

const stories = [
  {
    id:'secret', icon:'✉', tag:'Доверие и секреты', title:'Только между нами',
    description:'Когда маленький секрет начинает казаться слишком тяжёлым.',
    young:'Знакомый из кружка пишет Алие после занятий. Он говорит: «Ты взрослее остальных. Давай общаться в отдельном чате, только взрослым не рассказывай». Алие приятно внимание, но просьба о тайне её тревожит.',
    older:'Взрослый наставник предлагает Дане обсуждать «личные темы» в исчезающих сообщениях. Просит не рассказывать об этом никому: «Другие просто не поймут, как ты повзрослела». Дане не по себе.',
    question:'На что здесь стоит обратить внимание?',
    choices:['На просьбу скрывать общение от безопасных взрослых.','На то, что героине приятно внимание.','В отдельном чате точно нет ничего тревожного.'],
    correct:0,
    explanation:'Просьба скрывать общение и особые комплименты вместе могут быть способом отдалить тебя от поддержки. Приятные чувства не делают тебя виноватой и не обязывают продолжать общение.',
    actions:['Прекратить личную переписку и обсудить её с безопасным взрослым.','Согласиться на тайну, чтобы не обидеть.','Проверить всё самой на встрече наедине.'],
    friendActions:['Сказать: «Твоё беспокойство важно. Давай найдём взрослого, которому ты доверяешь».','Пообещать хранить этот секрет при любых обстоятельствах.','Самой написать этому человеку и устроить проверку.'],
    actionCorrect:0,
    takeaway:'Тайна, из-за которой страшно или тревожно, может быть рассказана безопасному взрослому.',
    follow:'Не нужно самостоятельно проверять намерения человека. Можно приостановить контакт, отключить исчезающие сообщения, если это безопасно, и показать переписку взрослому. Если первый взрослый не помог — обратиться к другому или в 111.'
  },
  {
    id:'photo', icon:'▧', tag:'Безопасность в сети', title:'Фото в обмен на дружбу?',
    description:'«Если доверяешь, докажи». Давай разберём такую просьбу.',
    young:'Подруга просит Милану прислать фото, которое та не хотела бы никому показывать. «Мы же лучшие подруги. Если не пришлёшь, значит, не доверяешь». Милана не хочет, но боится потерять дружбу.',
    older:'Человек, с которым общается Амина, просит очень личное фото: «Если у нас всё серьёзно, докажи». На отказ отвечает обидой и повторяет просьбу. Амине кажется, что она должна уступить.',
    question:'Что в этой ситуации похоже на давление?',
    choices:['Доверие предлагают доказать действием, на которое нет согласия.','Героиня недостаточно быстро отвечает.','Если отношения близкие, отказаться уже нельзя.'],
    correct:0,
    explanation:'Условие «докажи, иначе…» и повторные просьбы после отказа — признаки давления. Дружба и отношения не создают долга делиться личными фото.',
    actions:['Сказать или написать: «Я не отправляю такие фото», остановить разговор и при необходимости обратиться за поддержкой.','Отправить фото, чтобы человек не расстроился.','Продолжать объясняться, пока человек наконец не разрешит отказаться.'],
    friendActions:['Поддержать отказ: «Ты ничего не должна доказывать. Я помогу найти поддержку».','Сказать: «Проще уступить один раз».','Попросить переслать мне фото для оценки.'],
    actionCorrect:0,
    takeaway:'Ты можешь отказаться от личного фото. Даже если раньше уже что-то отправляла.',
    follow:'Если фото уже отправлено, ты всё равно заслуживаешь помощи. При угрозах не отправляй новые материалы и не плати. Покажи сообщения безопасному взрослому, пожалуйся через платформу. Не пересылай личные изображения другим; вместе со взрослым можно сохранить текст угроз и имя аккаунта, если это безопасно.'
  },
  {
    id:'closeness', icon:'◎', tag:'Тело и личное пространство', title:'Мне так некомфортно',
    description:'Можно ли отказаться, если человек давно тебя знает?',
    young:'После семейной встречи знакомый взрослый снова пытается обнять Сашу, хотя она отодвигается. «Не будь невежливой, мы же свои». Саше хочется уйти, но она боится показаться грубой.',
    older:'После занятия взрослый знакомый встаёт слишком близко к Лере и касается её, хотя она отстраняется. «Ты всё неправильно понимаешь», — говорит он. Лере неприятно, и она ищет повод уйти.',
    question:'Что здесь важнее всего?',
    choices:['Нужно потерпеть, чтобы сохранить вежливость.','Нежелательное прикосновение и игнорирование дискомфорта требуют внимания.','Знакомый человек всегда безопасен.'],
    correct:1,
    explanation:'Твоё тело и личное пространство заслуживают уважения, даже рядом с родственником, знакомым или человеком с авторитетом. Дискомфорт — достаточная причина искать помощь.',
    actions:['Если безопасно, отойти к другим людям и рассказать взрослому, которому доверяешь.','Остаться наедине и постараться не реагировать.','Считать, что раз не получилось сказать «нет», значит, согласилась.'],
    friendActions:['Помочь подруге перейти к безопасным людям и выслушать без обвинений.','Спросить, почему она не оттолкнула человека сильнее.','Рассказать об этом всему классу.'],
    actionCorrect:0,
    takeaway:'Молчание, растерянность или замирание не означают согласия.',
    follow:'Можно сказать «Не прикасайся ко мне», если это безопасно, но ты не обязана вступать в спор. Если уйти не дают или опасность рядом — привлеки внимание безопасных людей и звони 112 или 102, когда можешь.'
  },
  {
    id:'gift', icon:'◇', tag:'Выбор без обязательств', title:'Подарок с условием',
    description:'Что делать, когда за внимание внезапно просят «ответить»?',
    young:'Знакомый подарил Яне игровую подписку. Теперь просит прийти одной к нему домой: «Я же для тебя столько сделал. Не говори маме, она не поймёт». Яна думает, что стала ему должна.',
    older:'Человек постарше оплатил Вике поездку и сделал подарок. Теперь настаивает на встрече наедине: «После всего, что я потратил, ты не можешь отказаться». Вике тревожно.',
    question:'Какая деталь вызывает тревогу?',
    choices:['Сам по себе любой подарок означает опасность.','Получив подарок, героиня обязана выполнить просьбу.','Подарок используют как долг и повод давить на выбор.'],
    correct:2,
    explanation:'Подарок сам по себе не доказывает опасность. Но требование «отплатить», тайна и давление — повод остановиться и получить поддержку. Право отказать остаётся.',
    actions:['Отказаться от встречи наедине и обсудить давление с безопасным взрослым.','Пойти, потому что деньги уже потрачены.','Договориться о ещё большем подарке.'],
    friendActions:['Напомнить: «Подарок не делает тебя должной. Давай обсудим, кто может помочь».','Убедить подругу быть благодарной и пойти.','Самой отправиться на встречу вместо неё.'],
    actionCorrect:0,
    takeaway:'Чужие подарки не отменяют твоего права выбирать.',
    follow:'Не нужно встречаться наедине даже для возврата подарка. Если вопрос возврата беспокоит, решай его с безопасным взрослым. Если человек угрожает или преследует, обратись за помощью.'
  },
  {
    id:'control', icon:'◉', tag:'Забота или контроль', title:'Всегда на связи?',
    description:'Когда забота оставляет всё меньше свободы.',
    young:'Подруга требует от Софии пароль от аккаунта и постоянную геолокацию. Злится, если София общается с другими: «У нас не должно быть секретов». Софии стало тревожно брать телефон.',
    older:'Парень Ники требует пароли, проверяет переписки и запрещает встречаться с подругами. Говорит: «Я просто забочусь о тебе». Когда Ника отказывает, он обвиняет её и пугает расставанием.',
    question:'Что отличает заботу от контроля?',
    choices:['Близкому человеку можно запрещать любые контакты.','В заботе есть уважение к выбору, личному пространству и отказу.','Пароли — обязательное доказательство доверия.'],
    correct:1,
    explanation:'Постоянные проверки, запреты и требование паролей могут ограничивать свободу и отрезать от поддержки. Близость не требует полного доступа к твоим аккаунтам.',
    actions:['Обсудить происходящее с безопасным взрослым и составить план защиты аккаунтов и общения.','Отдать все пароли, чтобы доказать доверие.','Перестать общаться со всеми, кто ему или ей не нравится.'],
    friendActions:['Остаться рядом: «Ты можешь общаться со мной. Давай подумаем, как получить помощь».','Сказать: «Если ревнует, значит, любит».','Тайно войти в аккаунт контролирующего человека.'],
    actionCorrect:0,
    takeaway:'Ты имеешь право на личное пространство и общение с другими людьми.',
    follow:'Если человек может увидеть изменения и стать опасным, не меняй настройки рядом с ним. С безопасным взрослым выбери подходящее устройство и время, проверь доступ к аккаунтам и геолокации. Не оставайся с угрозами одна.'
  },
  {
    id:'meeting', icon:'✧', tag:'Знакомства и встречи', title:'Встреча без сюрпризов',
    description:'Когда онлайн-знакомство предлагают перенести в реальность.',
    young:'Знакомый из игры зовёт Айлин встретиться одной в незнакомом месте. Просит никому не говорить и обещает: «Я точно твой ровесник». Айлин видела только его аватарку.',
    older:'Знакомый из соцсети зовёт Асель на встречу, а перед выходом меняет адрес на квартиру. Просит прийти одной и не делиться планами с близкими. «Неужели ты мне не доверяешь?»',
    question:'Что помогает заметить риск?',
    choices:['Требование тайны, уединённого места и прихода без поддержки.','Приятная переписка гарантирует безопасность.','Отказаться можно только до того, как согласилась.'],
    correct:0,
    explanation:'Личность человека в сети может отличаться от его рассказа. Тайна, изоляция и давление на доверие — основания отказаться. Ты вправе изменить решение в любой момент.',
    actions:['Отменить встречу и рассказать о просьбах взрослому, которому доверяешь.','Пойти одной, чтобы не показаться подозрительной.','Никому не сообщать адрес, раз так попросили.'],
    friendActions:['Поддержать отказ и помочь рассказать о ситуации безопасному взрослому.','Пообещать никому не говорить, даже если подруга пропадёт со связи.','Уговорить пойти, потому что договорённость уже есть.'],
    actionCorrect:0,
    takeaway:'Передумать можно даже в последнюю минуту. Доверие не проверяют риском.',
    follow:'Если ты уже вышла и тебе тревожно, можно вернуться или зайти в людное место и связаться с безопасным взрослым. Не нужно идти по новому адресу, чтобы объяснить отказ. Если за тобой идут или не дают уйти — 112 или 102.'
  }
];

function scrollToElement(el) {
  el.scrollIntoView({behavior:'instant',block:'start'});
}
function toast(message) {
  clearTimeout(toastTimeout);
  $('toast').textContent=message;
  $('toast').hidden=false;
  toastTimeout=setTimeout(()=>{$('toast').hidden=true;},4500);
}
function renderStories() {
  $('story-grid').innerHTML=stories.map((s)=>`<button class="story-card" data-story="${s.id}" aria-expanded="${currentStory===s.id}" aria-controls="story-player"><span class="story-card-top"><span class="story-icon" aria-hidden="true">${s.icon}</span><span class="story-time">2–3 минуты</span></span><h3>${s.title}</h3><p>${s.description}</p><span class="story-tag">${s.tag}</span></button>`).join('');
  document.querySelectorAll('[data-story]').forEach(button=>button.addEventListener('click',()=>{
    currentStory=button.dataset.story; stage=0; chosen=null; role='hero';
    renderStories();renderPlayer();scrollToElement($('story-player'));$('story-player').focus({preventScroll:true});
  }));
}
function closePlayer(focus=true) {
  const previous=currentStory;
  currentStory=null;chosen=null;stage=0;
  $('story-player').hidden=true;$('story-player').innerHTML='';renderStories();
  if(focus) document.querySelector(`[data-story="${previous}"]`)?.focus({preventScroll:true});
}
function renderPlayer() {
  const s=stories.find(item=>item.id===currentStory);if(!s)return;
  const player=$('story-player');player.hidden=false;
  let content='';
  if(stage<2){
    const opts=stage===0?s.choices:(role==='hero'?s.actions:s.friendActions);
    const correct=stage===0?s.correct:s.actionCorrect;
    content=`<p class="scene-text">${s[age]}</p><p class="question-label">${stage===0?s.question:(role==='hero'?'Ты в роли героини. Какой следующий шаг поможет?':'Ты в роли подруги. Как поддержать героиню?')}</p><div class="choices">${opts.map((o,i)=>`<button class="choice ${chosen===i?'selected':''}" data-choice="${i}" ${chosen!==null?'disabled':''}>${escapeHTML(o)}</button>`).join('')}</div>`;
    if(chosen!==null){
      const feedback=stage===0?s.explanation:s.follow;
      content+=`<div class="feedback" role="status"><h4>${chosen===correct?'Да, это помогает заметить важное.':'Давай посмотрим на это бережнее.'}</h4><p>${feedback}</p>${chosen!==correct?`<p style="margin-top:12px"><strong>${stage===0?'Тревожная деталь':'Более безопасный шаг'}:</strong> ${escapeHTML(opts[correct])}</p>`:''}</div><button class="button primary" id="next-stage">${stage===0?'Потренировать действие':'Что забрать с собой'}</button>`;
    }
  } else {
    content=`<div class="feedback"><h4>Главная мысль этой истории</h4><p class="takeaway">${s.takeaway}</p></div><p>${s.follow}</p><p class="quiet">Выбор в игре не определяет, что ты сделаешь в жизни. В трудной ситуации можно растеряться — и всё равно заслуживать поддержки.</p><div class="player-controls"><button class="button primary" id="next-story">Другая история</button><a class="button secondary" href="#support">Найти поддержку</a><button class="text-link" id="restart-story">Попробовать другую роль</button></div>`;
  }
  player.innerHTML=`<div class="player-top"><p class="eyebrow">${stage<2?`ШАГ ${stage+1} ИЗ 2`:'ИСТОРИЯ ПРОЙДЕНА'} · ${age==='young'?'12–14':'15–17'} ЛЕТ</p><button class="close-player" id="close-player">Пропустить и закрыть</button></div><h3 id="player-title">${s.title}</h3>${stage===0&&chosen===null?`<div class="role-row" role="group" aria-label="Твоя роль"><button data-role="hero" aria-pressed="${role==='hero'}">Я — героиня</button><button data-role="friend" aria-pressed="${role==='friend'}">Я — подруга-помощница</button></div>`:''}${content}`;
  $('close-player').addEventListener('click',()=>closePlayer());
  document.querySelectorAll('[data-role]').forEach(button=>button.addEventListener('click',()=>{
    role=button.dataset.role; renderPlayer();document.querySelector(`[data-role="${role}"]`).focus({preventScroll:true});
  }));
  document.querySelectorAll('[data-choice]').forEach(button=>button.addEventListener('click',()=>{
    chosen=Number(button.dataset.choice);renderPlayer();$('next-stage').focus({preventScroll:true});
  }));
  $('next-stage')?.addEventListener('click',()=>{stage++;chosen=null;renderPlayer();player.focus({preventScroll:true});scrollToElement(player);});
  $('restart-story')?.addEventListener('click',()=>{stage=0;chosen=null;role=role==='hero'?'friend':'hero';renderPlayer();player.focus({preventScroll:true});scrollToElement(player);});
  $('next-story')?.addEventListener('click',()=>{
    const next=(stories.findIndex(item=>item.id===currentStory)+1)%stories.length;
    currentStory=stories[next].id;stage=0;chosen=null;renderStories();renderPlayer();player.focus({preventScroll:true});scrollToElement(player);
  });
}

document.querySelectorAll('[data-age]').forEach(button=>button.addEventListener('click',()=>{
  if(age===button.dataset.age)return;
  age=button.dataset.age;
  document.querySelectorAll('[data-age]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.age===age));
  closePlayer(false);toast(`Выбран маршрут ${age==='young'?'12–14':'15–17'} лет. Ситуации адаптированы.`);
}));

const questions=[
  {text:'Кто-то продолжает уговаривать меня, когда я уже сказала или показала, что не хочу.',signal:'Твой отказ не уважают.',tip:'Можно остановить разговор и попросить поддержки. Тебе не нужно заслуживать право отказаться.'},
  {text:'Кто-то просит скрывать наше общение или встречи, и мне от этого тревожно.',signal:'Есть тревожащая просьба о тайне.',tip:'О такой тайне можно рассказать безопасному взрослому. Обещание молчать не обязывает оставаться без помощи.'},
  {text:'Кто-то давит на меня из-за личных фото, паролей или постоянных отчётов о том, где я.',signal:'От тебя требуют личное под давлением.',tip:'Ты имеешь право на приватность. Если уже поделилась чем-то личным, помощь всё равно доступна.'},
  {text:'Кто-то прикасается ко мне или подходит слишком близко, хотя мне неприятно.',signal:'Твоё телесное пространство нарушают.',tip:'Неприятные прикосновения заслуживают внимания. Можно обратиться за помощью, даже если ты замерла или не смогла ничего сказать.'},
  {text:'Кто-то угрожает мне, шантажирует или не даёт уйти.',signal:'Ты отметила угрозы, шантаж или ограничение свободы.',tip:'С этим важно получить помощь. Если опасно сейчас, постарайся оказаться рядом с безопасными людьми и звони 112 или 102, когда можешь.'}
];
function renderCompass() {
  const card=$('compass-card');
  if(!compassStarted){
    card.innerHTML=`<div class="compass-symbol" aria-hidden="true">✧</div><p class="eyebrow">5 ВОПРОСОВ · БЕЗ БАЛЛОВ</p><h3>Как тебе в твоём<br>общении сейчас?</h3><p>Вспомни общение, о котором хочешь подумать. Имена и подробности вводить не нужно. Результат увидишь только ты.</p><button class="button primary" id="start-compass">Хочу прислушаться к себе</button><p class="quiet">Можно остановиться в любой момент.</p>`;
    $('start-compass').addEventListener('click',()=>{compassStarted=true;compassAnswers=[];renderCompass();focusCompass();});return;
  }
  if(compassAnswers.length<questions.length){
    const index=compassAnswers.length;
    card.innerHTML=`<div class="progress-text"><span>МОЙ КОМПАС</span><span>Вопрос ${index+1} из ${questions.length}</span></div><div class="progress-bar" aria-hidden="true"><span style="width:${index/questions.length*100}%"></span></div><h3 class="compass-question" id="compass-question" tabindex="-1">${questions[index].text}</h3><div class="choices" aria-labelledby="compass-question"><button class="choice" data-answer="yes">Да</button><button class="choice" data-answer="no">Нет</button><button class="choice" data-answer="unsure">Не уверена</button><button class="choice" data-answer="skip">Пропустить</button></div><div class="player-controls">${index>0?'<button class="text-link" id="previous-compass">Предыдущий вопрос</button>':''}<button class="text-link" id="stop-compass">Остановиться и сбросить</button></div><a class="text-link" href="#support">Нужна поддержка сейчас</a>`;
    document.querySelectorAll('[data-answer]').forEach(button=>button.addEventListener('click',()=>{compassAnswers.push(button.dataset.answer);renderCompass();focusCompass();}));
    $('previous-compass')?.addEventListener('click',()=>{compassAnswers.pop();renderCompass();focusCompass();});
    $('stop-compass').addEventListener('click',()=>{resetCompass();toast('Самопроверка остановлена. Ответы сброшены.');$('start-compass').focus({preventScroll:true});});
    return;
  }
  const signals=questions.filter((q,i)=>compassAnswers[i]==='yes'||compassAnswers[i]==='unsure');
  const urgent=compassAnswers[4]==='yes';
  const incomplete=compassAnswers.some(a=>a==='skip');
  card.innerHTML=`<div class="compass-result"><div class="compass-symbol" aria-hidden="true">♡</div><p class="eyebrow">ТВОЯ ПОДСКАЗКА ДЛЯ СЛЕДУЮЩЕГО ШАГА</p><h3 id="compass-result-title" tabindex="-1">${urgent?'Поддержка важна уже сейчас.':signals.length?'Твоё беспокойство заслуживает внимания.':'Сохрани связь со своей поддержкой.'}</h3>${urgent?'<div class="feedback"><p><strong>Если опасно прямо сейчас:</strong> перейди к безопасным людям, если можешь. Экстренная помощь — <a href="tel:112">112</a>, полиция — <a href="tel:102">102</a>. Сайт не вызывает помощь автоматически.</p></div>':''}<p>${signals.length?'В ответах есть ситуации, которые стоит обсудить с безопасным взрослым. Сомнения тоже можно обсудить — тебе не нужны доказательства, чтобы попросить помощи.':incomplete?'Часть вопросов ты пропустила — это твоё право. По этим ответам нельзя сделать вывод о безопасности общения.':'В этих пяти ответах ты не отметила перечисленные ситуации. Это не проверка человека и не гарантия безопасности. Если что-то тревожит, помощь доступна в любом случае.'}</p>${signals.length?`<ul class="signal-list">${questions.map((q,i)=>(compassAnswers[i]==='yes'||compassAnswers[i]==='unsure')?`<li><strong>${compassAnswers[i]==='unsure'?'Есть сомнения: ':''}${q.signal}</strong> ${q.tip}</li>`:'').join('')}</ul>`:''}<p><strong>Небольшой шаг:</strong> подумай о двух безопасных взрослых, к которым можешь обратиться. Если таких людей пока нет или страшно начинать разговор, можно позвонить <a href="tel:111">111</a>.</p><p class="quiet">Это подсказка по твоим ответам, а не диагноз или оценка «уровня риска». Отвечает за нарушение границ тот, кто их нарушает.</p><div class="player-controls"><a class="button primary" href="#support">Посмотреть поддержку</a><button class="text-link" id="clear-compass">Завершить и сбросить ответы</button></div></div>`;
  $('clear-compass').addEventListener('click',()=>{resetCompass();toast('Ответы самопроверки сброшены.');$('start-compass').focus({preventScroll:true});});
}
function focusCompass(){($('compass-question')||$('compass-result-title'))?.focus({preventScroll:true});}
function resetCompass(){compassStarted=false;compassAnswers=[];renderCompass();}

const phrases=[
  {text:'«Мне это не подходит»',label:'Когда хочется отказаться',hint:'Можно сказать спокойно и коротко. Объяснение не обязательно. Если возражать небезопасно, сначала ищи безопасных людей.'},
  {text:'«Я передумала»',label:'Когда решение изменилось',hint:'Даже если ты уже согласилась, ты можешь изменить решение. Предыдущее согласие не обязывает продолжать.'},
  {text:'«Я не буду хранить этот секрет»',label:'Когда тайна тревожит',hint:'Опасную или тревожащую тайну можно рассказать безопасному взрослому. Не нужно предупреждать об этом человека, который пугает тебя.'},
  {text:'«Мне нужна твоя помощь»',label:'Когда трудно одной',hint:'Можно начать с одной фразы и не рассказывать всё сразу. Если тебя не услышали, обратись к другому безопасному взрослому или в 111.'}
];
function renderPhrases(){
  $('phrase-grid').innerHTML=phrases.map((p,i)=>`<button class="phrase" data-phrase="${i}" aria-pressed="false">${p.text}<span>${p.label}</span></button>`).join('');
  $('phrase-feedback').textContent='';
  document.querySelectorAll('[data-phrase]').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('[data-phrase]').forEach(b=>b.setAttribute('aria-pressed',b===button));
    $('phrase-feedback').textContent=phrases[Number(button.dataset.phrase)].hint;
  }));
}
function resetEverything(){
  closePlayer(false);resetCompass();renderPhrases();age='young';role='hero';
  document.querySelectorAll('[data-age]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.age===age));
  clearTimeout(toastTimeout);$('toast').hidden=true;
}
$('reset-all').addEventListener('click',()=>{resetEverything();toast('Все ответы на странице сброшены.');});
$('quick-exit').addEventListener('click',()=>{
  resetEverything();document.querySelectorAll('details').forEach(d=>d.open=false);
  $('site').hidden=true;$('neutral-screen').hidden=false;
  document.title='Маленькие открытия';
  history.replaceState(null,'',location.pathname+location.search);
  window.scrollTo(0,0);$('return-site').focus({preventScroll:true});
});
$('return-site').addEventListener('click',()=>{
  $('neutral-screen').hidden=true;$('site').hidden=false;
  document.title='На своей стороне — твои границы имеют значение';
  window.scrollTo(0,0);$('quick-exit').focus({preventScroll:true});
});
// Clear ephemeral responses when a page is put into the browser's back/forward cache.
window.addEventListener('pagehide',resetEverything);
renderStories();renderCompass();renderPhrases();
