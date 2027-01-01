const e=`<div class="je-sheet" dir="rtl" lang="ar">
  <style>
    .je-sheet { background: #fff; color: #15283b; padding: 24px; font: 13px/1.55 Tahoma, Arial, sans-serif; }
    .je-header { display: flex; justify-content: space-between; align-items: start; gap: 20px; padding-bottom: 15px; border-bottom: 2px solid #142d46; }
    .je-title { margin: 0; font-size: 26px; line-height: 1.25; }
    .je-number { display: block; margin-top: 4px; color: #086b72; font-size: 17px; font-weight: 700; }
    .je-company { text-align: left; color: #42566a; }
    .je-company strong { display: block; font-size: 14px; color: #15283b; }
    .je-logo { display: block; margin-inline-start: auto; max-width: 104px; max-height: 48px; object-fit: contain; margin-bottom: 6px; }
    .je-company img[src=""], .je-company > :empty, .je-meta > div:has(.je-value:empty), .je-note:has(.je-value:empty) { display: none; }
    .je-meta { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0; }
    .je-meta > div { flex: 1 1 120px; border: 1px solid #d6e0ea; border-radius: 5px; padding: 6px 10px; background: #f5f8fb; }
    .je-meta dt, .je-note strong { font-size: 11px; font-weight: 700; color: #41576b; }
    .je-meta dd { margin: 2px 0 0; font-weight: 700; overflow-wrap: anywhere; }
    .je-note { margin: 0 0 12px; padding: 7px 11px; border-inline-start: 3px solid #0a727a; background: #f1f7f8; overflow-wrap: anywhere; }
    .je-note strong { display: block; }
    .je-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 12px; }
    .je-table th, .je-table td { border: 1px solid #d6e0ea; padding: 8px 9px; text-align: right; vertical-align: top; overflow-wrap: anywhere; }
    .je-table thead th { background: #142d46; border-color: #314a61; color: #fff; }
    .je-table tbody tr:nth-child(even) { background: #f5f8fb; }
    .je-table tbody tr.shift-phase-start > td { border-top: 2px dashed #63788b; }
    .je-table .je-description { white-space: pre-line; }
    .je-table .je-amount { font-variant-numeric: tabular-nums; white-space: nowrap; }
    .je-table td.je-amount > bdi:empty::before { content: "—"; color: #667b8e; }
    .je-table tfoot th { background: #e8f2f3; border-top: 2px solid #086b72; font-size: 13px; font-weight: 700; }
    .je-signatures { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28mm; margin: 28mm 10mm 0; }
    .je-signature { min-height: 18mm; border-top: 1px solid #64748b; text-align: center; color: #263b50; font-weight: 700; }
    .je-signature span { display: block; padding-top: 6px; }
    @media print {
      .je-sheet { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
      .je-header, .je-meta, .je-note, .je-table tr, .je-signatures { break-inside: avoid; }
      .je-table thead { display: table-header-group; }
      .je-table tfoot { display: table-row-group; }
    }
    @media (max-width: 520px) {
      .je-signatures { grid-template-columns: 1fr; gap: 18mm; }
    }
  </style>

  <header class="je-header">
    <div>
      <h1 class="je-title">قيد يومية</h1>
      <bdi class="je-number">{%journal_id%}</bdi>
    </div>
    <div class="je-company">
      <img class="je-logo" src="{%logo%}" alt="" />
      <strong>{%business_name%}</strong>
      <div>{%site_bn1%}</div>
      <div>{%site_address1%}</div>
      <div>{%site_city%}</div>
    </div>
  </header>

  <dl class="je-meta">
    <div><dt>تاريخ القيد</dt><dd><bdi class="je-value">{%journal_date%}</bdi></dd></div>
    <div><dt>نوع القيد</dt><dd><bdi class="je-value">{%journal_type_name%}</bdi></dd></div>
    <div><dt>رقم المصدر</dt><dd><bdi class="je-value">{%journal_source_number%}</bdi></dd></div>
    <div><dt>المرجع</dt><dd><bdi class="je-value">{%journal_reference%}</bdi></dd></div>
    <div><dt>العملة</dt><dd><bdi class="je-value">{%journal_currency_code%}</bdi></dd></div>
  </dl>

  <div class="je-note"><strong>وصف القيد</strong><div class="je-value">{%journal_description%}</div></div>

  <table class="je-table" aria-label="سطور القيد المحاسبي">
    <colgroup>
      <col style="width: 15%;" />
      <col style="width: 26%;" />
      <col style="width: 31%;" />
      <col style="width: 14%;" />
      <col style="width: 14%;" />
    </colgroup>
    <thead>
      <tr>
        <th scope="col">كود الحساب</th>
        <th scope="col">الحساب</th>
        <th scope="col">الوصف</th>
        <th scope="col" class="je-amount">مدين</th>
        <th scope="col" class="je-amount">دائن</th>
      </tr>
    </thead>
    <tbody>
      {% for item in items %}
      <tr class="{% item.phase_class %}">
        <td><bdi>{% item.account_code %}</bdi></td>
        <td>{% item.account_name %}</td>
        <td class="je-description">{% item.description %}</td>
        <td class="je-amount"><bdi dir="ltr">{% item.debit %}</bdi></td>
        <td class="je-amount"><bdi dir="ltr">{% item.credit %}</bdi></td>
      </tr>
      {% endfor %}
    </tbody>
    <tfoot>
      <tr>
        <th scope="row" colspan="3">الإجمالي</th>
        <th class="je-amount"><bdi dir="ltr">{%journal_total_debit%}</bdi></th>
        <th class="je-amount"><bdi dir="ltr">{%journal_total_credit%}</bdi></th>
      </tr>
    </tfoot>
  </table>

  <section class="je-signatures" aria-label="تواقيع القيد">
    <div class="je-signature"><span>مدير المالية</span></div>
    <div class="je-signature"><span>المحاسب</span></div>
  </section>
</div>
`;export{e as default};
