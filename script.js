
// script.js - quiz flow, localStorage, routing between pages
const QUESTIONS = [
  {id:1, text:"Dalam 2 minggu terakhir, seberapa sering Anda merasa cemas atau gugup?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:2, text:"Seberapa sering Anda kesulitan tidur karena pikiran yang mengganggu?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:3, text:"Seberapa sering Anda merasa lelah meski cukup istirahat?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:4, text:"Seberapa sering Anda merasa mudah marah atau tersinggung?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:5, text:"Seberapa sering Anda kesulitan berkonsentrasi pada pekerjaan atau tugas?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:6, text:"Seberapa sering Anda merasakan ketegangan otot atau sakit kepala?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:7, text:"Seberapa sering Anda menghindari situasi sosial karena khawatir?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:8, text:"Seberapa sering Anda mengandalkan makanan/minuman untuk mengatasi emosi?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:9, text:"Seberapa sering Anda merasa tidak mampu mengatasi masalah sehari-hari?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:10, text:"Seberapa sering Anda merasa putus asa atau kehilangan harapan?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:11, text:"Seberapa sering Anda mengalami perubahan nafsu makan yang signifikan?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]},
  {id:12, text:"Seberapa sering Anda merasa membutuhkan bantuan profesional untuk mengatasi stress?", options:["Tidak pernah","Kadang-kadang","Sering","Hampir setiap hari"], scores:[0,1,2,3]}
];

function saveAnswer(qIndex, score){
  const store = JSON.parse(localStorage.getItem('stres_answers')||'{}');
  store['q'+qIndex]=score;
  localStorage.setItem('stres_answers', JSON.stringify(store));
}

function getAllAnswers(){
  return JSON.parse(localStorage.getItem('stres_answers')||'{}');
}

function computeResult(){
  const ans = getAllAnswers();
  let total=0, max=0;
  QUESTIONS.forEach((q,idx)=>{
    const s = ans['q'+(idx+1)];
    if(typeof s==='number') total += s;
    max += Math.max(...q.scores);
  });
  const pct = Math.round((total/max)*100);
  let level='', color='';
  if(pct<20){ level='Rendah'; color='--accent'; }
  else if(pct<45){ level='Ringan'; color='--accent-2'; }
  else if(pct<70){ level='Sedang'; color='--accent'; }
  else { level='Tinggi'; color='--accent-2'; }
  return {total, max, pct, level};
}

// Navigation helpers for multi-page setup
function goTo(page){
  window.location.href = page;
}

// Option selection UI used on question pages
function setupQuestionPage(qIndex){
  const qnum = qIndex;
  const q = QUESTIONS[qIndex-1];
  if(!q) return;
  document.getElementById('q-text').innerText = q.text;
  const opts = document.getElementById('opts');
  opts.innerHTML = '';
  q.options.forEach((o,i)=>{
    const btn = document.createElement('button');
    btn.className='option';
    btn.innerText = o;
    btn.onclick = ()=> {
      // visual
      Array.from(opts.children).forEach(c=>c.classList.remove('selected'));
      btn.classList.add('selected');
      // save numeric score
      saveAnswer(qnum, q.scores[i]);
      // show next button
      document.getElementById('next-btn').disabled = false;
    };
    opts.appendChild(btn);
  });

  // restore previous selection if exists
  const store = getAllAnswers();
  const existing = store['q'+qnum];
  if(typeof existing==='number'){
    const idx = q.scores.indexOf(existing);
    if(idx>=0){
      opts.children[idx].classList.add('selected');
      document.getElementById('next-btn').disabled = false;
    }
  } else {
    document.getElementById('next-btn').disabled = true;
  }

  // progress
  const pct = Math.round(((qIndex-1)/QUESTIONS.length)*100);
  document.querySelector('.progress > i').style.width = pct+'%';
  document.getElementById('page-label').innerText = `Pertanyaan ${qIndex} dari ${QUESTIONS.length}`;
}

function showResultPage(){
  const res = computeResult();
  document.getElementById('res-score').innerText = res.pct + '%';
  document.getElementById('res-level').innerText = res.level;
  document.getElementById('res-total').innerText = res.total + ' dari ' + res.max;
  // recommendations
  const box = document.getElementById('reco');
  box.innerHTML = '';
  if(res.level==='Rendah'){
    box.innerHTML = '<p>Stress Anda rendah. Pertahankan kebiasaan sehat: tidur cukup, olahraga ringan, dan waktu santai.</p>';
  } else if(res.level==='Ringan'){
    box.innerHTML = '<p>Ada gejala stress ringan. Coba teknik relaksasi, atur prioritas tugas, dan istirahat teratur.</p>';
  } else if(res.level==='Sedang'){
    box.innerHTML = '<p>Stress sedang. Pertimbangkan konseling singkat, belajar strategi coping, dan dukungan sosial.</p>';
  } else {
    box.innerHTML = '<p>Stress tinggi. Pertimbangkan untuk berkonsultasi dengan profesional kesehatan mental segera.</p>';
  }
}

function resetQuiz(){
  localStorage.removeItem('stres_answers');
  goTo('index.html');
}
