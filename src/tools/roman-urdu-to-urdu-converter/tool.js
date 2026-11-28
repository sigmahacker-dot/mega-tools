(function () {
  'use strict';
  var SLUG = 'roman-urdu-to-urdu-converter';
  var DICT = {
    mein:'میں', mai:'میں', hum:'ہم', tum:'تم', aap:'آپ', yeh:'یہ', woh:'وہ', ye:'یہ', wo:'وہ',
    hai:'ہے', hain:'ہیں', tha:'تھا', thi:'تھی', thay:'تھے', the:'تھے', ho:'ہو', hoga:'ہوگا', hogi:'ہوگی', honge:'ہوں گے', hun:'ہوں', hoon:'ہوں',
    nahi:'نہیں', nahin:'نہیں', bhi:'بھی', bhee:'بھی', ka:'کا', ki:'کی', ke:'کے', ko:'کو', se:'سے', par:'پر', pe:'پہ', ne:'نے',
    aur:'اور', ya:'یا', lekin:'لیکن', magar:'مگر', kyun:'کیوں', kyunke:'کیونکہ', kya:'کیا', kab:'کب', kahan:'کہاں', kidhar:'کدھر',
    kaise:'کیسے', kaisa:'کیسا', kaisi:'کیسی', kitna:'کتنا', kitne:'کتنے', kaun:'کون', kis:'کس', mera:'میرا', meri:'میری', mere:'میرے',
    tera:'تیرا', teri:'تیری', uska:'اس کا', uski:'اس کی', iska:'اس کا', iski:'اس کی', apna:'اپنا', apni:'اپنی', apne:'اپنے',
    hamara:'ہمارا', tumhara:'تمہارا', aapka:'آپ کا', sab:'سب', kuch:'کچھ', bahut:'بہت', bohat:'بہت', boht:'بہت',
    acha:'اچھا', achha:'اچھا', theek:'ٹھیک', thik:'ٹھیک', bura:'برا', bada:'بڑا', bari:'بڑی', chota:'چھوٹا', naya:'نیا', purana:'پرانا',
    aj:'آج', aaj:'آج', kal:'کل', ab:'اب', abhi:'ابھی', phir:'پھر', jab:'جب', tab:'تب', agar:'اگر', to:'تو', hi:'ہی',
    gaya:'گیا', gayi:'گئی', gaye:'گئے', aya:'آیا', aaya:'آیا', aayi:'آئی', raha:'رہا', rahi:'رہی', rahe:'رہے',
    kar:'کر', karo:'کرو', karna:'کرنا', karta:'کرتا', karti:'کرتی', karte:'کرتے', kiya:'کیا', kia:'کیا', diya:'دیا', liya:'لیا',
    hua:'ہوا', hui:'ہوئی', hue:'ہوئے', hona:'ہونا', hota:'ہوتا', hoti:'ہوتی', ja:'جا', jao:'جاؤ', jata:'جاتا', jati:'جاتی',
    do:'دو', de:'دے', dena:'دینا', lena:'لینا', ana:'آنا', aana:'آنا', jana:'جانا', khana:'کھانا', peena:'پینا', sona:'سونا',
    uthna:'اٹھنا', baithna:'بیٹھنا', chalna:'چلنا', bolna:'بولنا', sunna:'سننا', dekhna:'دیکھنا', likhna:'لکھنا', parhna:'پڑھنا',
    samajh:'سمجھ', batao:'بتاؤ', bata:'بتا', dekho:'دیکھو', suno:'سنو', chalo:'چلو', ruko:'رکو', lao:'لاؤ', le:'لے',
    ghar:'گھر', pani:'پانی', paisa:'پیسہ', paise:'پیسے', dost:'دوست', log:'لوگ', admi:'آدمی', aurat:'عورت', larka:'لڑکا', larki:'لڑکی',
    bacha:'بچہ', bachay:'بچے', din:'دن', raat:'رات', subah:'صبح', sham:'شام', waqt:'وقت', saal:'سال', mahina:'مہینہ', hafta:'ہفتہ',
    sheher:'شہر', gaon:'گاؤں', mulk:'ملک', duniya:'دنیا', zindagi:'زندگی', mohabbat:'محبت', pyar:'پیار', khushi:'خوشی', gham:'غم',
    dil:'دل', baat:'بات', kaam:'کام', naam:'نام', jaga:'جگہ', jagah:'جگہ', darwaza:'دروازہ', kitaab:'کتاب', kitab:'کتاب',
    school:'اسکول', college:'کالج', university:'یونیورسٹی', mobile:'موبائل', computer:'کمپیوٹر', internet:'انٹرنیٹ', video:'ویڈیو',
    gana:'گانا', film:'فلم', khabar:'خبر', sach:'سچ', jhoot:'جھوٹ', galti:'غلطی', sawal:'سوال', jawab:'جواب', matlab:'مطلب',
    wajah:'وجہ', mushkil:'مشکل', asan:'آسان', aasan:'آسان', jaldi:'جلدی', ahista:'آہستہ', tez:'تیز', garam:'گرم', thanda:'ٹھنڈا',
    lamba:'لمبا', gehra:'گہرا', uncha:'اونچا', neecha:'نیچا', safed:'سفید', kala:'کالا', neela:'نیلا', peela:'پیلا', hara:'ہرا', lal:'لال',
    ek:'ایک', teen:'تین', char:'چار', panch:'پانچ', chay:'چھ', che:'چھ', saat:'سات', aath:'آٹھ', nau:'نو', das:'دس',
    pehla:'پہلا', dusra:'دوسرا', teesra:'تیسرا', akhri:'آخری', har:'ہر', koi:'کوئی', kisi:'کسی', jahan:'جہاں', wahan:'وہاں', yahan:'یہاں',
    idhar:'ادھر', udhar:'ادھر', upar:'اوپر', neeche:'نیچے', andar:'اندر', bahar:'باہر', samne:'سامنے', peeche:'پیچھے', aage:'آگے',
    paas:'پاس', door:'دور', sath:'ساتھ', saath:'ساتھ', bina:'بنا', baad:'بعد', pehle:'پہلے', darmiyan:'درمیان', khilaf:'خلاف',
    taraf:'طرف', liye:'لیے', jaisa:'جیسا', jaisi:'جیسی', itna:'اتنا', utna:'اتنا', jitna:'جتنا', warna:'ورنہ', shayad:'شاید',
    zaroor:'ضرور', bilkul:'بالکل', hamesha:'ہمیشہ', kabhi:'کبھی', aksar:'اکثر', bas:'بس', sirf:'صرف',
    salam:'سلام', allah:'اللہ', pakistan:'پاکستان', urdu:'اردو', english:'انگریزی', shukriya:'شکریہ', mehrbani:'مہربانی',
    khuda:'خدا', hafiz:'حافظ', insaan:'انسان', insan:'انسان', wala:'والا', waala:'والا', wali:'والی', wale:'والے',
    chahiye:'چاہیے', sakta:'سکتا', sakti:'سکتی', sakte:'سکتے', chahte:'چاہتے', chahta:'چاہتا', milega:'ملے گا', milta:'ملتا',
    lagta:'لگتا', lagti:'لگتی', samaj:'سماج', kharab:'خراب', behtar:'بہتر', behtareen:'بہترین', zabardast:'زبردست', maza:'مزہ',
    paisay:'پیسے', dukaan:'دکان', dukan:'دکان', bazaar:'بازار', safar:'سفر', train:'ٹرین', bus:'بس', hawai:'ہوائی',
    doston:'دوستوں', rishta:'رشتہ', shadi:'شادی', walid:'والد', walida:'والدہ', bhai:'بھائی', behen:'بہن', beta:'بیٹا', beti:'بیٹی'
  };
  var MULTI = [['chh','چھ'],['kh','خ'],['gh','غ'],['ch','چ'],['sh','ش'],['zh','ژ'],['th','تھ'],['ph','پھ'],['bh','بھ'],['jh','جھ'],['dh','دھ'],['rh','ڑھ'],['aa','ا'],['ee','ی'],['oo','و'],['ai','ے'],['au','و'],['ei','ے']];
  var SINGLE = { a:'ا', b:'ب', c:'ک', d:'د', e:'ے', f:'ف', g:'گ', h:'ہ', i:'ی', j:'ج', k:'ک', l:'ل', m:'م', n:'ن', o:'و', p:'پ', q:'ق', r:'ر', s:'س', t:'ت', u:'و', v:'و', w:'و', x:'کس', y:'ی', z:'ز' };
  function phonetic(word) {
    var out = '', i = 0;
    while (i < word.length) {
      var matched = false;
      for (var j = 0; j < MULTI.length; j++) {
        if (word.substr(i, MULTI[j][0].length) === MULTI[j][0]) { out += MULTI[j][1]; i += MULTI[j][0].length; matched = true; break; }
      }
      if (matched) continue;
      var ch = word[i];
      out += (SINGLE[ch] !== undefined ? SINGLE[ch] : ch);
      i++;
    }
    return out;
  }
  function convertWord(w) {
    var lower = w.toLowerCase();
    if (DICT[lower]) return DICT[lower];
    return phonetic(lower);
  }
  function convert(text) {
    return text.replace(/[A-Za-z]+/g, function (w) { return convertWord(w); });
  }
  function update() {
    var i = TN.el(SLUG + '-in'), o = TN.el(SLUG + '-out');
    if (i && o) o.value = convert(i.value);
  }
  TN.on(SLUG + '-in', 'input', update);
  TN.on(SLUG + '-copy', 'click', function () {
    var o = TN.el(SLUG + '-out');
    if (o && o.value) TN.copy(o.value);
  });
  TN.on(SLUG + '-clear', 'click', function () {
    var i = TN.el(SLUG + '-in'), o = TN.el(SLUG + '-out');
    if (i) i.value = ''; if (o) o.value = '';
  });
})();