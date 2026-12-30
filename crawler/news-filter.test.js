// 執行：node crawler/news-filter.test.js（不用安裝套件）
import assert from 'node:assert/strict';
import { newsSkipReason, seaScore } from './news-filter.js';

const cases = [
  [{ source: '中國評論新聞', title: '公會籲恢復移工入境懷孕、愛滋病檢查 台官方態度曝' }, '不收的媒體'],
  [{ source: 'www.crntt.tw', title: '公會籲恢復移工入境懷孕' }, '不收的媒體'],
  [{ source: '自由時報', title: '誰炒作移工議題？ 律師揭「一條龍」認知作戰 吳思瑤：中國放火藍委幫腔' }, '政治口水'],
  [{ source: 'vocus', title: '橋語推出移工即時翻譯 雇主溝通好幫手' }, '產品廣告'],
  [{ source: '中央社 CNA', title: '沈伯洋直播談移工洪申翰：擬修法取消家庭聘僱空窗期' }, ''],
  [{ source: '公視新聞', title: '花蓮好人會館發放冬衣 預計幫助500名移工過寒冬' }, ''],
  [{ source: '104職場力', title: '非法容留2名印尼移工 清潔公司遭罰15萬元 無薪幫忙也違法' }, ''],
  [{ source: 'Facebook', title: '移工' }, '不收的媒體'],
];
for (const [item, want] of cases) assert.equal(newsSkipReason(item), want, item.title);

const sea = [
  ['越南呼籲立即停止針對古巴的軍事襲擊，重申與古巴人民團結', 0],
  ['越南外交部長黎懷忠：黎明興總理出席湄瀾合作第五次領導人會議之行取得圓滿成功', 0],
  ['黨中央總書記、國家主席蘇林主持有關提高經濟生產率、質量和競爭力的會議', 0],
  ['美國空襲古巴 菲籲保持克制', 0],
  ['移工部：在古巴菲人安全', 2],
  ['西哈薩：泰柬關係仍未正常', 0],
  ['五座機場新年期間免費停車', 2],
  ['券商看好MOSHI第四季表現', 0],
  ['政府正式成立遴選委員會 負責遴選KPU和Bawaslu候選成員', 0],
  ['BPJS 健康保險將從明年1月起 在四個地區試行無需分級轉診制度', 2],
  ['胡志明市春節期間增開長途客運班次', 2],
  ['雅加達新捷運路線動工', 1],
];
for (const [t, want] of sea) assert.equal(seaScore(t), want, t);
console.log(`news-filter：${cases.length + sea.length} 項都通過`);
