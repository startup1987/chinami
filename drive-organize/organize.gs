/**
 * Googleドライブ整理スクリプト（和田家）
 * 2026-08-08 の棚卸しプランに基づく一括実行版。
 *
 * 使い方:
 *   1. https://script.google.com/ で新しいプロジェクトを作成
 *   2. このファイルの中身を全部貼り付け
 *   3. 関数 organizeDrive を選んで実行（初回のみ承認ダイアログが出ます）
 *   4. 実行ログに結果が出ます
 *
 * DRY_RUN = true にすると、実際には何も変更せずログだけ出します。
 * 先に中身を確認したい場合はこちらから。
 */

let DRY_RUN = false;

// ---------------------------------------------------------------------------
// フォルダID
// ---------------------------------------------------------------------------

const DIR = {
  // 住宅（旧「住宅検討」）
  jutaku:        '1Oo1u8Hg4dlGyvULE_hMWaZ0obgHXC047',
  d00_shoki:     '1_PYzHS15hlXU6pzPuez9cUmjWU8pw4GH',
  d01_tochi:     '12E4mzOrsGVhd0WtE7kerldVbEDCVxrhz',
  d02_shikin:    '1BvYc47qF4MpGCdI1ZL3JskPCcmDkqrri',
  d03_keiyaku:   '1fOWFAuuI8WdJJ6jntGZy0CjtqaQO1uht',
  d04_zumen:     '18nFmlZgrvNY3JqVdKL9GtwGr2w0TXMNK',
  d05_naiso:     '1JqR0omp1gMBIPLlHdzT0gQdBaicX3exv',
  d06_setsubi:   '1GPXPnSmNBJxy7xmF9j7k7QKTZAl3qT1f',
  d07_gaiko:     '11DVxsH6Sfg9woSXPHD4icE-XvJE_ytr1', // 既存「外構」→ 07_外構 にリネーム
  d08_tsuika:    '1cquam54Rgogx_7VRnSEWn8qsZJ8rSdnc',
  d09_uchiawase: '1MncRJvgWmT3rSdf-rL_6RadznU2l8Jhq',
  d09_2025:      '1AHswCVmsbYzCYRXVIjTAW5wzv4ZLQPbE',
  d09_2026:      '1Ml6EiXVKP5qPFfrgWzrTQhIysIaY-1ZM',
  d99_shashin:   '1ASr4zJTgv081IIBT3hjCQmz2pttExSd7',

  // 住宅内の既存フォルダ
  ginko:         '1E1SLbk5SRwWAJrho65VvG7O-PWliPGYp', // 銀行審査書類
  sbi_in_ginko:  '12RjwewDU406zvtMFnWYjX2send7Dgi5t', // 銀行審査書類/SBI新生銀行
  uchiawase_old: '1USlNoWU-WrnCczSqCr4HGOnp5V-MWdmb', // 打ち合わせ資料（図面・見積等）
  jusetsu_old:   '1f3huvhSnpjBX9mmccMzdC7v0WfFa3u_-', // 重要事項説明書等
  genkan_door:   '1YAVEjKyghWPRPwDFEVQmAMj8HjNAWekI', // 玄関ドア（空）

  // マイドライブ直下
  g02_okane:     '1K-vSKKUv2fzoNs3VYJPLZdVRr-0dsydw',
  g03_shigoto:   '1aXfbeoNCTpJNivJni_jfPTmsZyWJR52F',
  g04_kazoku:    '1MdnmM1sxd0ChtITTb-c776RG2PJ4E_jT',
  g99_mibunrui:  '1-NIXqjxqeG-R2ekxTMyZVyRdCkwYu_G_',
  kazoku_sub:    '1oW3IcXzt9BOv1RIW5TWAy9pr_jMYswpg', // 04_家族・くらし/家族
  ongaku_sub:    '1SIXVJTlusovNANv22cuP35aX-R3LzUWY', // 04_家族・くらし/音楽

  sbi_root:      '1CmCBYsy95IFTeuh5UJYvoA_tb9edXQzo', // 直下の重複SBI新生銀行
  chrome_hozon:  '1s7VSCRZT3iunyWxR7xEaR_2r20n2LVKr',
  plaud:         '1riRe-aq93aeH3Bpjmx4C9tx_OnR-gLVa',
  yosan:         '1cbtSTLWVJSpAWOFAeK8sbvhmvWNkXoBA',
  juminzei:      '12UEBHOMwofTFHUPLNCCdkvNArHMTJiwu',
  gensen:        '1_XGVtyT8eb1KW0Va4dONbvLE4qlme5wA',
  fuyo:          '1ooCuLiTiztlS5KPJnEnytndqiitua6bJ',
  suido:         '18YFWCCi2V19rrG1_ZvXLxFo8iTbt_7vo',
  career:        '1LnG8ziWezvV8blCxEo09SnDFpc61nCTv',
  rakuten:       '1j1owwh93WuVF6ZLdHnGX2OGmsTUDaFu2',
  farmnote:      '1DO6ME2r-FdPG_A_OvMcSWZtGoiueD--Y',
  writing:       '1sR1YvbHyjnBWi-ejyNNK9SNIIGZoWLKt',
  kuruma:        '1REFgB4N73Bg--qexN8b3T9s-hykZmmoK',
};

// ---------------------------------------------------------------------------
// フォルダのリネーム
// ---------------------------------------------------------------------------

const FOLDER_RENAMES = [
  [DIR.jutaku,    '01_住宅'],
  [DIR.d07_gaiko, '07_外構'],
];

// ---------------------------------------------------------------------------
// フォルダの移動  [フォルダID, 移動先, 表示名]
// ---------------------------------------------------------------------------

const FOLDER_MOVES = [
  [DIR.ginko,        DIR.d02_shikin, '銀行審査書類'],
  [DIR.yosan,        DIR.g02_okane,  '予算'],
  [DIR.juminzei,     DIR.g02_okane,  '住民税'],
  [DIR.gensen,       DIR.g02_okane,  '源泉徴収票'],
  [DIR.fuyo,         DIR.g02_okane,  '扶養控除'],
  [DIR.suido,        DIR.g02_okane,  '水道費用_2021年11月〜2025年4月'],
  [DIR.career,       DIR.g03_shigoto,'キャリア'],
  [DIR.rakuten,      DIR.g03_shigoto,'楽天ペイメント'],
  [DIR.farmnote,     DIR.g03_shigoto,'ファームノート関連'],
  [DIR.writing,      DIR.g03_shigoto,'ライティング'],
  [DIR.kuruma,       DIR.g04_kazoku, '車'],
  [DIR.chrome_hozon, DIR.g99_mibunrui,'Chrome から保存'],
  [DIR.plaud,        DIR.g99_mibunrui,'plaud'],
];

// ---------------------------------------------------------------------------
// ファイルの移動  [ファイルID, 移動先, 表示名]
// ---------------------------------------------------------------------------

const FILE_MOVES = [
  // 00_検討初期
  ['1Yfo-2JHOA_8w6IuAPkKVticLkGPMwHpW8xecwVd4aTY', DIR.d00_shoki, '住宅メーカー比較表'],
  ['1cUVK5y8yU0GO7kGw3EOkPt9-nAi_x6wdBPj_T0dku88', DIR.d00_shoki, '仙台居住エリア調査'],

  // 01_土地
  ['1oZc2BKeXkn1k-69CbOsoOC9DZtMHPKsD', DIR.d01_tochi, '水の森3丁目1500万.pdf'],
  ['1jtpB2sLHzWwAYA-Zg9mIC7Sif3DVy8Hd', DIR.d01_tochi, '謄本　水の森.pdf'],
  ['1_PPko8gmcezJOASoRS80u3sPd2DvBC3i', DIR.d01_tochi, '地盤品質証明書.pdf'],
  ['1KYJziZ31VV3nPIDS4TXGMr-CxLYljJn0', DIR.d01_tochi, '地盤解析判定書.pdf'],
  ['1viZT_kJMV1164xrD5l9mVk2x1qjXJyHR', DIR.d01_tochi, '先行土留め支払い.pdf'],

  // 02_資金・ローン・保険
  ['1PLLWurR6hjHOB6NxvMEzOqo1lrhc3Cpd', DIR.d02_shikin, 'フラット35_必要書類一覧.xlsx'],
  ['1sMP3KUD_ylsJkGKp7C4nLOkHETZ9Mp1P', DIR.d02_shikin, '和田様つなぎ確認書_(1).pdf'],
  ['12f_-lZZh-tbG4kcOBxConyq35RZQoGrN', DIR.d02_shikin, '和田様つなぎ確認書_(3).pdf'],
  ['1Zar9Em4wqtSvI8-pjhXxv43_1eZ6iJqg', DIR.d02_shikin, '住宅ローン保険設計_最適化分析レポート.docx'],
  ['1hb1LGqq2hpeVCA3jFdHlETaf6ZuGHhxw', DIR.d02_shikin, '火災保険見積書.pdf'],
  ['1kzSRomZbTgSsgyQBBlsLiJ-AwqFqgeLZ', DIR.d02_shikin, 'パンフレット兼重要事項説明書.pdf'],
  // 直下SBI新生銀行 → 銀行審査書類/SBI新生銀行 へ統合
  ['1SrloIKES9pcCU70h1nXV7FTDWMnV-dOr', DIR.sbi_in_ginko, 'SBI団信.pdf'],
  ['1Nce8LwCVWEHs-2GAnky9lBO-K346UBF6', DIR.sbi_in_ginko, 'SBI団信　申込書.pdf'],
  ['1E4xlxg4WEzfZZTvbJoHwJUa3Byf-ITnD', DIR.sbi_in_ginko, 'SBI団信　健康診断書.pdf'],

  // 03_契約・重要書類
  ['1MYef9cPZ00BlfWnozMgL215LgBSalH-t', DIR.d03_keiyaku, '①契約時　建物見積.pdf'],
  ['1AkISPD81UTJYJ3NOHXEEkNADvpnbnPny', DIR.d03_keiyaku, '重説（水の森①）.pdf'],

  // 04_図面
  ['1fRnFZvuP1Q7-S5o8N2SHvMumqU1dDgn1', DIR.d04_zumen, '和田様邸_各階平面図_立面図.pdf'],
  ['1wP40CjoOeZ_d9yhX2HVt0LDvKj9NdRTe', DIR.d04_zumen, '0619展開図.pdf'],
  ['1k3v7wV98hQtXX2_ljKDziA6pGRueSXNV', DIR.d04_zumen, '確認申請図1223.pdf'],
  ['11mGkxpZbpOIae6fbcrVEu6juXa5rdeia', DIR.d04_zumen, '●和田様邸　ご提案プラン-5.pdf'],
  ['1wGf6CxksrGdZ5dGlCF8Zemkz5vG4F6qH', DIR.d04_zumen, 'presenboard.pdf'],
  ['1NtcWOOoICjOUO5U4_-YKyo2VxNmJsdxH', DIR.d04_zumen, 'pers_image.jpg'],

  // 05_内装・仕様
  ['1YItnxIPROS7LmxE1M38Qm3g7LFpT2TpF', DIR.d05_naiso, 'クロス・カーテン　プレゼン資料.pdf'],
  ['1E2bcSKNDWwZ3E3bXL_2nSjCZ_tqVnxMY', DIR.d05_naiso, '④クロス　ご提案プラン.pdf'],
  ['1Ajbgry2kwWhkDYwiaAAglNFyCmxNsn-y', DIR.d05_naiso, '⑤カーテン　ご提案プラン.pdf'],
  ['1zogfuUZ5fxz5uCCB_-8fQkciW8LN0_xw', DIR.d05_naiso, 'ピノアースに変更した箇所.pdf'],
  ['1aYnGJOU14PpkYS_Hyk-oHX0KEn-PHv-c', DIR.d05_naiso, 'キッチン　ツールポケット.pdf'],
  ['1F-UpX7wLmBa6oo7TuZ9LGMWa3Z3xJ4LW', DIR.d05_naiso, 'トイレ収納.pdf'],
  ['1ExetgcIvkpA6jKOvG1OrBpvIEBON3P1t', DIR.d05_naiso, '軒天・物干金物.pdf'],

  // 06_設備・電気
  ['1RyKAUCWiiYuMsAK_SpqOFuBUW-HMHo1V', DIR.d06_setsubi, '照明器具・電気配線　DAIKOプラン⑤.pdf'],
  ['1wymy8MvhIhVxUK8_NuqHq4XcCyWQaF3G', DIR.d06_setsubi, '③照明器具　ご提案プラン.pdf'],
  ['1BnJhvYv-TezG32M9MpovGaVZ7T4Bj-J2', DIR.d06_setsubi, '電気設備SO-STYLE.pdf'],
  ['1ggYA3_KQFdHx22vD2FiQRfXKMnXi_o7T', DIR.d06_setsubi, 'キッチンニッチ　コンセント位置に関しまして.pdf'],

  // 07_外構
  ['1YInjoSXWgBc-hwfRDxxr5ik61ZY5CURA', DIR.d07_gaiko, '外構見積書.pdf'],
  ['1dw7wxaBFLja5hak52t69glPYQRIzusVd', DIR.d07_gaiko, '外構図面.pdf'],
  ['1kwLtdWl1T8gLmAIkSJMAZNAkdGa8X02D', DIR.d07_gaiko, 'ポスト.pdf'],

  // 08_追加変更工事
  ['1H3EiZaou1Jb6CJRWJRmkIbjWA36vFxnZy9OG2Ku5LL8', DIR.d08_tsuika, '契約後の追加・変更見積内容まとめ'],
  ['1w0O13P8jlrSnFqclAxjEJK6SMTJmiLe4', DIR.d08_tsuika, '契約後　追加変更見積まとめ.xls'],
  ['15rguzq0EFtO1WEtxJRW_rjy1lXlVqnvN', DIR.d08_tsuika, '②追加変更見積（ニチハ・ウッドワン）.pdf'],
  ['1xifiF-uRLQ7HuWUKUl8mVs9kDSTFL6P2', DIR.d08_tsuika, '0514　ご契約後追加変更工事(進める内容まとめ).pdf'],
  ['1U3pWK3nYufHfXAZzjGIN2uTPcemHeq4z', DIR.d08_tsuika, '0514　ご契約後追加変更工事(追加変更、検討中内容).pdf'],

  // 09_打合せ記録 / 2025
  ['15k61s2EwufcwDIDi7rl_Hv6_InW2tGEX', DIR.d09_2025, '⑥20251214時点　打合せ資料.pdf'],
  ['1ul0DvVfc2o13by8kVg1FYXi59axqf1yI', DIR.d09_2025, '⑦20251214時点　打合せ資料②.pdf'],
  ['1Umo1HqXZYLDPdxagj2OmGWWcFmfL2Lo4', DIR.d09_2025, '⑧20251214時点　打合せ資料③.pdf'],
  ['1GA7kRrZmM2ZFGNtmJMwUYpKRy8HSk3b3', DIR.d09_2025, '⑨20251221時点　打合せ資料.pdf'],

  // 09_打合せ記録 / 2026
  ['1ylMFmpoJzvf1mRyAe8v2cEZX3pVis85Q', DIR.d09_2026, '大東住宅　和田　様邸⑤_260331.pdf'],
  ['1uxlQUsNvZBNozuF3Pj8g8sUp14Oek70k', DIR.d09_2026, '20260412　打合せ資料.pdf'],
  ['17omGBuN1J5BNPcrEXtELvN0rww757Swn', DIR.d09_2026, '☆0419　打合せ資料.pdf'],
  ['1i6iJtNKFdULNd1Ydi5bhBzT6CorI6CoU', DIR.d09_2026, '0501　まとめ資料.pdf'],
  ['1rUsxwm8eJuoJjaM86Nk_0wrhXykLhazJ', DIR.d09_2026, '☆0507　お打合せ内容資料.pdf'],
  ['1UkIk4ZrlMj8auh7qPFltxeMRbPNDIGKM', DIR.d09_2026, '☆0514　まとめ資料.pdf'],
  ['1JSQfcchEuX90Z8e2Kdf660l7rGolzI30', DIR.d09_2026, '☆0523　打合せ内容.pdf'],

  // 99_写真・現場記録
  ['1rDOqmsaP8PqeydnLeXDB9P6f8Ki7rICg', DIR.d99_shashin, 'IMG_8832.JPG'],
  ['1Scw96_GhyTTflMK3ePUL7bhkV0oOwfE3', DIR.d99_shashin, 'IMG_8849.JPG'],
  ['1AZHNn8AfiISgyu9wfVzObIi3XfWmNQ8a', DIR.d99_shashin, 'IMG_8850.JPG'],
  ['1IxnaksO06tPkwuJSUQV3tmkoof4Fg3JG', DIR.d99_shashin, 'IMG_8851.JPG'],
  ['1KM3lZlO6DA6GEvoBJTE9l9f012-UTWsX', DIR.d99_shashin, 'IMG_7058.JPG'],
  ['1kV389pl2i1p1vzQuJ9BuDgUXNF41KioQ', DIR.d99_shashin, 'IMG_0711.JPG'],
  ['1Ib4PZg2YcAMYls8YQoFwaK1x7PPzpvPo', DIR.d99_shashin, 'IMG_0721.JPG'],
  ['12GVq3r0zJXnyDjUdVWS9cXPjm7rGEIxY', DIR.d99_shashin, 'IMG_0725.JPG'],
  ['1_hj5XfnGCH-FhfRKLN1YjLByhXd6TG-1', DIR.d99_shashin, 'IMG_0726.JPG'],
  ['15WEEETvwhkSNs44fMRLvujtLylNxfmkB', DIR.d99_shashin, 'IMG_0728.JPG'],

  // 住宅から出すもの
  ['1yMYPy2fZgujQJZnued0DiU4GdSVTprY_', DIR.g04_kazoku, 'pdf-EC9745955…_sign.pdf（au／UQ契約書）'],

  // マイドライブ直下の非住宅ファイル
  ['1CSNv5ZHKRICi_bbd692Urp4yalBrKUw046Dl0pV5aPU', DIR.rakuten, 'manoya_rakutenpay_proposal.md'],
  ['17ga7TEJWeE41xq0HTcTPQRqO_PnS3cgoaLs8dIqcsHU', DIR.rakuten, '楽天ペイ_テレアポトークスクリプト_新規開拓編'],
  ['1MM5GbnO1E6y98EFVVPnUMPEgCTl817U0', DIR.rakuten, '労働条件通知書.pdf（ショートカット）'],
  ['1aV_yetJHTJ3KX8W55M0NI4Ctef9xT5cnSXWT-OBIMGo', DIR.yosan, 'README.md（家計管理アプリ説明書）'],
  ['1PyCiI263G-ukqRQYNNmFNt4hl56QUZNG', DIR.yosan, 'package.json'],
  ['1K_jpVeuyltaymGRut-GxVmh23nFEv44lw1CD8SynGhc', DIR.kazoku_sub, 'つぐみの誕生日ケーキ会議'],
  ['1hBPSkqgFoHkg4KjyRTTYN70RPeIr7_Ae', DIR.ongaku_sub, '高校三年の教室で.mp3'],

  // 用途不明の3件 → 99_未分類（あとで中身を見て振り分け）
  ['1I7ShRIPmtVbcQAertnqj_407Puy4CIkRYnyIBc83AA4', DIR.g99_mibunrui, '送り状（用途不明）'],
  ['14pDKOfremzw6U0e83_mUjeONgoyJQJoy', DIR.g99_mibunrui, 'IMG_7904.JPG（内容不明）'],
  ['18qKfyvhcLbSeXXOTZnZaxDOBFBxnmUKJ', DIR.g99_mibunrui, 'IMG_2240.HEIC（内容不明）'],

  // 「Chrome から保存」から取り出すもの
  ['1C86vC4bDmNd9XbFp8MKxsJccd--TSVAT', DIR.g03_shigoto, 'GA05人事［RP　和田　賢一郎］.pdf'],
  ['18hSsdZKMeeKsV_SYa-dedrqyxp8nePqw', DIR.g02_okane,  '125-和田様-支給決定通知-31.pdf'],
];

// ---------------------------------------------------------------------------
// ファイルのリネーム  [ファイルID, 新しい名前]
// 日付が元の名前から確実に読み取れるものだけを対象にしています。
// ---------------------------------------------------------------------------

const FILE_RENAMES = [
  ['1kzSRomZbTgSsgyQBBlsLiJ-AwqFqgeLZ', '火災保険_パンフレット兼重要事項説明書.pdf'],
  ['1yMYPy2fZgujQJZnued0DiU4GdSVTprY_', 'UQ_契約変更申込書_20260531.pdf'],
  ['1w0O13P8jlrSnFqclAxjEJK6SMTJmiLe4', '契約後　追加変更見積まとめ_旧.xls'],
  ['1dw7wxaBFLja5hak52t69glPYQRIzusVd', '20260530_外構図面.pdf'],
  ['15k61s2EwufcwDIDi7rl_Hv6_InW2tGEX', '20251214_⑥打合せ資料.pdf'],
  ['1ul0DvVfc2o13by8kVg1FYXi59axqf1yI', '20251214_⑦打合せ資料②.pdf'],
  ['1Umo1HqXZYLDPdxagj2OmGWWcFmfL2Lo4', '20251214_⑧打合せ資料③.pdf'],
  ['1GA7kRrZmM2ZFGNtmJMwUYpKRy8HSk3b3', '20251221_⑨打合せ資料.pdf'],
];

// ---------------------------------------------------------------------------
// 中身を出し終えたあとに空なら捨てるフォルダ
// ---------------------------------------------------------------------------

const TRASH_IF_EMPTY = [
  [DIR.uchiawase_old, '打ち合わせ資料（図面・見積等）'],
  [DIR.jusetsu_old,   '重要事項説明書等'],
  [DIR.genkan_door,   '玄関ドア'],
  [DIR.sbi_root,      'SBI新生銀行（マイドライブ直下の重複）'],
];

// ---------------------------------------------------------------------------
// 本体
// ---------------------------------------------------------------------------

function organizeDrive() {
  const log = [];
  const counts = { ok: 0, skip: 0, fail: 0 };

  const say = (mark, msg) => {
    log.push(mark + ' ' + msg);
    if (mark === '✓') counts.ok++;
    else if (mark === '−') counts.skip++;
    else counts.fail++;
  };

  log.push(DRY_RUN ? '=== DRY RUN（変更しません）===' : '=== 実行 ===');

  // 1. フォルダのリネーム
  log.push('\n--- フォルダのリネーム ---');
  FOLDER_RENAMES.forEach(([id, newName]) => {
    try {
      const folder = DriveApp.getFolderById(id);
      const old = folder.getName();
      if (old === newName) { say('−', `${newName}（すでにその名前）`); return; }
      if (!DRY_RUN) folder.setName(newName);
      say('✓', `${old} → ${newName}`);
    } catch (e) {
      say('✗', `リネーム失敗 ${id}: ${e.message}`);
    }
  });

  // 2. フォルダの移動
  log.push('\n--- フォルダの移動 ---');
  FOLDER_MOVES.forEach(([id, destId, label]) => {
    try {
      const folder = DriveApp.getFolderById(id);
      const dest = DriveApp.getFolderById(destId);
      if (!DRY_RUN) folder.moveTo(dest);
      say('✓', `${label} → ${dest.getName()}`);
    } catch (e) {
      say('✗', `移動失敗 ${label}: ${e.message}`);
    }
  });

  // 3. ファイルの移動
  log.push('\n--- ファイルの移動 ---');
  FILE_MOVES.forEach(([id, destId, label]) => {
    try {
      const file = DriveApp.getFileById(id);
      const dest = DriveApp.getFolderById(destId);
      if (!DRY_RUN) file.moveTo(dest);
      say('✓', `${label} → ${dest.getName()}`);
    } catch (e) {
      say('✗', `移動失敗 ${label}: ${e.message}`);
    }
  });

  // 4. 「Chrome から保存」の中の音声ファイルを 音楽 へ
  log.push('\n--- Chrome から保存 の音声ファイル ---');
  try {
    const src = DriveApp.getFolderById(DIR.chrome_hozon);
    const ongaku = DriveApp.getFolderById(DIR.ongaku_sub);
    const it = src.getFiles();
    let n = 0;
    while (it.hasNext()) {
      const f = it.next();
      if (f.getMimeType().indexOf('audio/') === 0) {
        if (!DRY_RUN) f.moveTo(ongaku);
        say('✓', `${f.getName()} → 音楽`);
        n++;
      }
    }
    if (n === 0) log.push('  （対象なし）');
  } catch (e) {
    say('✗', `Chrome から保存 の処理に失敗: ${e.message}`);
  }

  // 5. ファイルのリネーム
  log.push('\n--- ファイルのリネーム ---');
  FILE_RENAMES.forEach(([id, newName]) => {
    try {
      const file = DriveApp.getFileById(id);
      const old = file.getName();
      if (old === newName) { say('−', `${newName}（すでにその名前）`); return; }
      if (!DRY_RUN) file.setName(newName);
      say('✓', `${old} → ${newName}`);
    } catch (e) {
      say('✗', `リネーム失敗 ${id}: ${e.message}`);
    }
  });

  // 6. 空になったフォルダをゴミ箱へ
  log.push('\n--- 空フォルダの片付け ---');
  TRASH_IF_EMPTY.forEach(([id, label]) => {
    try {
      const folder = DriveApp.getFolderById(id);
      if (folder.getFiles().hasNext() || folder.getFolders().hasNext()) {
        say('−', `${label} は空でないので残しました`);
        return;
      }
      if (!DRY_RUN) folder.setTrashed(true);
      say('✓', `${label} をゴミ箱へ`);
    } catch (e) {
      say('✗', `削除失敗 ${label}: ${e.message}`);
    }
  });

  // 7. 仕上げの確認
  log.push('\n--- 仕上げ確認 ---');
  try {
    const jutaku = DriveApp.getFolderById(DIR.jutaku);
    const leftovers = [];
    const it = jutaku.getFiles();
    while (it.hasNext()) leftovers.push(it.next().getName());
    if (leftovers.length === 0) {
      log.push('✓ ' + jutaku.getName() + ' の直下にファイルは残っていません');
    } else {
      log.push('△ ' + jutaku.getName() + ' の直下に ' + leftovers.length + ' 件残っています:');
      leftovers.forEach(n => log.push('    ・' + n));
    }
  } catch (e) {
    log.push('✗ 確認に失敗: ' + e.message);
  }

  log.push(`\n=== 完了: 成功 ${counts.ok} / スキップ ${counts.skip} / 失敗 ${counts.fail} ===`);
  const out = log.join('\n');
  Logger.log(out);
  return out;
}

/** 変更せずに内容だけ確認したいとき用。こちらを実行すると何も変更されません。 */
function dryRun() {
  const saved = DRY_RUN;
  DRY_RUN = true;
  try {
    return organizeDrive();
  } finally {
    DRY_RUN = saved;
  }
}
