const t=`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>إذن مخزني</title>
  <style>
    body { font: 11pt/1.6 Arial, sans-serif; }
    .page { padding: 12mm; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #112f4c; padding-bottom: 5mm; }
    header img { max-width: 35mm; max-height: 18mm; object-fit: contain; }
    h1 { margin: 0; font-size: 18pt; color: #112f4c; }
    .meta { margin: 5mm 0; }
    .meta p { margin: 2mm 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ccd7e5; padding: 2mm; text-align: start; }
    th { background: #eaf0f7; }
    tr { break-inside: avoid; }
    .number { width: 1%; white-space: nowrap; }
    .quantity { text-align: right; font-variant-numeric: tabular-nums; }
  </style>
</head>
<body>
  <main class="page">
    <header>
      <div><h1>إذن مخزني</h1><div>{%company_name%}</div></div>
      <img src="{%logo%}" alt="">
    </header>
    <div class="meta">
      <p><strong>رقم الإذن</strong> · <bdi dir="ltr">{%voucher_number%}</bdi></p>
      <p><strong>التاريخ</strong> · <bdi dir="ltr">{%voucher_date%}</bdi></p>
      <p><strong>المخزن</strong> · {%warehouse_name%}</p>
      <p>{%voucher_note%}</p>
    </div>
    <section>
      <table>
        <thead><tr><th class="number">م</th><th>الصنف</th><th>الرمز</th><th>الوحدة</th><th class="quantity">الكمية</th></tr></thead>
        <tbody>
          {% for item in items %}
          <tr><td>{% item.index %}</td><td>{% item.name %}</td><td><bdi>{% item.code %}</bdi></td><td>{% item.unit %}</td><td class="quantity"><bdi dir="ltr">{% item.quantity %}</bdi></td></tr>
          {% endfor %}
        </tbody>
      </table>
    </section>
  </main>
</body>
</html>
`;export{t as default};
