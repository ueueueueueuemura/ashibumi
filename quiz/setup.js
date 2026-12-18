// 親機の準備：問題の画像と問題データを読み込む（問題データは初回だけ。以後は前回の続きから）
(function () {
  var MEDIA = ['inoue','ishii','iwata','kawakubo','kobayashi','koto','kuroki','machida','masushio','miyauchi','nakada','oshima','sakaguchi','saruta','sakaguchi_q','sanada','shinohara','shiotani','takayoshi','uemura','watanabe','a_tsurumi','a_kawakubo','a_eda'].map(function (n) { return n + '.jpg'; });
  var toDataUrl = function (blob) { return new Promise(function (r) { var f = new FileReader(); f.onload = function () { r(f.result); }; f.readAsDataURL(blob); }); };
  var run = async function () {
    var hub = window.__hub, a = hub.adminClient();
    await a.emit('admin:hello', { key: 'design' });
    for (var i = 0; i < MEDIA.length; i++) {
      try { var b = await (await fetch('media/' + MEDIA[i])).blob(); await a.emit('admin:uploadImage', { name: MEDIA[i], dataUrl: await toDataUrl(b) }); } catch (e) {}
    }
    var CSV_VER = 'itazaki1', had = null;
    try { had = localStorage.getItem('aqk26v:csv'); } catch (e) {}
    if (!hub.room.uploaded || had !== CSV_VER) {
      try { var csv = await (await fetch('questions.csv?v=' + CSV_VER)).text(); await a.emit('admin:uploadCSV', { name: 'questions.csv', text: csv }); localStorage.setItem('aqk26v:csv', CSV_VER); } catch (e) {}
    }
  };
  if (window.__isHost) run(); else window.__hostReady = run;
})();
