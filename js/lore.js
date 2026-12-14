'use strict';
/* Yıldız Taşı: gizem katmanı ve yeni yan karakterler (Oturum 4).
   Yeni karakterler (iç hikâyeleri kısa tutuldu, sonradan değiştirilebilir):
   - Tolga Hoca : vadinin avokado bilgini, Melisa'nın eski hocası. "Avokadonun 1001 Hali" kitabını yazıyor. Tezgâhı o işletir.
   - Pıtırcık   : postacı kirpi. İlk işi. Kuzenleri sise yakalanmış (oyundaki Sisli Kirpiler).
   - Profesör Zıpzıp: kurbağa mucit, Eşref'in Bilim Fuarı rakibi. Bilmeden sis makinesini yapan o.
   - Gölge / Gece : eski Fener Bekçisi. Yıldız Taşı vadiyi aydınlatınca feneri kapanmış, unutulmuş.
                    Her şeyin arkasında o var; finalde ortaya çıkar, pişman olur, feneri yeniden yanar.
   Mert'in yeni rolü: Avokado Kamyoneti'nin şoförü; Merve ile ipuçlarını inceler. Kepçe hediyesi aynen durur.
   Yeni sahneler FLOW'a eklenmez (kayıtlardaki adım numaraları bozulmasın diye); var olan sahnelere `next` ile bağlanır. */

/* ---- çizimler ---- */
Object.assign(ART, {
  tolga: { hair: '#c9c4d8', shirt: '#8a6a4a', pants: '#3d3a50', shoe: '#4a3a2a', beard: 1, big: 1 },
  gece: { hair: '#eeeaf8', shirt: '#2e3a66', pants: '#232a48', shoe: '#3a2a2a', beard: 1 },
});
Object.assign(HAIR, {
  tolga: (A, o, H) => [
    [A.hair, 5, 1 + o, 9, 2], [A.hair, 4, 2 + o, 2, 6], [A.hair, 13, 3 + o, 2, 3], [H, 7, 1 + o, 4, 1],
    [A.hair, 8, 9 + o, 7, 3], [A.hair, 7, 8 + o, 1, 2], [A.hair, 14, 8 + o, 1, 2],
    ['#dff3ff', 9, 6 + o, 3, 2], ['#dff3ff', 12, 6 + o, 3, 2], ['#c08a2a', 9, 5 + o, 6, 1],
    ['#5fae3c', 8, 13 + o, 2, 2], ['#cdee7e', 8, 13 + o, 1, 1]],
  gece: (A, o, H) => [
    ['#2e3a66', 4, 0 + o, 11, 3], ['#46548a', 5, 0 + o, 6, 1], ['#1e2648', 3, 3 + o, 13, 1], ['#ffd23f', 8, 1 + o, 2, 1],
    [A.hair, 4, 4 + o, 2, 6], [A.hair, 14, 4 + o, 1, 3], [A.hair, 8, 9 + o, 7, 4], [A.hair, 7, 8 + o, 1, 3], [H, 9, 12 + o, 3, 1]],
});
for (const id of ['tolga', 'gece']) SPR.chars[id] = { idle: [0, 1].map(f => charSprite(id, 'idle', f)), talk: [0, 1].map(f => charSprite(id, 'talk', f)) };

function golgeSprite(f) {        // pelerinli, yüzü görünmeyen figür; elinde sönük bir fener
  const cl = '#2a2440', hi = '#3e365e', sh = '#120e1c', eye = f ? '#ffffff' : '#9ef0ff';
  return paint(20, 22, [
    [cl, 6, 1, 8, 2], [cl, 4, 3, 12, 9], [cl, 3, 12, 14, 7], [cl, 2, 18, 16, 3], [hi, 6, 2, 3, 1], [hi, 4, 4, 1, 7], [hi, 4, 13, 1, 6],
    [sh, 7, 5, 7, 6], [eye, 9, 8, 1, 1], [eye, 12, 8, 1, 1], ['#1c1830', 3, 20, 16, 1],
    ['#6a6a7a', 15, 13, 4, 1], ['#4a4438', 15, 14, 4, 4], ['#8a7a4a', 16, 15, 2, 2], ['#6a6a7a', 15, 18, 4, 1]]);
}
function pitircikSprite(f) {     // postacı kirpi: mavi şapka, deri çanta
  const sp = '#5a3a2a', tip = '#d8b48a', bd = '#8a5a3a', face = '#f2d0a8', talk = f === 1;
  return paint(19, 17, [
    [tip, 3, 4, 1, 2], [tip, 6, 3, 1, 2], [tip, 9, 4, 1, 2], [tip, 1, 7, 1, 1], [tip, 1, 10, 1, 1],
    [sp, 4, 5, 7, 1], [sp, 3, 6, 9, 1], [sp, 2, 7, 11, 6], [bd, 4, 8, 7, 3],
    [face, 12, 6, 4, 7], [face, 16, 9, 1, 2], [OL, 17, 9, 1, 1], [OL, 13, 8, 1, 2], ['#ff9aae', 13, 11, 1, 1], talk ? [OL, 14, 11, 2, 1] : null,
    ['#3f6fd6', 11, 3, 6, 3], ['#5f8ff0', 12, 3, 3, 1], ['#2a4fa8', 11, 6, 7, 1], ['#ffd23f', 13, 4, 1, 1],
    ['#c08a5a', 5, 10, 5, 4], ['#8a5a3a', 5, 10, 5, 1], ['#f4ead8', 6, 11, 3, 2], ['#8a5a3a', 9, 6, 1, 4],
    ['#3b2a2a', 4, 13, 2, 3], ['#3b2a2a', 10, 13, 2, 3]]);
}
function zipzipSprite(f) {       // kurbağa mucit: gözlük, beyaz önlük
  const g = '#5cc26a', g2 = '#3f9a4e', coat = '#f4f4ff', talk = f === 1;
  return paint(20, 20, [
    [g, 4, 1, 4, 4], [g, 12, 1, 4, 4], ['#fff', 5, 2, 2, 2], ['#fff', 13, 2, 2, 2], [OL, 6, 2, 1, 2], [OL, 14, 2, 1, 2],
    ['#ffb627', 3, 3, 14, 1], ['#9ef0ff', 4, 2, 4, 1], ['#9ef0ff', 12, 2, 4, 1],
    [g, 3, 5, 14, 6], [g2, 3, 10, 14, 1], [talk ? OL : g2, 6, 8, 8, talk ? 2 : 1], ['#ff9aae', 4, 7, 1, 1], ['#ff9aae', 15, 7, 1, 1],
    [coat, 3, 11, 14, 6], ['#d6d6ea', 9, 11, 2, 6], ['#cdee7e', 7, 12, 2, 4], ['#ff5c8a', 12, 13, 2, 2],
    [g, 1, 12, 2, 4], [g, 17, 12, 2, 4], [g, 3, 17, 5, 2], [g, 12, 17, 5, 2], [g2, 2, 18, 6, 1], [g2, 12, 18, 6, 1]]);
}
SPR.npc.golge = [golgeSprite(0), golgeSprite(1)];
SPR.npc.pitircik = [pitircikSprite(0), pitircikSprite(1)];
SPR.npc.zipzip = [zipzipSprite(0), zipzipSprite(1)];
SPR.letter = paint(18, 14, [['#f4ead8', 1, 2, 16, 11], ['#d8ccb0', 1, 2, 16, 1], ['#d8ccb0', 2, 3, 7, 1], ['#d8ccb0', 9, 3, 7, 1],
  ['#d8ccb0', 4, 4, 5, 1], ['#d8ccb0', 9, 4, 5, 1], ['#d8ccb0', 7, 5, 4, 1], ['#8a3a5a', 8, 6, 3, 3], ['#b85a7a', 8, 6, 1, 1]]);
speakerSprite = (function (orig) { return (who, t) => who === 'mektup' ? SPR.letter : orig(who, t); })(speakerSprite);

Object.assign(SPEAKERS, {
  tolga: { name: 'Tolga Hoca', color: '#e8b170' },
  pitircik: { name: 'Pıtırcık', color: '#d8b48a' },
  zipzip: { name: 'Profesör Zıpzıp', color: '#7ee08a' },
  golge: { name: 'Gölge', color: '#8a7ab8' },
  gece: { name: 'Gece, Fener Bekçisi', color: '#9fb4ff' },
  mektup: { name: 'İmzasız mektup', color: '#f4ead8' },
});

/* ---- yeni sahneler ---- */
Object.assign(STORY, {
  tolga1: {
    title: 'Tolga Hoca ve ilk mektup', theme: 'orman', cast: ['tolga', 'mert', 'pitircik'],
    lines: [
      ['anlatici', 'Kırıntıların izi yol kenarındaki turuncu bir kamyonete çıktı. Kamyonetin yanında, elinde kalın bir defterle biri bekliyordu.'],
      ['mert', 'Avokado Kamyoneti emrinizde! Melisa "çocukları yalnız bırakma" dedi. Ben de bıraktım ama arabayla arkanızdan geldim. Bu yalnız bırakmak sayılmaz.'],
      ['tolga', 'Ben Tolga Hoca. Melisa\'ya avokado yetiştirmeyi ben öğrettim. Şu an "Avokadonun 1001 Hali" adlı kitabımı yazıyorum. 998. haldeyim.'],
      ['eftu', 'Hocam kusura bakmayın ama acelemiz var. Aşırı acelemiz var.'],
      ['tolga', 'Acele eden avokado olgunlaşmaz evladım. Ama haklısınız. Topladığınız avokadoları bana getirin, tezgâhımda işinize yarayacak ne varsa veririm.'],
      ['mete', 'Avokadoyu verip karşılığında avokado olmayan bir şey mi alıyoruz? Bu kitapta var mı?'],
      ['tolga', '999. hal: Takas. Şimdi yazdım.'],
      ['pitircik', 'Pardon! Pardon! Göko, Eftu, Mete ve Eşref siz misiniz? Size mektup var! Bugün ilk iş günüm, çok heyecanlıyım!'],
      ['goko', 'Bize mi? Kimden?'],
      ['pitircik', 'Bilmiyorum. Pelerinli biri verdi, yüzünü göremedim. Ellerinden fener yağı kokusu geliyordu.'],
      ['mektup', '"Parçaları toplamayın. Vadi o ışığa fazla alıştı. Bazı ışıklar sönmeyi hak eder. — G."'],
      ['esref', 'Bu bir tehdit mi, tavsiye mi? İkisi de değilse şiir mi?'],
      ['mete', 'Kim yazdıysa el yazısı çok güzel. Bu beni daha çok korkutuyor.'],
      ['pitircik', 'Bir şey daha... Ormanda kuzenlerimi gördüm. Gözleri bulanıktı, beni tanımadılar. Sis onları da yakalamış.'],
      ['goko', 'Merak etme Pıtırcık. Sisi dağıtınca kendilerine gelirler. Söz veriyorum.'],
      ['eftu', 'Biz de onlara... nazikçe terlik atarız. Çok nazikçe.'],
      ['tolga', 'Mektubu defterime not ediyorum. "G" harfiyle başlayan bir avokado türü yok. Demek ki bunu bir insan yazdı.'],
    ],
  },
  golge1: {
    title: 'Tepedeki pelerin', theme: 'bahce', cast: ['golge'],
    lines: [
      ['anlatici', 'O gece bahçede herkes uyurken, vadinin öbür ucundaki tepeden pelerinli biri bahçeye bakıyordu.'],
      ['golge', 'Bir parça döndü. Işık geri geliyor... Herkes yine yukarıya, o taşa bakacak.'],
      ['golge', 'Kimse aşağıdaki küçük ışığı hatırlamayacak. Yine.'],
      ['anlatici', 'Gölge, elindeki sönük feneri pelerininin altına sakladı ve sisin içinde kayboldu.'],
    ],
  },
  zipzip1: {
    title: 'Profesör Zıpzıp', theme: 'magara', cast: ['zipzip', 'yanki'],
    lines: [
      ['zipzip', 'VRAAK! Kim var orada? Aa, Eşref! Bilim Fuarı\'nın ikincisi!'],
      ['esref', 'Zıpzıp. Birincilik kupasını jüri masasına vantuzlu ayaklarınla yapışarak almıştın.'],
      ['zipzip', 'Vantuz da bir bilimdir Eşref.'],
      ['goko', 'Siz tanışıyor musunuz?'],
      ['esref', 'Ezeli rakibim. Yani... geçen yıldan beri.'],
      ['zipzip', 'Buraya parça aramaya gelmedim. Bir makinemi arıyorum: Bulut Sulama Makinesi. Kuraklık olunca tarlalara yağmur yağdırsın diye yapmıştım.'],
      ['zipzip', 'Pelerinli bir müşteri sipariş etti, parasını eski fener jetonlarıyla ödedi. Ertesi gün makine ortadan kayboldu... ve vadiye sis çökmeye başladı.'],
      ['mete', 'Bir dakika. Yani bu sisi senin makinen mi yapıyor?'],
      ['zipzip', '...Teknik olarak evet. Ahlaki olarak hayır! Ben bulut yapıyordum, kötülük değil!'],
      ['eftu', 'Abi, az önce bize sisin nereden geldiğini söyledin. Farkında mısın?'],
      ['esref', 'Fener jetonu mu? Vadide fener kalmadı ki. Son fener otuz yıl önce kapandı.'],
      ['yanki', '...kapandı! ...andı!'],
      ['zipzip', 'Makineyi bulursanız haber verin. Ben de sizi... rakip olarak izleyeceğim. Kibarca.'],
      ['anlatici', 'Pelerinli bir müşteri, fener jetonları ve kaybolan bir makine. Sis artık sadece bir kaza gibi görünmüyordu.'],
    ],
  },
  mektup2: {
    title: 'İkinci mektup', theme: 'magara', cast: ['pitircik', 'duman'],
    lines: [
      ['pitircik', 'Yine ben! Yine mektup! Bu sefer mağaraya kadar yürüdüm, dikenlerim toz içinde kaldı.'],
      ['mektup', '"Duman\'ı yendiniz. Ama sis Duman\'dan doğmadı. Rüzgârlara sorun: onlara söz veren kimdi? — G."'],
      ['duman', 'Ben sadece emir alıyordum. Emirleri komutanım verirdi... Ama komutanıma fikir verenin kim olduğunu hiç düşünmedim.'],
      ['merve', '(telsizden) Mert\'le kamyonetin altında bir şey bulduk! Pelerinden kopmuş bir parça. Fener yağı kokuyor!'],
      ['mert', '(telsizden) Ben kokladım. Merve kokladı. Kamyonet de kokladı. Oy birliğiyle: fener yağı.'],
      ['esref', 'Fener jetonu, fener yağı... Biri fenerlerle fazla ilgili.'],
      ['eftu', 'Ya da biri bizimle fazla uğraşıyor.'],
      ['goko', 'Kim olursa olsun, peşimizde. O yüzden birbirimizden ayrılmıyoruz.'],
      ['mete', 'Ayrılmıyoruz. Zaten ben karanlıkta tek başıma bir adım atamam. Yarım adım belki.'],
    ],
  },
  mektup3: {
    title: 'Kukuletalı söz', theme: 'bulut', cast: ['esinti', 'bora', 'pitircik'],
    lines: [
      ['esinti', 'Bir dakika! Şimdi hatırladım! Uçurtma sözünü bize Kont Pus vermedi!'],
      ['bora', 'Ku...ku...letalı... biri...'],
      ['esinti', 'Evet! Kukuletalı biri geldi, "Kont Pus adına konuşuyorum" dedi. Sesi çok yorgundu. Elinde de sönük bir fener vardı!'],
      ['pitircik', '(nefes nefese) Buluta... tırmanmak... kirpiler için... değil... Mektup!'],
      ['mektup', '"Kuleye çıkmayın. Kont Pus sandığınız kişi değil. O da sadece bir piyon. — G."'],
      ['esref', 'Piyon. Satranç terimi. Demek ki biri bu işi çok uzun zamandır planlıyor.'],
      ['mete', 'Kanka bu iş iyice karıştı. Ben Merve\'yi bulmaya çıkmıştım, şimdi dedektif olduk.'],
      ['eftu', 'Dedektifler yavaş olur. Ben hızlı dedektifim.'],
      ['goko', 'Kuleye çıkacağız. Ama bu sefer gözümüz sadece Kont Pus\'ta olmayacak.'],
    ],
  },
  zipzip2: {
    title: 'Kulenin uğultusu', theme: 'kule', cast: ['zipzip', 'duman'],
    lines: [
      ['anlatici', 'Kulenin dibinde yerin altından derin bir uğultu geliyordu. Tuğlaların arasından ince ince sis sızıyordu.'],
      ['zipzip', 'Bu ses! Bu benim makinem! Bulut Sulama Makinesi\'nin motoru kulenin içinde çalışıyor!'],
      ['esref', 'Demek sis buradan yayılıyor. Kont Pus makineyi mi çaldı?'],
      ['duman', 'Komutanım makineden anlamaz. Çaydanlığı bile açamaz. Çayı hep ben demlerdim.'],
      ['zipzip', 'Al Eşref, bu kapatma anahtarı. Makineyi bulursan çevir. Ve... başarılar. Rakip olarak. Yani arkadaş olarak. Yani ikisi birden.'],
      ['esref', 'Sağ ol Zıpzıp. Fuarda yine yeneceğim seni ama.'],
      ['zipzip', 'VRAAK! Göreceğiz!'],
      ['golge', '(yukarıdan, belli belirsiz) ...Geç kaldınız.'],
      ['mete', 'Bunu herkes duydu, değil mi? Lütfen herkes duymuş olsun.'],
      ['goko', 'Duyduk. Yukarı çıkıyoruz. Birlikte.'],
    ],
  },
  gece: {
    title: 'Gölgenin yüzü', theme: 'kule', cast: ['pus', 'golge'], castAt: [[0, ['pus', 'golge']], [4, ['pus', 'gece']]],
    lines: [
      ['anlatici', 'Pelerinli figür, kulenin son basamağında durdu.'],
      ['golge', 'Yapmayın. O taş birleşirse bu vadi karanlığı bir daha hiç görmeyecek.'],
      ['pus', 'SEN! Bana taşı anlatan sendin! "O taş seni yalnızlıktan kurtarır" demiştin!'],
      ['golge', 'Kurtarırdı da. Ama seni değil... beni.'],
      ['anlatici', 'Figür kukuletasını indirdi. Beyaz saçlı, yorgun gözlü, yaşlı biriydi. Elinde eski, sönük bir fener vardı.'],
      ['gece', 'Adım Gece. Otuz yıl boyunca vadinin Fener Bekçisi\'ydim. Her gece fenerimi yakar, yolunu kaybedenleri evine ulaştırırdım.'],
      ['gece', 'Sonra Yıldız Taşı geldi. Vadi aydınlandı, kimse yolunu kaybetmedi. Fenere gerek kalmadı. Bana da.'],
      ['esref', 'Sis makinesini sen aldın. Kont Pus\'u da, Rüzgâr Kardeşler\'i de sen kandırdın. Mektupları da sen yazdın.'],
      ['gece', 'Vadi biraz karanlık kalırsa fenerimi yeniden hatırlarlar sandım. Ama sis elimden kaçtı. Hayvanlar, ormanlar... Ben bunu istememiştim.'],
      ['mete', 'Mektuplarda bize hep "durun" diyordun. Yoksa... birinin seni durdurmasını mı istiyordun?'],
      ['gece', '...Belki de.'],
      ['goko', 'Unutulmak çok kötü bir şey. Ama vadiyi karanlıkta bırakmak bunu düzeltmez.'],
      ['eftu', 'Bütün bunlar yerine gelip "selam, ben buradayım" deseydin ya. Hızlı ve kolay.'],
      ['gece', 'Otuz yıl tek başına kalınca "selam" çok zor bir kelime oluyor evlat.'],
      ['esref', 'O zaman şöyle yapalım: makineyi kapatırım, senin fenerini de Mini Yıldız Lambası\'yla yeniden yakarız.'],
      ['esref', 'Taşın ışığı yukarıda, fenerinki aşağıda. Vadinin ikisine de ihtiyacı var.'],
      ['gece', 'Bunu benim için mi yaparsınız? Size yaptıklarımdan sonra?'],
      ['mete', 'Dört kişiyiz. Biri kızgın kalır, üçü affeder. Bu sefer kızgın olan Eftu.'],
      ['eftu', 'Kızgın değilim! ...Tamam, biraz. Ama şenliğe gelirsen geçer.'],
      ['pus', 'Ben de geliyorum. Yani... ben de kandırılmıştım. Ama perukla gelmeyeceğim, söz.'],
      ['anlatici', 'Eşref kapatma anahtarını çevirdi ve kulenin derinlerindeki uğultu sustu. Dört arkadaş parçaları birleştirdi.'],
      ['anlatici', 'Yıldız Taşı yeniden bütün oldu. Sis sabah güneşi gibi dağıldı, sisin yakaladığı bütün hayvanlar kendine geldi.'],
    ],
  },
});
/* var olan sahnelere bağla: sahne bitince sıradaki zincir sahnesi oynar, sonra akış devam eder */
STORY.ara1.next = 'tolga1';
STORY.son1.next = 'golge1';
STORY.magara.next = 'zipzip1';
STORY.son2.next = 'mektup2';
STORY.son3.next = 'mektup3';
STORY.kule.next = 'zipzip2';
STORY.son4.next = 'gece';
{
  const L = STORY.final.lines, i = L.findIndex(l => l[0] === 'tosun');
  L.splice(i, 0,
    ['tolga', 'Kitabımı bitirdim. 1001. hal: Arkadaşlarla paylaşılan avokado. En lezzetlisi bu çıktı.'],
    ['pitircik', 'Kuzenlerim kendine geldi! Hepsi teşekkür ediyor. Size bir mektup daha var. Bu sefer imzası belli: "Teşekkürler. — Gece."'],
    ['gece', 'Fenerim yine yanıyor. Bu gece vadide kimse yolunu kaybetmeyecek. Ben de.'],
    ['zipzip', 'VRAAK! Makinem artık sadece tarlalara yağmur yağdırıyor. Eşref, fuarda görüşürüz!'],
    ['esref', 'Görüşürüz Zıpzıp. Bu sefer yüzde yüz kazanacağım.']);
}

/* ---- telsiz: gizemle ilgili, yakın arkadaş atışmaları ---- */
BANTER.start.push(
  [{ ch: '2' }, ['eftu', 'Şu "G." kim ya? Gıcık mı? Gergedan mı?'], ['esref', 'Gergedanlar mektup yazmaz Eftu.'], ['eftu', 'Sen hiç gergedana sordun mu?'], ['mete', 'O soru benim. Telif isterim.']],
  [{ ch: '3' }, ['mete', 'Kanka, sence o pelerinli şu an bizi izliyor mu?'], ['goko', 'Belki. Ama izliyorsa dört kişi olduğumuzu da görüyordur.'], ['mete', 'Doğru. Dört kişiyiz. Ben buna aşırı güveniyorum.']],
  [{ ch: '4' }, ['goko', 'Bu kulede bir şey yanlış. Sis sanki nefes alıyor.'], ['esref', 'Teknik olarak nefes alan makine. Ama evet, ürkütücü.'], ['eftu', 'Ürkütücü şeylerin yanından hızlı geçeriz. Uzmanlık alanım.']],
  [{ ch: '2', lead: 'esref' }, ['esref', 'Zıpzıp\'ın makinesini ben yapsaydım sis değil, sıcak çikolata yağdırırdı.'], ['mete', 'Eşref, bu hayatında söylediğin en bilimsel cümle.']],
);
BANTER.kill.push(
  [['mete', 'Sis dağılınca altından küçük bir hayvan çıkıp kaçtı! Demek bazıları gerçekten sise yakalanmış hayvanlar.'], ['*1', 'O zaman her vuruşumuz birini kurtarıyor.'], ['eftu', 'Kurtarma hızım: rekor.']],
);
BANTER.death.push(
  [{ ch: '4' }, ['*1', '{ad}, kalk. Biri bizi izliyorsa düştüğümüzü değil, kalktığımızı görsün.'], ['@', '...Bu çok güzel bir laftı.'], ['*2', 'Kaydet onu, şenlikte söyleriz.']],
);
BANTER.lowhp.push(
  [['*1', '{ad}, dikkat. Seni kaybedersek ekip üç kişi kalır. Üç kişiyle şaka yapmak çok zor.'], ['@', 'Sırf şakalar için mi?'], ['*1', 'Bir de seni seviyoruz. Ama şakalar da önemli.']],
);
BANTER.hitcombo = [
  [['*1', 'Seri vuruş! {lakap} bugün efsane modda!'], ['@', 'Mod bende hep açık kanka.']],
  [['esref', 'Vuruş katsayısını ölçemiyorum, cihaz yetişemiyor.'], ['eftu', 'Ben yetişirim.'], ['esref', 'Sen her şeye yetişirsin Eftu, sorun o.']],
];
BANTER.spin = [
  [{ lead: 'eftu' }, ['eftu', 'VIIIN! Dönerek vurmak! Hem hızlı hem havalı!'], ['goko', 'Havalı olan benim ama.'], ['eftu', 'Dönerken söylesene.']],
];

/* ---- sahne zinciri ---- */
{
  const us = Game.u_story;
  Game.u_story = function () {
    const st = this.story;
    if (st && st.D.castAt) for (const [i, cast] of st.D.castAt) if (st.i >= i) st.D.cast = cast;   // sahne içinde kılık değişimi
    if (st && st.D.next && STORY[st.D.next] && (!st.D.lines[st.i] || Input.tap('back'))) {
      const id = st.D.next;
      this.story = { id, i: 0, shown: 0, D: STORY[id] }; this.t = 0; Sound.sfx('select');
      return;
    }
    us.call(this);
  };
}
