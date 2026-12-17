/* Hibi Fit 予約ページ
   練習作品なので、入力内容はどこにも送信・保存しない。
   入力チェックをして、問題がなければ完了メッセージを出すだけ。 */

(function () {
  'use strict';

  var form = document.getElementById('reserve-form');
  var done = document.getElementById('reserve-done');
  if (!form || !done) return;

  /* 日にちの選択肢を作る：明日から60日分。年は出さず「1月20日（水）」の形にする */
  var DAYS = 60;
  var WEEK = ['日', '月', '火', '水', '木', '金', '土'];
  function pad(n) { return String(n).padStart(2, '0'); }
  document.querySelectorAll('[data-date-select]').forEach(function (select) {
    var day = new Date();
    for (var i = 0; i < DAYS; i++) {
      day.setDate(day.getDate() + 1);
      var option = document.createElement('option');
      option.value = day.getFullYear() + '-' + pad(day.getMonth() + 1) + '-' + pad(day.getDate());
      option.textContent = (day.getMonth() + 1) + '月' + day.getDate() + '日（' + WEEK[day.getDay()] + '）';
      select.appendChild(option);
    }
  });

  /* トップの目的カードから来たときは、その目的をえらんだ状態にする
     例）reserve.html?purpose=diet */
  var purpose = new URLSearchParams(location.search).get('purpose');
  if (purpose) {
    var radio = form.querySelector('input[name="purpose"][value="' + purpose.replace(/[^a-z]/g, '') + '"]');
    if (radio) radio.checked = true;
  }

  /* 入力チェック：[チェックする欄, エラー文] */
  var rules = [
    { inputs: ['name'], error: 'name-error' },
    { inputs: ['email'], error: 'email-error' },
    { inputs: ['date1', 'time1'], error: 'date1-error' }
  ];

  function check(rule) {
    var ok = rule.inputs.every(function (id) {
      var el = document.getElementById(id);
      return el.value.trim() !== '' && el.checkValidity();
    });
    var error = document.getElementById(rule.error);
    error.hidden = ok;
    rule.inputs.forEach(function (id) {
      var el = document.getElementById(id);
      if (ok) {
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
      } else {
        el.setAttribute('aria-invalid', 'true');
        el.setAttribute('aria-describedby', rule.error);
      }
    });
    return ok;
  }

  /* 一度まちがえた欄は、直したらすぐエラーを消す */
  rules.forEach(function (rule) {
    rule.inputs.forEach(function (id) {
      var el = document.getElementById(id);
      ['input', 'change'].forEach(function (type) {
        el.addEventListener(type, function () {
          if (el.getAttribute('aria-invalid') === 'true') check(rule);
        });
      });
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var firstBad = null;
    rules.forEach(function (rule) {
      if (!check(rule) && !firstBad) firstBad = document.getElementById(rule.inputs[0]);
    });
    if (firstBad) {
      firstBad.focus();
      return;
    }
    // 送信はしない。フォームを隠して完了メッセージを出す
    form.reset();
    form.hidden = true;
    done.hidden = false;
    var note = document.querySelector('.reserve > .reserve__inner > .demo-note');
    if (note) note.hidden = true;
    done.scrollIntoView({ block: 'center' });
    done.focus({ preventScroll: true });
  });
})();
