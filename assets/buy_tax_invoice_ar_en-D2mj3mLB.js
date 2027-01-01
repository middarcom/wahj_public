const i=`<article class="pi-sheet" dir="rtl" lang="ar">
  <style>
    .pi-sheet { padding: 24px; background: #fff; color: #162c42; font: 13px/1.55 Tahoma, Arial, sans-serif; }
    .pi-sheet *, .pi-sheet *::before, .pi-sheet *::after { box-sizing: border-box; }
    .pi-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; padding-bottom: 14px; border-bottom: 2px solid #142d46; }
    .pi-title { margin: 0; font-size: 27px; line-height: 1.25; }
    .pi-subtitle { color: #41586c; font-size: 12px; }
    .pi-id { display: block; margin-top: 5px; color: #086b72; font-size: 16px; font-weight: 700; }
    .pi-brand { text-align: left; }
    .pi-logo { display: block; margin: 0 0 5px auto; max-width: 105px; max-height: 48px; object-fit: contain; }
    .pi-brand strong { font-size: 15px; }
    .pi-muted { color: #475d71; }
    .pi-header img[src=""], .pi-value:empty, .pi-meta > div:has(.pi-value:empty) { display: none; }
    .pi-info { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 14px 0; }
    .pi-card { min-width: 0; background: #f5f8fb; border: 1px solid #d6e0ea; border-radius: 6px; padding: 8px 11px; }
    .pi-card h2 { margin: 0 0 4px; font-size: 13px; }
    .pi-sheet small { display: block; font: 10px/1.35 Arial, sans-serif; }
    .pi-card small, .pi-totals small { color: #475d71; }
    .pi-supplier { font-weight: 700; overflow-wrap: anywhere; }
    .pi-meta { margin: 0; }
    .pi-meta > div { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding: 3px 0; }
    .pi-meta > div + div { border-top: 1px solid #dce5ee; }
    .pi-meta dt, .pi-meta dd { margin: 0; overflow-wrap: anywhere; }
    .pi-meta dd { font-weight: 700; }
    .pi-items, .pi-totals { border-collapse: collapse; }
    .pi-items { width: 100%; table-layout: fixed; font-size: 11px; }
    .pi-items th, .pi-items td { padding: 7px 6px; text-align: right; vertical-align: top; border: 1px solid #d6e0ea; }
    .pi-items thead th { background: #142d46; border-color: #304b63; color: #fff; }
    .pi-items thead small { color: #e0ebf5; }
    .pi-items tbody tr:nth-child(even) { background: #f5f8fb; }
    .pi-item-name { overflow-wrap: anywhere; font-weight: 700; }
    .pi-item-en { display: block; overflow-wrap: anywhere; text-align: right; color: #475d71; font-size: 10px; }
    .pi-money { font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
    .pi-items .pi-quantity { text-align: center; }
    .pi-totals { width: 52%; min-width: min(100%, 280px); margin: 13px auto 0 0; }
    .pi-totals th, .pi-totals td { border: 1px solid #d6e0ea; text-align: right; padding: 5px 9px; }
    .pi-totals th { font-weight: 400; }
    .pi-totals td { width: 36%; font-weight: 700; }
    .pi-totals .pi-grand > * { background: #e8f2f3; border-top: 2px solid #086b72; font-size: 14px; font-weight: 700; }
    @media print {
      .pi-sheet { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .pi-header, .pi-info, .pi-items tr, .pi-totals { break-inside: avoid; }
      .pi-items thead { display: table-header-group; }
    }
  </style>

  <header class="pi-header">
    <div>
      <h1 class="pi-title">{%invoice_title%}</h1>
      <div class="pi-subtitle" lang="en">Purchase Invoice</div>
      <bdi class="pi-id pi-value">{%invoice_number%}</bdi>
    </div>
    <div class="pi-brand">
      <img class="pi-logo" src="{%logo%}" alt="" />
      <strong class="pi-value">{%company_name%}</strong>
      <div class="pi-muted pi-value">{%company_address%}</div>
    </div>
  </header>

  <div class="pi-info">
    <section class="pi-card">
      <h2>المورد <small lang="en">Supplier</small></h2>
      <div class="pi-supplier pi-value">{%client_name%}</div>
      <div class="pi-muted pi-value">{%client_address%}</div>
    </section>
    <section class="pi-card" aria-label="بيانات الفاتورة">
      <dl class="pi-meta">
        <div><dt>تاريخ الفاتورة</dt><dd><bdi class="pi-value">{%invoice_date%}</bdi></dd></div>
        <div><dt>رقم فاتورة المورد</dt><dd><bdi class="pi-value">{%purchase_invoice_supplier_reference%}</bdi></dd></div>
        <div><dt>المرجع</dt><dd><bdi class="pi-value">{%purchase_invoice_reference%}</bdi></dd></div>
        <div><dt>العملة</dt><dd><bdi class="pi-value">{%currency_code%}</bdi></dd></div>
      </dl>
    </section>
  </div>

  <table class="pi-items" aria-label="أصناف فاتورة المشتريات">
    <colgroup>
      <col style="width: 30%;" /><col style="width: 8%;" /><col style="width: 12%;" />
      <col style="width: 10%;" /><col style="width: 10%;" /><col style="width: 14%;" /><col style="width: 16%;" />
    </colgroup>
    <thead>
      <tr>
        <th scope="col">الصنف <small lang="en">Item</small></th>
        <th scope="col" class="pi-quantity">الكمية <small lang="en">Qty</small></th>
        <th scope="col">سعر الوحدة <small lang="en">Unit price</small></th>
        <th scope="col">الخصم <small lang="en">Discount</small></th>
        <th scope="col">النسبة <small lang="en">Tax rate</small></th>
        <th scope="col">الضريبة <small lang="en">Tax</small></th>
        <th scope="col">الإجمالي <small lang="en">Line total</small></th>
      </tr>
    </thead>
    <tbody>
      {% for item in items %}
      <tr>
        <td><div class="pi-item-name">{% item.description %}</div><bdi lang="en" class="pi-item-en pi-value">{% item.descriptionE %}</bdi></td>
        <td class="pi-quantity"><bdi>{% item.quantity %}</bdi></td>
        <td class="pi-money"><bdi>{% item.rate %}</bdi></td>
        <td class="pi-money"><bdi>{% item.discount %}</bdi></td>
        <td class="pi-money"><bdi dir="ltr">{% item.tax_rate %}%</bdi></td>
        <td class="pi-money"><bdi>{% item.tax_value %}</bdi></td>
        <td class="pi-money"><strong><bdi>{% item.amount %}</bdi></strong></td>
      </tr>
      {% endfor %}
    </tbody>
  </table>

  <table class="pi-totals" aria-label="إجماليات الفاتورة">
    <tbody>
      <tr><th scope="row">المجموع الفرعي <small lang="en">Subtotal</small></th><td class="pi-money"><bdi>{%subtotal%}</bdi></td></tr>
      <tr><th scope="row">إجمالي الخصم <small lang="en">Discount</small></th><td class="pi-money"><bdi>{%total_discount%}</bdi></td></tr>
      <tr><th scope="row">إجمالي الضريبة <small lang="en">Tax</small></th><td class="pi-money"><bdi>{%total_tax%}</bdi></td></tr>
      <tr class="pi-grand"><th scope="row">الإجمالي شامل الضريبة <small lang="en">Grand total</small></th><td class="pi-money"><bdi>{%total_amount%}</bdi></td></tr>
    </tbody>
  </table>
</article>
`;export{i as default};
