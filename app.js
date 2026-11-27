'use strict';
// Answers exist only in memory; the URL contains only the language preference.
const $ = id => document.getElementById(id);
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let language = new URLSearchParams(location.search).get('lang') === 'ru' ? 'ru' : 'kk';
let age = 'young', currentStory = null, role = 'hero', stage = 0, chosen = null;
let compassStarted = false, compassAnswers = [], selectedPhrase = null, toastTimeout;
const content = () => SITE_CONTENT[language];
function t(key, params = {}) {
  const value = content().ui[key];
  if (typeof value !== 'string') throw new Error(`Missing translation: ${language}.${key}`);
  return value.replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);
}
function translateStatic() {
  document.documentElement.lang = language;
  document.title = t($('neutral-screen').hidden ? 'pageTitle' : 'neutralTitle');
  document.querySelector('meta[name="description"]').content = t('description');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = content().static[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('[data-lang]').forEach(el => el.setAttribute('aria-pressed', el.dataset.lang === language));
}
function scrollToElement(el) { el.scrollIntoView({behavior:'instant', block:'start'}); }
function toast(message) {
  clearTimeout(toastTimeout); $('toast').textContent = message; $('toast').hidden = false;
  toastTimeout = setTimeout(() => { $('toast').hidden = true; }, 4500);
}
function renderStories() {
  $('story-grid').innerHTML = content().stories.map(s => `<button class="story-card" data-story="${s.id}" aria-expanded="${currentStory === s.id}" aria-controls="story-player"><span class="story-card-top"><span class="story-icon" aria-hidden="true">${s.icon}</span><span class="story-time">${t('duration')}</span></span><h3>${s.title}</h3><p>${s.description}</p><span class="story-tag">${s.tag}</span></button>`).join('');
  document.querySelectorAll('[data-story]').forEach(button => button.addEventListener('click', () => {
    currentStory = button.dataset.story; stage = 0; chosen = null; role = 'hero';
    renderStories(); renderPlayer(); scrollToElement($('story-player')); $('story-player').focus({preventScroll:true});
  }));
}
function closePlayer(focus = true) {
  const previous = currentStory; currentStory = null; chosen = null; stage = 0;
  $('story-player').hidden = true; $('story-player').innerHTML = ''; renderStories();
  if (focus) document.querySelector(`[data-story="${previous}"]`)?.focus({preventScroll:true});
}
function renderPlayer() {
  const s = content().stories.find(item => item.id === currentStory); if (!s) return;
  const player = $('story-player'); player.hidden = false; let html = '';
  if (stage < 2) {
    const options = stage === 0 ? s.choices : role === 'hero' ? s.actions : s.friendActions;
    const correct = stage === 0 ? s.correct : s.actionCorrect;
    html = `<p class="scene-text">${s[age]}</p><p class="question-label">${stage === 0 ? s.question : t(role === 'hero' ? 'heroAction' : 'friendAction')}</p><div class="choices">${options.map((option, i) => `<button class="choice ${chosen === i ? 'selected' : ''}" data-choice="${i}" ${chosen !== null ? 'disabled' : ''}>${escapeHTML(option)}</button>`).join('')}</div>`;
    if (chosen !== null) html += `<div class="feedback" role="status"><h4>${t(chosen === correct ? 'feedbackYes' : 'feedbackOther')}</h4><p>${stage === 0 ? s.explanation : s.follow}</p>${chosen !== correct ? `<p style="margin-top:12px"><strong>${t(stage === 0 ? 'warningDetail' : 'saferStep')}:</strong> ${escapeHTML(options[correct])}</p>` : ''}</div><button class="button primary" id="next-stage">${t(stage === 0 ? 'practiceAction' : 'takeawayAction')}</button>`;
  } else html = `<div class="feedback"><h4>${t('takeawayTitle')}</h4><p class="takeaway">${s.takeaway}</p></div><p>${s.follow}</p><p class="quiet">${t('gameNote')}</p><div class="player-controls"><button class="button primary" id="next-story">${t('anotherStory')}</button><a class="button secondary" href="#support">${t('findSupport')}</a><button class="text-link" id="restart-story">${t('anotherRole')}</button></div>`;
  player.innerHTML = `<div class="player-top"><p class="eyebrow">${stage < 2 ? t('step', {step:stage + 1}) : t('completed')} · ${t('years', {age:age === 'young' ? '12–14' : '15–17'})}</p><button class="close-player" id="close-player">${t('closePlayer')}</button></div><h3 id="player-title">${s.title}</h3>${stage === 0 && chosen === null ? `<div class="role-row" role="group" aria-label="${escapeHTML(t('roleLabel'))}"><button data-role="hero" aria-pressed="${role === 'hero'}">${t('heroRole')}</button><button data-role="friend" aria-pressed="${role === 'friend'}">${t('friendRole')}</button></div>` : ''}${html}`;
  $('close-player').addEventListener('click', () => closePlayer());
  document.querySelectorAll('[data-role]').forEach(button => button.addEventListener('click', () => {
    role = button.dataset.role; renderPlayer(); document.querySelector(`[data-role="${role}"]`).focus({preventScroll:true});
  }));
  document.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => {
    chosen = Number(button.dataset.choice); renderPlayer(); $('next-stage').focus({preventScroll:true});
  }));
  $('next-stage')?.addEventListener('click', () => { stage++; chosen = null; renderPlayer(); player.focus({preventScroll:true}); scrollToElement(player); });
  $('restart-story')?.addEventListener('click', () => { stage = 0; chosen = null; role = role === 'hero' ? 'friend' : 'hero'; renderPlayer(); player.focus({preventScroll:true}); scrollToElement(player); });
  $('next-story')?.addEventListener('click', () => {
    const next = (content().stories.findIndex(item => item.id === currentStory) + 1) % content().stories.length;
    currentStory = content().stories[next].id; stage = 0; chosen = null; renderStories(); renderPlayer(); player.focus({preventScroll:true}); scrollToElement(player);
  });
}
document.querySelectorAll('[data-age]').forEach(button => button.addEventListener('click', () => {
  if (age === button.dataset.age) return;
  age = button.dataset.age;
  document.querySelectorAll('[data-age]').forEach(el => el.setAttribute('aria-pressed', el.dataset.age === age));
  closePlayer(false); toast(t('ageToast', {age:age === 'young' ? '12–14' : '15–17'}));
}));
function renderCompass() {
  const card = $('compass-card'), questions = content().questions;
  if (!compassStarted) {
    card.innerHTML = `<div class="compass-symbol" aria-hidden="true">✧</div><p class="eyebrow">${t('compassIntroTag')}</p><h3>${t('compassIntroTitle')}</h3><p>${t('compassIntroText')}</p><button class="button primary" id="start-compass">${t('compassStart')}</button><p class="quiet">${t('compassCanStop')}</p>`;
    $('start-compass').addEventListener('click', () => { compassStarted = true; compassAnswers = []; renderCompass(); focusCompass(); }); return;
  }
  if (compassAnswers.length < questions.length) {
    const index = compassAnswers.length;
    card.innerHTML = `<div class="progress-text"><span>${t('compassLabel')}</span><span>${t('questionNumber', {number:index + 1, total:questions.length})}</span></div><div class="progress-bar" aria-hidden="true"><span style="width:${index / questions.length * 100}%"></span></div><h3 class="compass-question" id="compass-question" tabindex="-1">${questions[index].text}</h3><div class="choices" aria-labelledby="compass-question">${[['yes','answerYes'],['no','answerNo'],['unsure','answerUnsure'],['skip','answerSkip']].map(([value, key]) => `<button class="choice" data-answer="${value}">${t(key)}</button>`).join('')}</div><div class="player-controls">${index > 0 ? `<button class="text-link" id="previous-compass">${t('previousQuestion')}</button>` : ''}<button class="text-link" id="stop-compass">${t('stopCompass')}</button></div><a class="text-link" href="#support">${t('supportNow')}</a>`;
    document.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => { compassAnswers.push(button.dataset.answer); renderCompass(); focusCompass(); }));
    $('previous-compass')?.addEventListener('click', () => { compassAnswers.pop(); renderCompass(); focusCompass(); });
    $('stop-compass').addEventListener('click', () => { resetCompass(); toast(t('stoppedToast')); $('start-compass').focus({preventScroll:true}); }); return;
  }
  const signals = questions.filter((question, i) => compassAnswers[i] === 'yes' || compassAnswers[i] === 'unsure');
  const urgent = compassAnswers[4] === 'yes', incomplete = compassAnswers.some(answer => answer === 'skip');
  card.innerHTML = `<div class="compass-result"><div class="compass-symbol" aria-hidden="true">♡</div><p class="eyebrow">${t('resultTag')}</p><h3 id="compass-result-title" tabindex="-1">${t(urgent ? 'resultUrgent' : signals.length ? 'resultSignals' : 'resultNeutral')}</h3>${urgent ? `<div class="feedback"><p>${t('urgentText')}</p></div>` : ''}<p>${t(signals.length ? 'resultSignalsText' : incomplete ? 'resultIncompleteText' : 'resultNeutralText')}</p>${signals.length ? `<ul class="signal-list">${questions.map((question, i) => (compassAnswers[i] === 'yes' || compassAnswers[i] === 'unsure') ? `<li><strong>${compassAnswers[i] === 'unsure' ? t('unsurePrefix') : ''}${question.signal}</strong> ${question.tip}</li>` : '').join('')}</ul>` : ''}<p>${t('smallStep')}</p><p class="quiet">${t('resultNote')}</p><div class="player-controls"><a class="button primary" href="#support">${t('viewSupport')}</a><button class="text-link" id="clear-compass">${t('clearCompass')}</button></div></div>`;
  $('clear-compass').addEventListener('click', () => { resetCompass(); toast(t('clearedCompassToast')); $('start-compass').focus({preventScroll:true}); });
}
function focusCompass() { ($('compass-question') || $('compass-result-title'))?.focus({preventScroll:true}); }
function resetCompass() { compassStarted = false; compassAnswers = []; renderCompass(); }
function renderPhrases() {
  $('phrase-grid').innerHTML = content().phrases.map((phrase, i) => `<button class="phrase" data-phrase="${i}" aria-pressed="${selectedPhrase === i}">${phrase.text}<span>${phrase.label}</span></button>`).join('');
  $('phrase-feedback').textContent = selectedPhrase === null ? '' : content().phrases[selectedPhrase].hint;
  document.querySelectorAll('[data-phrase]').forEach(button => button.addEventListener('click', () => {
    selectedPhrase = Number(button.dataset.phrase);
    document.querySelectorAll('[data-phrase]').forEach(el => el.setAttribute('aria-pressed', el === button));
    $('phrase-feedback').textContent = content().phrases[selectedPhrase].hint;
  }));
}
function setLanguage(nextLanguage) {
  if (!['kk','ru'].includes(nextLanguage) || nextLanguage === language) return;
  const scrollPosition = window.scrollY; language = nextLanguage;
  translateStatic(); renderStories(); renderPlayer(); renderCompass(); renderPhrases();
  const url = new URL(location.href); url.searchParams.set('lang', language);
  history.replaceState(null, '', url.pathname + url.search + url.hash);
  toast(t('changedLanguage')); document.querySelector(`[data-lang="${language}"]`).focus({preventScroll:true});
  window.scrollTo({top:scrollPosition, behavior:'instant'});
}
document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
function resetEverything() {
  closePlayer(false); resetCompass(); selectedPhrase = null; renderPhrases(); age = 'young'; role = 'hero';
  document.querySelectorAll('[data-age]').forEach(el => el.setAttribute('aria-pressed', el.dataset.age === age));
  clearTimeout(toastTimeout); $('toast').hidden = true;
}
$('reset-all').addEventListener('click', () => { resetEverything(); toast(t('clearedAllToast')); });
$('quick-exit').addEventListener('click', () => {
  resetEverything(); document.querySelectorAll('details').forEach(details => { details.open = false; });
  $('site').hidden = true; $('neutral-screen').hidden = false; document.title = t('neutralTitle');
  history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo({top:0, behavior:'instant'}); $('return-site').focus({preventScroll:true});
});
$('return-site').addEventListener('click', () => {
  $('neutral-screen').hidden = true; $('site').hidden = false; document.title = t('pageTitle');
  window.scrollTo({top:0, behavior:'instant'}); $('quick-exit').focus({preventScroll:true});
});
window.addEventListener('pagehide', resetEverything);
translateStatic(); renderStories(); renderCompass(); renderPhrases();
