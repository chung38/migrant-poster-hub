// crawler/news-filter.js
// 新聞要排除哪些：給 news.js（台灣新聞）和 sea-news.js（東南亞頭條）共用。只有規則、沒有連網，方便單獨測試：
//   node crawler/news-filter.test.js
//
// 想調整就改下面的清單（都是正規表示式，用 | 分隔）。

// 台灣新聞：不收的媒體。社群平台不算新聞；中國、香港官方或親官方媒體立場不中立；股市財經網站多是轉貼。
export const BLOCK_SOURCES = /^(Facebook|YouTube|Instagram|X|Threads|PTT|Dcard)$|中國評論|crntt|中評|hkcna|香港中通社|香港01|香港電台|^TVB$|大公|文匯|環球網|人民網|新華|央視|TradingView|聚財網|CMoney|BigGo|富果|鉅亨|MoneyDJ|Yahoo 財經/i;

// 台灣新聞：政黨互相指責、選舉、認知作戰這類口水新聞，對雇主和移工沒有幫助
export const PARTISAN = /藍委|綠委|藍營|綠營|白營|國民黨|民進黨|民眾黨|黨團|罷免|大罷免|認知作戰|統戰|側翼|網軍|中共|炒作|抹黑|政治操作|口水|嗆聲|開嗆|反擊.{0,4}(藍|綠|白)|(藍|綠|白)委/;

// 台灣新聞：同類產品或服務的介紹文（等於幫別人打廣告）
export const PROMO = /橋語|翻譯(App|APP|app|機|軟體|工具|神器)|即時翻譯|AI\s?翻譯|業配|開箱|優惠碼|限時優惠/;

export function newsSkipReason(item) {
  if (BLOCK_SOURCES.test(item.source || '')) return '不收的媒體';
  if (PARTISAN.test(item.title || '')) return '政治口水';
  if (PROMO.test(item.title || '')) return '產品廣告';
  return '';
}

// 東南亞頭條：雇主和移工用得到的（移工、勞動、匯款、簽證、物價、節慶、天災、交通…），排在最前面
export const SEA_USEFUL = /移工|外勞|勞工|勞動|工人|工資|薪資|最低工資|基本工資|就業|失業|招工|勞務|匯款|匯率|簽證|護照|出入境|入境|出境|機場|航班|航空|班機|移民|海外|僑|物價|油價|電價|漲價|通膨|稅|社保|保險|健保|醫療|醫院|疫情|疫苗|傳染|登革|颱風|颶風|暴雨|洪水|水災|地震|火災|天災|停電|交通|車禍|事故|治安|詐騙|詐團|人口販運|毒品|節慶|新年|春節|開齋|齋戒|宋干|潑水|假期|放假|連假|學校|教育|台灣|臺灣/;

// 東南亞頭條：外交、高層會議、政黨、軍事這類政治新聞，對雇主幫助不大，不放
export const SEA_POLITICS = /外交|外長|外交部|總理|總書記|國家主席|總統|副總統|主席|國會|議會|議長|政黨|黨中央|中央委員|大選|選舉|候選|遴選|內閣|部長會議|峰會|會談|會晤|出訪|訪問.{0,6}國|國事訪問|雙邊|多邊|聯合國|東盟峰會|軍事|軍隊|國防|防務|武器|軍演|空襲|襲擊|導彈|戰爭|停火|制裁|和解|政變|示威|抗議|彈劾|起訴.{0,4}(前|總)|貪污|反貪|美國|古巴|俄羅斯|烏克蘭|以色列|伊朗|中東|白宮|柬埔寨關係|泰柬/;

// 東南亞頭條：股票、個股財經
export const SEA_FINANCE = /券商|個股|股價|股市|指數|IPO|上市公司|財報|營收|看好.{0,8}表現|目標價/;

// 東南亞頭條的分數：用得到的 2、普通 1、政治或個股 0（0 分的不放）
export function seaScore(title) {
  const t = String(title || '');
  if (SEA_USEFUL.test(t) && !/外交|軍事|空襲|襲擊|峰會|武器|勘探/.test(t)) return 2;
  if (SEA_POLITICS.test(t) || SEA_FINANCE.test(t)) return 0;
  return 1;
}
