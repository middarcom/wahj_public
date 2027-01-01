const t=`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>{%stock_voucher_title%}</title>
  <style>
    .stock-voucher { padding: 9mm; color: #15283b; font: 14px/1.6 Tahoma, Arial, sans-serif; }
    .stock-voucher header { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding-bottom: 14px; border-bottom: 2px solid #142d46; }
    .stock-voucher h1 { margin: 0; font-size: 26px; line-height: 1.35; }
    .stock-voucher .voucher-number { display: block; margin-top: 4px; color: #086b72; font-size: 18px; font-weight: 700; }
    .stock-voucher .company { flex: 0 0 auto; text-align: left; }
    .stock-voucher .company img { display: block; margin-inline-start: auto; max-width: 32mm; max-height: 16mm; object-fit: contain; }
    .stock-voucher .company img[src=""], .stock-voucher .company strong:empty, .stock-voucher .note:has(.note-text:empty) { display: none; }
    .stock-voucher .meta { display: flex; flex-wrap: wrap; gap: 10px; margin: 16px 0; }
    .stock-voucher .meta > div { flex: 1 1 135px; padding: 8px 12px; background: #f5f8fb; border: 1px solid #d6e0ea; border-radius: 5px; }
    .stock-voucher dt, .stock-voucher .note strong { color: #41576b; font-size: 12px; font-weight: 700; }
    .stock-voucher dd { margin: 2px 0 0; font-weight: 700; }
    .stock-voucher .note { margin: 0 0 16px; padding: 8px 12px; border-inline-start: 3px solid #086b72; background: #f1f7f8; }
    .stock-voucher .note-text { white-space: pre-wrap; overflow-wrap: anywhere; }
    .stock-voucher table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .stock-voucher th, .stock-voucher td { border: 1px solid #d6e0ea; padding: 9px 10px; text-align: start; overflow-wrap: anywhere; }
    .stock-voucher thead th { color: #fff; background: #142d46; border-color: #314a61; }
    .stock-voucher tbody tr:nth-child(even) { background: #f5f8fb; }
    .stock-voucher .center { text-align: center; font-variant-numeric: tabular-nums; }
    .stock-voucher td.quantity { font-weight: 700; background: #edf6f6; }
    .stock-voucher .totals { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 12px; }
    .stock-voucher .total-card { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 13px; border: 1px solid #d6e0ea; border-radius: 5px; background: #f5f8fb; }
    .stock-voucher .total-card strong { color: #142d46; font-size: 16px; font-variant-numeric: tabular-nums; }
    .stock-voucher .signatures { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 30mm; }
    .stock-voucher .signature { min-height: 20mm; padding: 0 5px; border-top: 1px solid #64748b; text-align: center; color: #263b50; font-weight: 700; }
    .stock-voucher .signature span { display: block; padding-top: 5px; }
    @media print {
      .stock-voucher { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
      .stock-voucher header, .stock-voucher .meta, .stock-voucher .note, .stock-voucher tr, .stock-voucher .totals, .stock-voucher .signatures { break-inside: avoid; }
      .stock-voucher thead { display: table-header-group; }
    }
    @media (max-width: 520px) {
      .stock-voucher .totals, .stock-voucher .signatures { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <main class="stock-voucher" dir="rtl" lang="ar">
    <header>
      <div>
        <h1>{%stock_voucher_title%}</h1>
        <bdi class="voucher-number" dir="ltr">{%voucher_number%}</bdi>
      </div>
      <div class="company">
        <img src="{%logo%}" alt="">
        <strong>{%company_name%}</strong>
      </div>
    </header>
    <dl class="meta">
      <div><dt>التاريخ</dt><dd><bdi dir="ltr">{%voucher_date%}</bdi></dd></div>
      <div><dt>المخزن</dt><dd>{%warehouse_name%}</dd></div>
    </dl>
    <div class="note">
      <strong>ملاحظة</strong>
      <div class="note-text">{%voucher_note%}</div>
    </div>
    <section>
      <table aria-label="أصناف الإذن المخزني">
        <colgroup>
          <col style="width: 7%">
          <col style="width: 43%">
          <col style="width: 18%">
          <col style="width: 17%">
          <col style="width: 15%">
        </colgroup>
        <thead>
          <tr>
            <th scope="col" class="center">م</th>
            <th scope="col">الصنف</th>
            <th scope="col" class="center">الرمز</th>
            <th scope="col" class="center">الوحدة</th>
            <th scope="col" class="center">الكمية</th>
          </tr>
        </thead>
        <tbody>
          {% for item in items %}
          <tr>
            <td class="center">{% item.index %}</td>
            <td><bdi>{% item.name %}</bdi></td>
            <td class="center"><bdi>{% item.code %}</bdi></td>
            <td class="center"><bdi>{% item.unit %}</bdi></td>
            <td class="center quantity"><bdi dir="ltr">{% item.quantity %}</bdi></td>
          </tr>
          {% endfor %}
        </tbody>
      </table>
    </section>
    <section class="totals" aria-label="الإجماليات">
      <div class="total-card"><span>عدد الأصناف</span><strong><bdi dir="ltr">{%item_count%}</bdi></strong></div>
      <div class="total-card"><span>إجمالي الكمية</span><strong><bdi dir="ltr">{%total_quantity%}</bdi></strong></div>
    </section>
    <section class="signatures" aria-label="التواقيع">
      <div class="signature"><span>أمين المخزن</span></div>
      <div class="signature"><span>المستلم</span></div>
      <div class="signature"><span>المحاسب</span></div>
    </section>
  </main>
</body>
</html>
`;export{t as default};
