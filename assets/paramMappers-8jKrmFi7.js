const n=`import { moneyFormatter } from 'src/utils/moneyDisplay';
import { journalPrintLines } from 'src/utils/orderJournalLines';
import { fetchNameById } from 'src/utils/fetchUtils';
// Central mapping from backend resource fields to HTML template params per doc type
// Each docType contains key-value pairs where:
// - value is a string: copy data[value]
// - value is a function: compute param from full data
// Start simple; extend as needed

import {
  resolveCompanyLogoUrl,
  getCompanyInfo,
  spellAmount,
  spellAmountAr,
  spellAmountEn,
  formatAmount,
  formatDate,
  getClientOrVendorName,
  getTreasuryName,
  buildNoteText,
  calculateTotals,
  formatInvoiceItems,
  getDefaultSiteInfo,
  getCurrencyProfile,
  getDefaultVatRate,
  generateZATCAQRCode,
  generateStickyFooterHTML
} from './mappersUtils.js';
import { resolveLine, sumInvoice, documentDiscount } from '../../views/application/invoices/Edit/lineMoney';

const formatSessionDate = (value) => {
  if (!value) return '';
  const date = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-GB', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    numberingSystem: 'latn'

  });
};

const signClass = (value) => {
  const num = Number(value) || 0;
  if (num > 0) return 'pos';
  if (num < 0) return 'neg';
  return 'zero';
};

const formatSessionAmount = (data, value) => {
  const currency = getCurrencyProfile(data).code;
  const decimals = new Intl.NumberFormat('en-US', { style: 'currency', currency, numberingSystem: 'latn' }).resolvedOptions().maximumFractionDigits;
  return formatAmount(value, decimals);
};
const sessionField = (data, flat, section, nested) => data?.[flat] ?? data?.[section]?.[nested] ?? '';
const netSessionCash = (data, amount) => {
  if (amount == null || amount === '') return '—';
  return formatSessionAmount(data, Number(amount) - Number(data?.cash?.opening_float ?? data?.CashairSopen ?? 0));
};
const sessionCashDifference = (data) => data?.cashDifference ?? (
  data?.cash?.reported_cash != null && data?.cash?.expected_cash != null
    ? Number(data.cash.reported_cash) - Number(data.cash.expected_cash)
    : undefined
);

const currencyCode = (data, user) => getCurrencyProfile(data, user).code;
const currencySymbol = (data, user) => getCurrencyProfile(data, user).symbol;
const currencyNameAr = (data, user) => getCurrencyProfile(data, user).nameAr;
const currencyNameEn = (data, user) => getCurrencyProfile(data, user).nameEn;
const vatRate = (data, user) => getDefaultVatRate(data?.data || data || {}, user);
const formatDocumentAmount = (value, data, user) => (
  formatAmount(value, getCurrencyProfile(data?.data || data || {}, user).decimals)
);

const paymentVoucherFields = ({ titleAr, titleEn, partyAr, partyEn, partyName }) => ({
  voucher_title_ar: () => titleAr,
  voucher_title_en: () => titleEn,
  voucher_party_label_ar: () => partyAr,
  voucher_party_label_en: () => partyEn,
  expense_id: (data) => data?.Number || data?.PaymentNumber || data?.PaymentID || data?.id || data?.ID || '',
  amount: (data, user) => formatDocumentAmount(data?.Amount ?? data?.amount ?? data?.Total ?? 0, data, user),
  date: (data) => formatDate(data?.PayDate || data?.date || data?.CreatedDate),
  client_bussiness_name_or_journal_name: (data) => partyName(data),
  spelled_amount: (data, user) => spellAmount(data?.Amount ?? data?.amount ?? data?.Total ?? 0, 'ar', currencyCode(data, user)),
  currency_code: (data, user) => currencyCode(data, user),
  currency_symbol: (data, user) => currencySymbol(data, user),
  reference: (data) => data?.Reference || data?.reference || '',
  treasury: (data) => getTreasuryName(data),
  note: (data) => data?.Notes || data?.notes || data?.Comment || data?.comment || data?.note || ''
});

export const PRINTABLE_PARAM_MAPPERS = {
  store_voucher: {
    stock_voucher_title: (data) => Number(data.SOrder_Type) === 13
      ? 'إذن صرف مردودات المشتريات'
      : 'إذن مخزني',
    voucher_number: (data) => data.Number ?? data.SOrderID ?? '',
    voucher_date: (data) => String(data.Time || data.order_date || data.CreatedDate || '').slice(0, 10),
    warehouse_name: (data) => data.storeName || data.StoreName || data.store || '',
    voucher_note: (data) => data.Comment || data.note || '',
    items: (data) => (data.order_entries || []).map((row, index) => ({
      index: index + 1,
      name: row.name || row.NameE || row.ItemID,
      code: row.ItemLookupCode || row.BarCodeNo || row.ItemID,
      unit: row.EntityName || row.EntityNameE || row.PackagingType || '—',
      quantity: row.QuantityOnOrder ?? '—',
    })),
    item_count: (data) => (data.order_entries || []).length,
    total_quantity: (data) => {
      const total = (data.order_entries || []).reduce((sum, row) => {
        const quantity = Number(row.QuantityOnOrder);
        return sum + (Number.isFinite(quantity) ? quantity : 0);
      }, 0);
      return new Intl.NumberFormat('en', { maximumFractionDigits: 3 }).format(total);
    },
  },
  period_close: {
    report_content: (data) => {
      const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
      const amount = (value) => moneyFormatter().format(Number(value || 0));
      const date = (value) => value ? String(value).slice(0, 10) : '';
      const warehousePermit = (row) => {
        const raw = row.WarehousePermitNumber || row.SOrderNumber || row.StorePermitNumber || '';
        const text = String(raw);
        const pairs = [...text.matchAll(/\\([^,]+,\\s*([^\\)]+)\\)/g)].map((match) => match[1].trim());
        return pairs.length ? pairs.join(', ') : text || '—';
      };
      const safes = Array.isArray(data?.safeClosures) ? data.safeClosures : [];
      const sand = Array.isArray(data?.closeSand) ? data.closeSand : (Array.isArray(data?.sand) ? data.sand : []);
      const orders = Array.isArray(data?.orders) ? data.orders : [];
      const sessions = Array.isArray(data?.posSessions) ? data.posSessions : [];
      // Invoice totals already include VAT and reflect discounts. POS sessions cover the same sales.
      const micros = (value) => Math.round(Number(value || 0) * 1e6);
      const salesOrders = orders.filter((row) => [23, 24].includes(Number(row.Order_Type)));
      const netSales = (salesOrders.length
        ? salesOrders.reduce((sum, row) => sum + (Number(row.Order_Type) === 23 ? 1 : -1) * micros(row.Total), 0)
        : sessions.reduce((sum, row) => sum + micros(row.salesTotal ?? row.CashairStotal)
          - micros(row.returnTotal ?? row.CashairRStotal ?? row.CashairRFUN), 0)) / 1e6;
      const expandedSand = sand.flatMap((row) => Number(row.SandType) === 5 ? [
        { ...row, printSafe: row.safe, printSafeName: row.safe_Name || row.safe_NameE || row.safe, transferDirection: 'تحويل صادر' },
        { ...row, printSafe: row.safeT, printSafeName: row.safeT_Name || row.safeT_NameE || row.safeT, transferDirection: 'تحويل وارد' }
      ] : [{ ...row, printSafe: row.safe, printSafeName: row.safe_Name || row.safe_NameE || row.safe }]);
      const sortedSand = expandedSand.sort((a, b) => \`\${date(a.date)}|\${a.printSafeName || a.printSafe || ''}|\${a.id || ''}\`.localeCompare(\`\${date(b.date)}|\${b.printSafeName || b.printSafe || ''}|\${b.id || ''}\`, 'ar'));
      const orderRows = (type, title) => orders.filter((row) => Number(row.Order_Type) === type).map((row) => \`<tr><td>\${date(row.order_date || row.date)}</td><td>\${esc(row.Number || row.OrderID)}</td><td>\${esc(row.Name || row.Client_Name || row.SupplierName || '')}</td><td class="num">\${amount(row.Total)}</td><td>\${esc(warehousePermit(row))}</td><td>\${esc(row.qidNumber || '')}</td></tr>\`).join('');
      const orderTable = (title, type) => { const rows = orders.filter((row) => Number(row.Order_Type) === type); const partyLabel = [12, 13].includes(type) ? 'المورد' : 'العميل'; return rows.length ? \`<section class="section"><h2>\${title}</h2><table><thead><tr><th>التاريخ</th><th>رقم الفاتورة</th><th>\${partyLabel}</th><th>المبلغ</th><th>الاذن المخزني</th><th>رقم القيد</th></tr></thead><tbody>\${orderRows(type, title)}</tbody></table></section>\` : ''; };
      const invoiceSummaryRows = [
        [23, 'المبيعات'], [24, 'مردودات المبيعات'], [12, 'المشتريات'], [13, 'مردودات المشتريات']
      ].map(([type, label]) => {
        const rows = orders.filter((row) => Number(row.Order_Type) === type);
        if (!rows.length) return '';
        return \`<tr><td>\${label}</td><td class="num">\${rows.length}</td><td class="num">\${amount(rows.reduce((sum, row) => sum + Number(row.Total || 0), 0))}</td><td class="num">\${amount(rows.reduce((sum, row) => sum + Number(row.vat || 0), 0))}</td></tr>\`;
      }).join('');
       const safeRows = safes.map((safe) => \`<tr><td>\${esc(safe.SafeNameSnapshot || safe.SafeName || safe.SafeID)}</td><td>\${esc(safe.SafeID)}</td><td class="num">\${amount(safe.OpeningBalance)}</td><td class="num">\${amount(safe.DebitTotal)}</td><td class="num">\${amount(safe.CreditTotal)}</td><td class="num strong">\${amount(safe.CalculatedClosingBalance)}</td></tr>\`).join('');
      const safeSection = safes.length ? \`<section class="section"><h2>أرصدة الخزائن والبنوك</h2><table><thead><tr><th>الخزينة / البنك</th><th>رقم</th><th>الرصيد قبل الفترة</th><th>مدين</th><th>دائن</th><th>الرصيد بعد الفترة</th></tr></thead><tbody>\${safeRows}</tbody></table></section>\` : '';
      const invoiceSection = invoiceSummaryRows ? \`<section class="section"><h2>ملخص الفواتير</h2><table><thead><tr><th>نوع الفاتورة</th><th>العدد</th><th>الإجمالي</th><th>الضريبة</th></tr></thead><tbody>\${invoiceSummaryRows}</tbody></table></section>\` : '';
       const sandGroups = [...new Map(sortedSand.map((row) => [String(row.printSafe), row])).values()].map((safe) => {
         const safeRows = sortedSand.filter((row) => String(row.printSafe) === String(safe.printSafe));
       const rows = safeRows.map((row) => \`<tr><td>\${date(row.date)}</td><td>\${esc(row.Number || row.id)}</td><td>\${esc(row.transferDirection || ({ 1: 'سند قبض', 2: 'سند صرف', 3: 'دفع بنكي', 4: 'إيداع بنكي' })[row.SandType] || row.SandType)}</td><td class="num">\${amount(row.amount)}</td><td dir="rtl" style="text-align:right">\${esc(row.sandEDescription || row.sandEAccountNames || '')}</td><td>\${esc(row.qidNumber || '')}</td></tr>\`).join('');
          return \`<section class="section"><h2>\${esc(safe.printSafeName || safe.printSafe)}</h2><table><thead><tr><th>التاريخ</th><th>رقم السند</th><th>نوع السند</th><th>المبلغ</th><th>الوصف</th><th>رقم القيد</th></tr></thead><tbody>\${rows}</tbody></table></section>\`;
      }).join('');
      const sessionRows = sessions.map((row) => \`<tr><td>\${esc(row.CashairSID)}</td><td>\${date(row.CashairSstart)}</td><td>\${date(row.CashairSend)}</td><td class="num">\${amount(row.salesTotal ?? row.CashairStotal)}</td><td class="num">\${amount(row.returnTotal ?? row.CashairRStotal ?? row.CashairRFUN)}</td><td>\${esc(row.qidNumber || '')}</td></tr>\`).join('');
      const sessionSection = sessions.length ? \`<section class="section"><h2>ورديات الكاشير</h2><table><thead><tr><th>وردية الكاشير</th><th>البداية</th><th>النهاية</th><th>المبيعات</th><th>المرتجعات</th><th>رقم القيد</th></tr></thead><tbody>\${sessionRows}</tbody></table></section>\` : '';
      return \`<section class="summary-grid"><div><b>عدد الفواتير</b><strong>\${orders.length}</strong></div><div><b>عدد السندات</b><strong>\${sand.length}</strong></div><div><b>ورديات الكاشير</b><strong>\${sessions.length}</strong></div><div><b>صافي المبيعات</b><strong>\${amount(netSales)}</strong></div></section>
         \${invoiceSection}\${safeSection}\${sandGroups}
        \${orderTable('المبيعات', 23)}\${orderTable('المشتريات', 12)}\${orderTable('مردودات المبيعات', 24)}\${orderTable('مردودات المشتريات', 13)}
        \${sessionSection}\`;
    },
    status_label: (data) => ['1', 'true', 'finalized', 'approved'].includes(String(data?.StatusCode ?? '').toLowerCase()) ? 'معتمد' : 'غير معتمد'
  },
  pos_session_report: {
    CashairSunit: (data) => String(data?.CashairSunit ?? data?.invoice_count ?? data?.sales?.invoice_count ?? ''),
    CashairSunitR: (data) => String(data?.returnInvoiceCount ?? data?.CashairSunitR ?? data?.sales?.return_invoice_count ?? 0),
    CashairSID: (data) => data?.CashairSID || data?.session?.CashairSID || data?.session?.id || '',
    CashairSstore: (data) => data?.branch_name || data?.BranchName || data?.session?.branch_name || data?.session?.branch_name_ar || data?.branch_name_en || data?.BranchNameE || data?.CashairSstore || '',
    CashairScID: (data) => data?.CashairName || data?.cashier_name || data?.session?.cashier_name || data?.CashierName || '',
    CashairSU: (data) => data?.user_name || data?.UserName || data?.session?.user_name || '',
    session_status: (data) => ({ closed: 'مغلقة / Closed', pending_review: 'قيد المراجعة / Pending Review', open: 'نشطة / Active' }[String(data?.session_status || '').toLowerCase()] || data?.session_status || ''),
    CashairSstart: (data) => formatSessionDate(data?.CashairSstart ?? data?.session?.started_at),
    CashairSend: (data) => formatSessionDate(data?.CashairSend ?? data?.session?.ended_at),
    CashairStotal: (data) => formatSessionAmount(data, sessionField(data, 'CashairStotal', 'sales', 'gross_sales')),
    CashairDIS: (data) => formatSessionAmount(data, sessionField(data, 'CashairDIS', 'sales', 'discounts')),
    CashairRChange: (data) => formatSessionAmount(data, data?.CashairNetReturns ?? data?.CashairRChange ?? data?.sales?.returns),
    CashairSubTotal: (data) => formatSessionAmount(data, data?.CashairNetSales ?? data?.net_sales ?? data?.sales?.net_sales ?? data?.CashairSubTotal),
    CashairPostpond: (data) => formatSessionAmount(data, data?.CashairPostpond),
    CashairSopen: (data) => formatSessionAmount(data, data?.CashairSopen ?? data?.cash?.opening_float),
    CashairPAID: (data) => formatSessionAmount(data, sessionField(data, 'CashairPAID', 'cash', 'cash_receipts')),
    CashairRTN: (data) => formatSessionAmount(data, sessionField(data, 'CashairRTN', 'cash', 'payment_vouchers')),
    CashairRCASH: (data) => formatSessionAmount(data, sessionField(data, 'CashairRCASH', 'cash', 'cash_returns')),
    totalCashPayments: (data) => formatSessionAmount(data, Number(data?.CashairRTN || 0) + Number(data?.CashairRCASH || 0)),
    CashairRFUN: (data) => formatSessionAmount(data, data?.CashairRFUN),
    CashairNet: (data) => formatSessionAmount(data, data?.cash?.expected_cash ?? data?.CashairNet),
    expectedNetCash: (data) => netSessionCash(data, data?.cash?.expected_cash ?? data?.CashairNet),
    actualNetCash: (data) => netSessionCash(data, data?.cash?.reported_cash ?? data?.CashairSclose),
    CashairSclose: (data) => formatSessionAmount(data, data?.cash?.reported_cash ?? data?.CashairSclose),
    CashairCARD: (data) => formatSessionAmount(data, data?.card?.expected_card ?? data?.CashairCARD),
    CashairCARDt: (data) => formatSessionAmount(data, data?.card?.reported_card ?? data?.CashairCARDt),
    OtherPayment: (data) => formatSessionAmount(data, data?.OtherPayment),
    paymentMethodDifference: (data) => formatSessionAmount(data, data?.paymentMethodDifference),
    paymentMethodDifferenceClass: (data) => signClass(data?.paymentMethodDifference),
    CashairCARDdiff: (data) => formatSessionAmount(data, data?.CashairCARDdiff),
    CashairCARDdiffClass: (data) => signClass(data?.CashairCARDdiff),
    cashDifference: (data) => formatSessionAmount(data, sessionCashDifference(data)),
    cashDifferenceClass: (data) => signClass(sessionCashDifference(data)),
    CashairSHORT: (data) => formatSessionAmount(data, data?.CashairSHORT),
    CashairSHORTClass: (data) => signClass(data?.CashairSHORT),
    category_sales_html: (data) => (Array.isArray(data?.category_sales) ? data.category_sales : []).map((row) => \`<tr><td class="category-name">\${String(row.name || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))}</td><td class="num">\${formatSessionAmount(data, row.amount)}</td><td class="num">\${formatAmount(row.percentage, 2)}%</td></tr>\`).join(''),
    payment_methods_html: (data) => {
      const raw = data?.payment_methods ?? data?.PaymentMethods ?? data?.PaymentMethodBreakdown ?? data?.payments ?? data?.Payments ?? data?.reported_payment_methods ?? data?.ReportedPaymentMethods ?? [];
      let source = raw;
      if (typeof source === 'string') { try { source = JSON.parse(source); } catch { source = []; } }
      if (!Array.isArray(source) && source && typeof source === 'object') source = Object.entries(source).map(([name, value]) => ({ name, actual: value }));
      if (!Array.isArray(source)) source = [];
      const esc = (value) => String(value).replace(/[&<>\\"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\\"': '&quot;', "'": '&#39;' }[char]));
      const rows = source.map((row) => {
        const name = row?.name ?? row?.Name ?? row?.payment_method_name ?? row?.PaymentMethodName ?? row?.method_name ?? row?.MethodName ?? row?.method ?? row?.Method ?? row?.PaymentMethod ?? row?.payment_method ?? row?.payment_method_id ?? '';
        const amount = row?.actual ?? row?.Actual ?? row?.actual_amount ?? row?.ActualAmount ?? row?.reported_amount ?? row?.ReportedAmount ?? row?.amount ?? row?.Amount ?? row?.total ?? row?.Total ?? row?.expected_amount ?? row?.ExpectedAmount ?? 0;
        return name ? \`<tr><td class="method">\${esc(name)}</td><td>\${esc(formatAmount(amount))}</td></tr>\` : '';
      }).filter(Boolean).join('');
      return rows ? \`<section class="methods-section"><div class="methods-wrap"><div class="methods-head"><div class="en">Other Payment Methods</div><div class="ar">وسائل الدفع الأخرى</div></div><table class="methods-table"><colgroup><col class="name"/><col class="sales"/><col class="actual"/><col class="diff"/></colgroup><thead><tr><th><span class="ar">وسيلة الدفع</span><span class="en">Method</span></th><th><span class="ar">المتوقع</span><span class="en">Expected</span></th><th><span class="ar">الفعلي</span><span class="en">Actual</span></th><th><span class="ar">الفرق</span><span class="en">Difference</span></th></tr></thead><tbody>\${source.map((row) => { const name = row?.name ?? row?.Name ?? row?.payment_method_name ?? row?.PaymentMethodName ?? row?.method_name ?? row?.MethodName ?? row?.method ?? row?.Method ?? row?.PaymentMethod ?? row?.payment_method ?? row?.payment_method_id ?? ''; const expected = Number(row?.expected_amount ?? row?.ExpectedAmount ?? 0); const actual = Number(row?.actual ?? row?.Actual ?? row?.reported_amount ?? row?.ReportedAmount ?? expected); const difference = actual - expected; return name ? \`<tr><td class="method-name">\${esc(name)}</td><td class="num">\${esc(formatAmount(expected))}</td><td class="num">\${esc(formatAmount(actual))}</td><td class="num \${difference > 0 ? 'is-positive' : difference < 0 ? 'is-negative' : 'is-zero'}">\${esc(formatAmount(difference))}</td></tr>\` : ''; }).filter(Boolean).join('')}</tbody></table></div></section>\` : '';
    },
    payment_methods: (data) => {
      const raw = data?.payment_methods ?? data?.PaymentMethods ?? data?.PaymentMethodBreakdown ?? data?.payments ?? data?.Payments ?? data?.reported_payment_methods ?? data?.ReportedPaymentMethods ?? [];
      let source = raw;
      if (typeof source === 'string') { try { source = JSON.parse(source); } catch { source = []; } }
      if (!Array.isArray(source) && source && typeof source === 'object') source = Object.entries(source).map(([name, value]) => ({ name, actual: value }));
      if (!Array.isArray(source)) source = [];
      const rows = source.map((row) => {
        const name = row?.name ?? row?.Name ?? row?.payment_method_name ?? row?.PaymentMethodName ?? row?.method_name ?? row?.MethodName ?? row?.method ?? row?.Method ?? row?.PaymentMethod ?? row?.payment_method ?? row?.payment_method_id ?? '';
        const amount = row?.actual ?? row?.Actual ?? row?.actual_amount ?? row?.ActualAmount ?? row?.reported_amount ?? row?.ReportedAmount ?? row?.amount ?? row?.Amount ?? row?.total ?? row?.Total ?? row?.expected_amount ?? row?.ExpectedAmount ?? 0;
        return { name: String(name), actual: formatAmount(amount) };
      }).filter((row) => row.name);
      return rows;
    },
  },
  // Payments
  client_payment_normal: {
    payment_number: 'Number',
    payment_date: (data) => formatDate(data.PayDate),
    client_name: 'ClientName',
    amount: (data) => formatAmount(data.Amount || data.Total || 0),
    notes: 'Notes',
    // Add missing template parameters
    business_info: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return \`\${companyInfo.business_name}<br/>\${companyInfo.site_address1}<br/>\${companyInfo.site_city}\`;
    },
    client_info: (data) => data.ClientName || '',
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbzwvdGV4dD48L3N2Zz4=',
    'logo-width': () => '100',
    'logo-height': () => '100',
    ...paymentVoucherFields({
      titleAr: 'سند قبض عميل', titleEn: 'Client Receipt Voucher',
      partyAr: 'استلمنا من العميل', partyEn: 'Received from customer',
      partyName: (data) => data?.ClientName || getClientOrVendorName(data)
    })
  },
  client_payment_thermal: {
    payment_number: 'Number',
    payment_date: (data) => formatDate(data.PayDate),
    client_name: 'ClientName',
    amount: (data) => formatAmount(data.Amount || data.Total || 0),
    notes: 'Notes',
    // Add missing template parameters
    business_info: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return \`\${companyInfo.business_name}<br/>\${companyInfo.site_address1}<br/>\${companyInfo.site_city}\`;
    },
    client_info: (data) => data.ClientName || '',
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbzwvdGV4dD48L3N2Zz4=',
    'logo-width': () => '100',
    'logo-height': () => '100'
  },
  supplier_payment_normal: {
    payment_number: 'Number',
    payment_date: (data) => formatDate(data.PayDate),
    client_name: 'SupplierName',
    amount: (data) => formatAmount(data.Amount || data.Total || 0),
    notes: 'Notes',
    // Add missing template parameters
    business_info: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return \`\${companyInfo.business_name}<br/>\${companyInfo.site_address1}<br/>\${companyInfo.site_city}\`;
    },
    client_info: (data) => data.SupplierName || '',
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbzwvdGV4dD48L3N2Zz4=',
    'logo-width': () => '100',
    'logo-height': () => '100',
    ...paymentVoucherFields({
      titleAr: 'سند صرف لمورد', titleEn: 'Supplier Payment Voucher',
      partyAr: 'دفعنا إلى المورد', partyEn: 'Paid to supplier',
      partyName: (data) => data?.SupplierName || getClientOrVendorName(data)
    })
  },
  supplier_payment_thermal: {
    payment_number: 'Number',
    payment_date: (data) => formatDate(data.PayDate),
    client_name: 'SupplierName',
    amount: (data) => formatAmount(data.Amount || data.Total || 0),
    notes: 'Notes',
    // Add missing template parameters
    business_info: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return \`\${companyInfo.business_name}<br/>\${companyInfo.site_address1}<br/>\${companyInfo.site_city}\`;
    },
    client_info: (data) => data.SupplierName || '',
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbzwvdGV4dD48L3N2Zz4=',
    'logo-width': () => '100',
    'logo-height': () => '100'
  },

  // Sales Invoices
  sell_inv: {
    invoice_title: () => 'فاتورة ضريبية',
    invoice_number: (data) => data.data?.Number || data.Number || '',
    order_id: (data) => data.data?.OrderID || data.OrderID || '',
    invoice_date: (data) => {
      const rawDate = data.data?.order_date || data.data?.InvDate || data.data?.Date || data.order_date || data.InvDate || data.Date;
      if (!rawDate) return '';

      // If backend sends "YYYY-MM-DD HH:mm:ss" or similar, drop the time part
      if (typeof rawDate === 'string') {
        const dateOnly = rawDate.split(' ')[0] || rawDate;
        return formatDate(dateOnly);
      }

      return formatDate(rawDate);
    },
    due_date: (data) => formatDate(data.data?.due_date || data.due_date),
    delivery_date: (data) => formatDate(data.data?.delivery_date || data.delivery_date),
    // Client information
    client_business_name: (data) => getClientOrVendorName(data.data || data),
    client_name: (data) => {
      const d = data.data || data;
      return d.Client_Name || d.ClientName || d.AccNames || d.SandCat_Name || '';
    },
    client_nameE: (data) => {
      const d = data.data || data;
      return d.Client_NameE || d.ClientNameE || d.Client_Name || '';
    },
    client_address: (data) => {
      const d = data.data || data;
      return d.Client_Address || d.ClientAddress || d.client_address || '';
    },
    client_addressE: (data) => {
      const d = data.data || data;
      return d.Client_AddressE || d.ClientAddressE || d.Client_Address || d.ClientAddress || '';
    },
    client_phone: (data) => {
      const d = data.data || data;
      return d.Client_PhoneNumber || d.ClientPhone || d.ClientMobile || d.Client_MobileNumber || d.PhoneNumber || d.MobileNumber || d.client_phone || '';
    },
    client_vat: (data) => {
      const d = data.data || data;
      return d.Client_vat || d.ClientVAT || d.client_vat || '';
    },
    client_cr: (data) => {
      const d = data.data || data;
      return d.Client_CRN || d.ClientCRN || d.Client_cr || d.client_cr || d.CR || d.CRN || '';
    },
    client_building_number: (data) => {
      const d = data.data || data;
      return d.Client_BuildingNumber || d.ClientBuildingNumber || d.BuildingNumber || d.client_building_number || '';
    },

    client_street_name: (data) => {
      const d = data.data || data;
      return d.Client_StreetName || d.ClientStreetName || d.StreetName || d.client_street_name || '';
    },

    client_city: (data) => {
      const d = data.data || data;
      return d.Client_City || d.ClientCity || d.City || d.client_city || '';
    },

    client_country: (data) => {
      const d = data.data || data;
      return d.Client_Country || d.ClientCountry || d.Country || d.client_country || '';
    },
    client_postal_code: (data) => {
      const d = data.data || data;
      return (
        d.Client_PostalCode ||
        d.ClientPostalCode ||
        d.PostalCode ||
        d.Zip ||
        d.client_postal_code ||
        d.client_Zip ||
        d.Client_Zip ||
        ''
      );
    },
    client_district: (data) => {
      const d = data.data || data;
      return d.Client_District || d.ClientDistrict || d.District || d.client_district || '';
    },
    // Comments/Notes
    Comment: (data) => {
      const d = data.data || data;
      return d.Comment || d.comment || d.Notes || d.notes || '';
    },
    // Items with serial numbers and units
    items: (data, user) => {
      const d = data.data || data;
      const rawItems = d.order_entries || d.Items || [];
      if (!Array.isArray(rawItems)) return [];

       const headerVat = Number(d.vat ?? d.VAT ?? d.Tax);
       const hasHeaderVat = Number.isFinite(headerVat);
       const hasRowTaxRate = rawItems.some((row) => {
         const raw = row.TaxRateSnapshot ?? row.tax_rate ?? row.TaxRate ?? row.TaxPercentage ?? row.TaxTypeID_Tax_Perc;
         return raw !== undefined && raw !== null && raw !== '' && Number.isFinite(Number(raw));
       });
       const taxableTotals = rawItems.reduce((sum, item) => {
         const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || item.qty || 0);
         const rate = Number(item.unitPrice || item.Rate || item.Price || 0);
         const discount = Number(item.discount || item.dis || 0);
         return sum + Math.max(qty * rate - discount, 0);
       }, 0);
       return rawItems.map((item, index) => {
        const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || item.qty || 0);
        const rate = Number(item.unitPrice || item.Rate || item.Price || 0);
        const discount = Number(item.discount || item.dis || 0);
        const rawTaxRate = item.TaxRateSnapshot ?? item.tax_rate ?? item.TaxRate;
        const taxRate = rawTaxRate === undefined || rawTaxRate === null || rawTaxRate === '' || !Number.isFinite(Number(rawTaxRate))
          ? getDefaultVatRate(d, user)
          : Number(rawTaxRate);

        const taxableAmount = Math.round((qty * rate - discount) * 100) / 100;
        const calculatedTax = Math.round((taxableAmount * taxRate / 100) * 100) / 100;
        const rawTaxValue = item.TaxA ?? item.tax_value ?? item.taxValue ?? item.TaxAmount;
        const hasExplicitLineTax = rawTaxValue !== undefined && rawTaxValue !== null && rawTaxValue !== '' && Number.isFinite(Number(rawTaxValue));
         const taxableShare = taxableTotals > 0 ? taxableAmount / taxableTotals : 0;
         const taxValue = taxRate === 0
           ? 0
           : (hasExplicitLineTax
             ? Number(rawTaxValue)
             : (hasHeaderVat && !hasRowTaxRate
               ? Math.round(headerVat * taxableShare * 100) / 100
               : calculatedTax));
        const total = Math.round(taxableAmount * 100) / 100;
        const totalWithTax = Math.round((taxableAmount + taxValue) * 100) / 100;

        const code = item.ItemLookupCode || item.ItemID_ItemLookupCode || item.item_code || item.code || item.BarCodeNo || item.barcode || item.Barcode || item.ItemID || '';
        const description = item.name || item.ItemName || item.Name || item.description || '';
        const descriptionE = item.nameE || item.ItemNameE || item.NameE || item.descriptionE || '';
        return {
          serial: index + 1,
          no: index + 1,
          line_number: index + 1,
          display_code: code,
          code,
          barcode: item.BarCodeNo || item.barcode || item.Barcode || '',
          description,
          descriptionE,
          short_description: item.ShortDescription || item.short_description || item.shortDescription || item.DescriptionShort || item.Description || '',
          short_descriptionE: item.ShortDescriptionE || item.short_descriptionE || item.shortDescriptionE || item.DescriptionShortE || item.DescriptionE || item.Description || '',
          quantity: qty,
          qty: qty,
          unit: item.Entity || item.Unit || item.unit || '1',
          rate: formatDocumentAmount(rate, d, user),
          price: formatDocumentAmount(rate, d, user),
          discount: formatDocumentAmount(discount, d, user),
          taxable_amount: formatDocumentAmount(taxableAmount, d, user),
          tax_rate: taxRate,
          tax_value: formatDocumentAmount(taxValue, d, user),
          total: formatDocumentAmount(total, d, user),
          total_with_tax: formatDocumentAmount(totalWithTax, d, user),
          note: item.note || item.Note || item.details || item.Details || ''
        };
      });
    },
    totalsRows: (data) => calculateTotals(data.data || data),
    subtotal: (data, user) => {
      const d = data.data || data;
      // If SubTotal exists, use it; otherwise calculate from order entries
      if (d.SubTotal || d.Subtotal) {
        return formatDocumentAmount(Number(d.SubTotal || d.Subtotal || 0), d, user);
      }
      // Calculate from order entries
      const entries = d.order_entries || [];
      const sub = entries.reduce((sum, item) => {
        const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || 0);
         const price = Number(item.unitPrice ?? item.Rate ?? item.Price ?? item.price ?? 0);
        return sum + (qty * price);
      }, 0);
      return formatDocumentAmount(sub, d, user);
    },
    amount_before_discount_with_vat: (data, user) => {
      const d = data.data || data;
      const taxRate = getDefaultVatRate(d, user);
      let sub = Number(d.SubTotal || d.Subtotal || 0);
      if (sub === 0 && d.order_entries) {
        sub = d.order_entries.reduce((sum, item) => {
          const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || 0);
           const price = Number(item.unitPrice ?? item.Rate ?? item.Price ?? item.price ?? 0);
          return sum + (qty * price);
        }, 0);
      }
      return formatDocumentAmount(sub + (sub * taxRate / 100), d, user);
    },
    total_discount: (data, user) => formatDocumentAmount((data.data || data).dis || 0, data, user),
    has_discount: (data) => {
      const d = data.data || data;
      const discount = Number(d.dis || d.discount || 0);
      return discount > 0;
    },
    discount_row_class: (data) => {
      const d = data.data || data;
      const discount = Number(d.dis || d.discount || d.total_discount || 0);
      return discount > 0 ? '' : 'hidden';
    },
    has_vat_row_class: (data) => {
      const d = data.data || data;
      const vat = Number(d.vat ?? d.VAT ?? d.Tax ?? 0);
      return vat > 0 ? '' : 'hidden';
    },
    total_without_vat: (data, user) => {
      const d = data.data || data;
      const total = Number(d.Total || 0);
      const vat = Number(d.vat ?? d.VAT ?? d.Tax ?? 0);
      // Purchase totals may expose SubTotal as VAT-inclusive. Prefer the
      // persisted total less persisted VAT for an unambiguous net amount.
      if (total > 0 && vat >= 0) {
        return formatDocumentAmount(total - vat, d, user);
      }
      let sub;
      // If SubTotal exists, use it; otherwise calculate from order entries
      if (d.SubTotal || d.Subtotal) {
        sub = Number(d.SubTotal || d.Subtotal || 0);
       } else {
         // Calculate from order entries
         const entries = d.order_entries || [];
         sub = entries.reduce((sum, item) => {
           const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || 0);
           const price = Number(item.unitPrice ?? item.Rate ?? item.Price ?? item.price ?? 0);
           return sum + (qty * price);
         }, 0);
         if (sub === 0 && Number(d.Total || 0) > 0) {
           sub = Number(d.Total || 0) - Number(d.vat ?? d.VAT ?? d.Tax ?? 0);
         }
       }
      const disc = Number(d.dis ?? d.discount ?? 0);
      return formatDocumentAmount(sub - disc, d, user);
    },
    total_tax: (data, user) => {
      const d = data.data || data;
      const entries = d.order_entries || d.Items || [];
      const headerVat = Number(d.vat ?? d.VAT ?? d.Tax ?? 0);
      const hasRowVatDetails = entries.some(item => (item.TaxA !== undefined || item.TaxAmount !== undefined || item.TaxRateSnapshot !== undefined || item.tax_value !== undefined));
      const rowVat = entries.reduce((sum, item) => {
        const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || 0);
        const price = Number(item.unitPrice || item.Rate || item.Price || 0);
        const discount = Number(item.discount || item.dis || 0);
        const rawRate = item.TaxRateSnapshot
          ?? item.tax_rate
          ?? item.TaxRate
          ?? item.TaxPercentage
          ?? item.TaxTypeID_Tax_Perc;
        const rate = rawRate === undefined || rawRate === null || rawRate === '' || !Number.isFinite(Number(rawRate)) ? getDefaultVatRate(d, user) : Number(rawRate);
        const taxable = qty * price - discount;
        const rawTax = item.TaxA ?? item.tax_value ?? item.taxValue ?? item.TaxAmount;
        return sum + (rate === 0 ? 0 : (rawTax === undefined || rawTax === null || rawTax === '' || !Number.isFinite(Number(rawTax))
          ? taxable * rate / 100 : Number(rawTax)));
      }, 0);
      return formatDocumentAmount(hasRowVatDetails ? rowVat : (headerVat > 0 ? headerVat : rowVat), d, user);
    },
    total_amount: (data, user) => {
      const d = data.data || data;
      const entries = d.order_entries || d.Items || [];
      const discount = Number(d.dis ?? d.discount ?? 0);
      const headerTotal = Number(d.Total || 0);
      const hasRowDetails = entries.some(item => (item.QuantityOnOrder || item.Qty || item.Quantity) && (item.unitPrice || item.Rate || item.Price));
      if (!entries.length) return formatDocumentAmount(headerTotal > 0 ? headerTotal : Number(d.vat ?? d.VAT ?? d.Tax ?? 0), d, user);
      const total = entries.reduce((sum, item) => {
        const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || 0);
        const price = Number(item.unitPrice || item.Rate || item.Price || 0);
        const lineDiscount = Number(item.discount || item.dis || 0);
        const taxable = qty * price - lineDiscount;
        const rawRate = item.TaxRateSnapshot
          ?? item.tax_rate
          ?? item.TaxRate
          ?? item.TaxPercentage
          ?? item.TaxTypeID_Tax_Perc;
        const rate = rawRate === undefined || rawRate === null || rawRate === '' || !Number.isFinite(Number(rawRate)) ? getDefaultVatRate(d, user) : Number(rawRate);
        const rawTax = item.TaxA ?? item.tax_value ?? item.taxValue ?? item.TaxAmount;
        const tax = rate === 0 ? 0 : (rawTax === undefined || rawTax === null || rawTax === '' || !Number.isFinite(Number(rawTax)) ? taxable * rate / 100 : Number(rawTax));
        return sum + taxable + tax;
      }, 0);
      const calculatedTotal = total - discount;
      return formatDocumentAmount(hasRowDetails ? calculatedTotal : (headerTotal > 0 ? headerTotal : calculatedTotal), d, user);
    },
    spelled_amount: (data, user) => spellAmount((data.data || data).Total || 0, 'both', currencyCode(data.data || data, user)),
    spelled_amount_ar: (data, user) => spellAmountAr((data.data || data).Total || 0, currencyCode(data.data || data, user)),
    spelled_amount_en: (data, user) => spellAmountEn((data.data || data).Total || 0, currencyCode(data.data || data, user)),
    total_in_words: (data, user) => spellAmount((data.data || data).Total || 0, 'both', currencyCode(data.data || data, user)),
    total_in_words_ar: (data, user) => spellAmountAr((data.data || data).Total || 0, currencyCode(data.data || data, user)),
    total_in_words_en: (data, user) => spellAmountEn((data.data || data).Total || 0, currencyCode(data.data || data, user)),
    note: (data) => {
      const d = data.data || data;
      return d.Comment || d.comment || '';
    },
    payment_type: (data) => {
      const d = data.data || data;
      const raw = d.isCredit ?? d.IsCredit;
      return raw === true || Number(raw) === 1 ? 'آجل / Deferred' : 'فوري / Immediate';
    },
    payment_kind: (data) => {
      const d = data.data || data;
      const raw = d.isCredit ?? d.IsCredit;
      return raw === true || Number(raw) === 1 ? 'آجل / Deferred' : 'فوري / Immediate';
    },
    salesman: (data, user) => { const d = data.data || data; return d.CreatorName || d.SalesmanName || d.SellerName || d.UserName || d.Salesman || d.salesman || user?.name || user?.username || ''; },
    store: (data) => { const d = data.data || data; return d.StoreName || d.WarehouseName || d.Store || d.Warehouse || d.store || ''; },
    branch: (data) => { const d = data.data || data; return d.BranchName || d.Branch || d.branch || ''; },
    reference_number: (data) => (data.data || data).ReferenceNumber || '',
    footer: (data) => (data.data || data).Footer || 'شكراً لتعاملكم معنا',
    // Tenant-aware VAT and currency fields. Stored line/document rates still win.
    vat_rate: (data, user) => String(vatRate(data, user)),
    currency_code: (data, user) => currencyCode(data.data || data, user),
    currency_symbol: (data, user) => currencySymbol(data.data || data, user),
    currency_name_ar: (data, user) => currencyNameAr(data.data || data, user),
    currency_name_en: (data, user) => currencyNameEn(data.data || data, user),
    // Company and branch information fields
    company_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_name;
    },
    company_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_nameE;
    },
    company_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_address;
    },
    company_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    company_activity: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_activity;
    },
    company_activityE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_activityE;
    },
    CRN: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.CRN;
    },
    vat_number: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.vat_number;
    },
    company_phone: (data, user) => { const c = getCompanyInfo(user); return c.company_phone || c.phone || ''; },
    company_email: (data, user) => { const c = getCompanyInfo(user); return c.company_email || c.email || ''; },
    company_website: (data, user) => { const c = getCompanyInfo(user); return c.company_website || c.website || ''; },
    bank_name: (data, user) => { const c = getCompanyInfo(user); return c.bank_name || c.bankName || ''; },
    bank_name_ar: (data, user) => { const c = getCompanyInfo(user); return c.bank_name_ar || c.bankNameAr || c.bank_name || c.bankName || ''; },
    bank_iban: (data, user) => { const c = getCompanyInfo(user); return c.bank_iban || c.iban || ''; },
    company_tax_line_ar: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      const parts = [];
      if (companyInfo.CRN) parts.push(\`س.ت: \${companyInfo.CRN}\`);
      if (companyInfo.vat_number) parts.push(\`الرقم الضريبي: \${companyInfo.vat_number}\`);
      return parts.join(' | ');
    },
    company_tax_line_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      const parts = [];
      if (companyInfo.CRN) parts.push(\`C.R: \${companyInfo.CRN}\`);
      if (companyInfo.vat_number) parts.push(\`VAT: \${companyInfo.vat_number}\`);
      return parts.join(' | ');
    },
    branch_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_name;
    },
    branch_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_nameE;
    },
    branch_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_address;
    },
    branch_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_addressE;
    },
    branch_email: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email || companyInfo.company_email;
    },
    branch_email_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email_en;
    },
    // Site/contact fields
    site_city: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_city;
    },
    site_cityE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_cityE;
    },
    site_postal_code: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_postal_code;
    },
    site_phone: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_phone;
    },
    site_mobile: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_mobile;
    },
    site_fax: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_fax;
    },
    po_box: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.po_box;
    },
    // Legacy fields for backward compatibility
    site_business_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_business_name;
    },
    site_address1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address1;
    },
    site_address1_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    site_bn1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1;
    },
    site_bn1_label: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1_label;
    },
    site_bn2: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn2;
    },
    // Add missing template parameters
    business_info: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return \`\${companyInfo.business_name}<br/>\${companyInfo.site_address1}<br/>\${companyInfo.site_city}\`;
    },
    client_info: (data) => { const d = data.data || data; return \`\${d.Client_Name || ''}<br/>\${d.Client_Address || ''}<br/>الرقم الضريبي: \${d.Client_vat || ''}\`; },
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbzwvdGV4dD48L3N2Zz4=',
    'logo-width': () => '120',
    'logo-height': () => '120',
    'label_description': () => 'الوصف<br/><span style="font-size: 10px; color: #666;">Description</span>',
    'label_quantity': () => 'الكمية<br/><span style="font-size: 10px; color: #666;">Quantity</span>',
    'label_unit_price': () => 'سعر الوحدة<br/><span style="font-size: 10px; color: #666;">Unit Price</span>',
    'label_discount': () => 'الخصم<br/><span style="font-size: 10px; color: #666;">Discount</span>',
    'label_taxable_amount': () => 'المبلغ الخاضع للضريبة<br/><span style="font-size: 10px; color: #666;">Taxable Amount</span>',
    'label_tax_rate': () => 'نسبة الضريبة<br/><span style="font-size: 10px; color: #666;">Tax Rate</span>',
    'label_tax_value': () => 'قيمة الضريبة<br/><span style="font-size: 10px; color: #666;">Tax Value</span>',
    'label_subtotal': () => 'الإجمالي<br/><span style="font-size: 10px; color: #666;">Subtotal</span>',
    'label_invoice_no': () => 'رقم الفاتورة:',
    'label_date': () => 'التاريخ:',
    'field1': () => 'العميل:',
    'custom_fields': () => '',
    'sa_qr_code_image': async (data, user) => {
      const companyInfo = getCompanyInfo(user);
      const qrCode = await generateZATCAQRCode(data, companyInfo);
      return qrCode;
    },
    'html_sticky_header': () => '',
    'html_sticky_footer': (data) => generateStickyFooterHTML(data.data || data),
    'discount': () => '',
    'item-discount-total': () => '',
    ...getDefaultSiteInfo()
  },

  // Sell Order Draft
  sell_order_draft: {
    __inherit: 'sell_inv',
    invoice_title: () => 'أمر بيع',
    'html_sticky_footer': (data) => generateStickyFooterHTML(data.data || data),
    quotation_title: () => 'عرض سعر',
    quotation_number: (data) => (data.data || data).Number || '',
    quotation_date: (data) => formatDate((data.data || data).order_date || (data.data || data).Date || (data.data || data).InvDate),
    prepared_for: (data) => (data.data || data).Client_Name || (data.data || data).ClientName || (data.data || data).client_name || '',
    contact_person: (data) => (data.data || data).ContactPerson || (data.data || data).contact_person || '',
    number_of_branches: (data) => (data.data || data).NumberOfBranches || (data.data || data).number_of_branches || '',
    number_of_service_staff: (data) => (data.data || data).NumberOfServiceStaff || (data.data || data).number_of_service_staff || '',
    integration: (data) => (data.data || data).Integration || (data.data || data).integration || '',
    integration_short: (data) => (data.data || data).IntegrationShort || (data.data || data).integration_short || (data.data || data).Integration || (data.data || data).integration || 'الربط',
    system_name: (data) => (data.data || data).SystemName || (data.data || data).system_name || 'النظام',
    supplier_name: (data, user) => getCompanyInfo(user).company_name || '',
    supplier_branch: (data, user) => getCompanyInfo(user).branch_name || getCompanyInfo(user).company_activity || '',
    supplier_mobile: (data, user) => getCompanyInfo(user).site_mobile || getCompanyInfo(user).company_phone || '',
    supplier_cr: (data, user) => getCompanyInfo(user).CRN || '',
    bank_name: (data, user) => (user?.company_settings?.bank_name || user?.bank_name || ''),
    bank_iban: (data, user) => (user?.company_settings?.bank_iban || user?.bank_iban || ''),
    validity_days: (data) => (data.data || data).ValidityDays || (data.data || data).validity_days || '30',
    first_year_total: (data) => {
      const d = data.data || data;
      const total = Number(d.Total || 0);
      const vat = Number(d.vat ?? d.VAT ?? d.Tax ?? 0);
      return formatAmount(total - vat);
    },
    next_years_renewal: (data) => formatAmount((data.data || data).NextYearsRenewal || (data.data || data).next_years_renewal || 0),
    items: (data, user) => {
      const d = data.data || data;
      const rawItems = d.order_entries || d.items || d.Items || [];
      return rawItems.map((item, index) => {
        const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || item.quantity || 0);
        const price = Number(item.unitPrice || item.Rate || item.rate || item.Price || 0);
        const discount = Number(item.discount || item.dis || 0);
        const total = Number(item.Total || item.total || qty * price);
        const taxRate = Number(item.tax_rate || item.TaxRate || getDefaultVatRate(d, user));
        const taxableAmount = Math.round((qty * price - discount) * 100) / 100;
        const taxValue = Math.round((taxableAmount * taxRate / 100) * 100) / 100;
        const totalWithTax = Math.round((taxableAmount + taxValue) * 100) / 100;
        const code = item.ItemLookupCode || item.ItemID_ItemLookupCode || item.item_code || item.code || item.BarCodeNo || item.barcode || item.Barcode || item.ItemID || '';
        const description = item.name || item.ItemName || item.Name || item.description || '';
        const descriptionE = item.nameE || item.ItemNameE || item.NameE || item.descriptionE || '';
        return {
          serial: index + 1,
          no: index + 1,
          line_number: index + 1,
          display_code: code,
          code,
          barcode: item.BarCodeNo || item.barcode || item.Barcode || '',
          description,
          descriptionE,
          short_description: item.ShortDescription || item.short_description || item.shortDescription || item.DescriptionShort || item.Description || '',
          short_descriptionE: item.ShortDescriptionE || item.short_descriptionE || item.shortDescriptionE || item.DescriptionShortE || item.DescriptionE || item.Description || '',
          details: item.details || item.Details || item.note || item.Note || '',
          note: item.note || item.Note || item.details || item.Details || '',
          quantity: qty,
          unit_price: formatAmount(price),
          rate: formatAmount(price),
          price: formatAmount(price),
          discount: formatAmount(discount),
          taxable_amount: formatAmount(taxableAmount),
          tax_rate: taxRate,
          tax_value: formatAmount(taxValue),
          total_price: formatAmount(total),
          total: formatAmount(total),
          total_with_tax: formatAmount(totalWithTax)
        };
      });
    },
    logo: (data, user) => resolveCompanyLogoUrl(user) || '',
    invoice_title: () => 'أمر بيع',
    __inherit: 'sell_inv'
  },

  // Sell Quote Draft - uses same mapper as sell_inv
  sell_quote_draft: 'sell_inv',

  // Sell Return - extends sell_inv with different title
  sell_return: {
    invoice_title: () => 'فاتورة مرتجع',
    // All other fields inherit from sell_inv via string reference fallback
    __inherit: 'sell_inv'
  },

  // Purchase Invoices
  buy_inv: {
    __inherit: 'sell_inv',
    invoice_title: () => 'فاتورة مشتريات',
    invoice_number: (data) => (data.data || data).Number || '',
    reference_number: (data) => (data.data || data).ReferenceNumber || '',
    supplier_invoice_number: (data) => {
      const d = data.data || data;
      return d.Supplier_InvNo || d.SupplierInvoiceNumber || d.supplier_invoice_number || '';
    },
    purchase_invoice_supplier_reference: (data) => {
      const supplierNumber = PRINTABLE_PARAM_MAPPERS.buy_inv.supplier_invoice_number(data);
      return String(supplierNumber || '').trim()
        || String(PRINTABLE_PARAM_MAPPERS.buy_inv.reference_number(data)).trim();
    },
    purchase_invoice_reference: (data) => {
      const supplierNumber = String(PRINTABLE_PARAM_MAPPERS.buy_inv.supplier_invoice_number(data)).trim();
      const reference = String(PRINTABLE_PARAM_MAPPERS.buy_inv.reference_number(data)).trim();
      return supplierNumber && reference !== supplierNumber ? reference : '';
    },
    invoice_date: (data) => {
      const d = data.data || data;
      return formatDate(d.InvDate || d.order_date || d.CreatedDate || d.Date || d.date || d.created_at || data.InvDate || data.order_date || data.CreatedDate || data.Date || data.date || data.created_at);
    },
    created_time: (data) => {
      const d = data.data || data;
      return d.InvTime || d.created_time || '';
    },
    client_name: (data) => {
      const d = data.data || data;
      // Purchase invoices: supplier name is stored on client fields like Client_Name
      // so prefer those, then fall back to generic helper
      return (
        d.Client_Name ||
        d.ClientName ||
        d.AccNames ||
        d.SandCat_Name ||
        d.SupplierName ||
        getClientOrVendorName(d)
      );
    },
    client_nameE: (data) => {
      const d = data.data || data;
      // English supplier name: try Client_NameE first, then SupplierNameE, then Arabic
      return (
        d.Client_NameE ||
        d.ClientNameE ||
        d.SupplierNameE ||
        d.Client_Name ||
        d.ClientName ||
        getClientOrVendorName(d)
      );
    },
    client_address: (data) => {
      const d = data.data || data;
      return d.client_address || d.ClientAddress || d.SupplierAddress || '';
    },
    client_addressE: (data) => {
      const d = data.data || data;
      return d.client_addressE || d.ClientAddressE || d.client_address || d.ClientAddress || '';
    },
    client_vat: (data) => {
      const d = data.data || data;
      return d.client_vat || d.Client_vat || d.Supplier_vat || d.SupplierVAT || '';
    },
    client_crn: (data) => {
      const d = data.data || data;
      return d.client_crn || d.Client_CRN || d.Supplier_crn || d.SupplierCRN || '';
    },
    client_cr: (data) => {
      const d = data.data || data;
      return d.client_cr || d.Client_CRN || d.ClientCRN || d.Supplier_crn || d.SupplierCRN || d.CRN || '';
    },
    client_building_number: (data) => {
      const d = data.data || data;
      return d.client_building_number || d.Client_BuildingNumber || d.ClientBuildingNumber || d.BuildingNumber || '';
    },
    client_street_name: (data) => {
      const d = data.data || data;
      return d.client_street_name || d.Client_StreetName || d.ClientStreetName || d.StreetName || '';
    },
    client_city: (data) => {
      const d = data.data || data;
      return d.client_city || d.Client_City || d.ClientCity || d.City || '';
    },
    client_postal_code: (data) => {
      const d = data.data || data;
      return d.client_postal_code || d.Client_PostalCode || d.ClientPostalCode || d.Zip || '';
    },
    // Map invoice items to the structure expected by buy_tax_invoice_ar_en.txt
    items: (data, user) => {
      const d = data.data || data;
      const rawItems = d.order_entries || d.Items || [];
      if (!Array.isArray(rawItems)) return [];

      // Reuse generic formatter to ensure quantities, prices, discounts and taxes
      const formatted = formatInvoiceItems(rawItems, d, user);
      return formatted.map((item, index) => {
        const src = rawItems[index] || {};
        const rawTaxRate = src.TaxRateSnapshot
          ?? src.tax_rate
          ?? src.TaxRate
          ?? src.TaxPercentage
          ?? src.TaxTypeID_Tax_Perc
          ?? item.tax_rate;
        const taxRate = rawTaxRate !== undefined
          && rawTaxRate !== null
          && rawTaxRate !== ''
          && Number.isFinite(Number(rawTaxRate))
          ? Number(rawTaxRate)
          : getDefaultVatRate(d, user);
        const taxableAmount = Number(String(item.taxable_amount || 0).replace(/,/g, ''));
        const taxValue = Math.round((taxableAmount * taxRate / 100) * 100) / 100;
        const itemTotal = Math.round((taxableAmount + taxValue) * 100) / 100;
        return {
           description: src.description || src.Description || src.name || src.ItemName || src.Name || item.description || '',
           descriptionE: src.descriptionE || src.DescriptionE || src.nameE || src.ItemNameE || src.NameE || '',
           note: src.note || src.Note || src.details || src.Details || item.note || '',
           quantity: item.quantity,
          code: src.ItemLookupCode || src.ItemID_ItemLookupCode || src.item_code || src.code || src.BarCodeNo || src.barcode || src.Barcode || src.ItemID || '',
          serial: index + 1,
          rate: formatDocumentAmount(item.rate, d, user),
          discount: formatDocumentAmount(item.discount, d, user),
          tax_rate: taxRate,
          tax_value: formatDocumentAmount(taxValue, d, user),
          amount: formatDocumentAmount(itemTotal, d, user),
          total: formatDocumentAmount(item.total, d, user),
          total_with_tax: formatDocumentAmount(itemTotal, d, user),
          total_with_vat: formatDocumentAmount(itemTotal, d, user),
          total_price: formatDocumentAmount(itemTotal, d, user)
        };
      });
    },
    subtotal: (data, user) => {
      const d = data.data || data;
      let value = 0;
      if (d.SubTotal || d.Subtotal) {
        value = d.SubTotal || d.Subtotal || 0;
      } else {
        const items = d.order_entries || d.Items || [];
        if (Array.isArray(items)) {
          value = items.reduce((sum, item) => {
            const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || 0);
            const rate = Number(item.unitPrice || item.Rate || 0);
            return sum + qty * rate;
          }, 0);
        }
      }
      return formatDocumentAmount(value, d, user);
    },
    total_discount: (data, user) => {
      const d = data.data || data;
      let value = 0;
      if (d.dis || d.discount) {
        value = d.dis || d.discount || 0;
      } else {
        const items = d.order_entries || d.Items || [];
        if (Array.isArray(items)) {
          value = items.reduce((sum, item) => sum + Number(item.discount || item.dis || 0), 0);
        }
      }
      return formatDocumentAmount(value, d, user);
    },
    total_tax: (data, user) => {
      const d = data.data || data;
      let value = 0;
      if (d.vat || d.VAT || d.Tax) {
        value = d.vat || d.VAT || d.Tax || 0;
      } else {
        const items = d.order_entries || d.Items || [];
        if (Array.isArray(items)) {
          value = items.reduce((sum, item) => {
            const qty = Number(item.QuantityOnOrder || item.Qty || item.Quantity || 0);
            const rate = Number(item.unitPrice || item.Rate || 0);
            const discount = Number(item.discount ?? item.Discount ?? item.dis ?? item.discountAmount ?? 0);
            const rawTaxRate = item.TaxRateSnapshot
              ?? item.tax_rate
              ?? item.TaxRate
              ?? item.TaxPercentage
              ?? item.TaxTypeID_Tax_Perc
              ?? d.tax_rate
              ?? d.TaxRate;
            const taxRate = rawTaxRate !== undefined
              && rawTaxRate !== null
              && rawTaxRate !== ''
              && Number.isFinite(Number(rawTaxRate))
              ? Number(rawTaxRate)
              : getDefaultVatRate(d, user);
            const taxableAmount = Math.round((qty * rate - discount) * 100) / 100;
            const taxValue = Math.round((taxableAmount * taxRate / 100) * 100) / 100;
            return sum + taxValue;
          }, 0);
        }
      }
      return formatDocumentAmount(value, d, user);
    },
    total_amount: (data, user) => {
      const d = data.data || data;
      let value = 0;
      if (d.Total) {
        value = d.Total || 0;
      } else {
        const sub = Number(PRINTABLE_PARAM_MAPPERS.buy_inv.subtotal({ data: d }, user));
        const disc = Number(PRINTABLE_PARAM_MAPPERS.buy_inv.total_discount({ data: d }, user));
        const vat = Number(PRINTABLE_PARAM_MAPPERS.buy_inv.total_tax({ data: d }, user));
        value = sub - disc + vat;
      }
      return formatDocumentAmount(value, d, user);
    },
    footer: (data, user) => {
      const d = data.data || data;
      if (d.footer) return d.footer;
      const companyInfo = getCompanyInfo(user);
      return companyInfo.footer || 'شكراً لتعاملكم معنا - Thank you for your business';
    },
    company_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_name;
    },
    company_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_nameE;
    },
    company_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_address;
    },
    company_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    company_vat: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.vat_number;
    },
    company_crn: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.CRN;
    },
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgZmlsbD0iIzMzMzMzMyIvPjx0ZXh0IHg9IjYwIiB5PSI2NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjZmZmZmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5BVFRDPC90ZXh0Pjwvc3ZnPg==',
    'logo-width': () => '120',
    'logo-height': () => '120',
    Comment: (data) => {
      const d = data.data || data;
      return d.Comment || d.comment || d.Notes || d.notes || '';
    },
    ...getDefaultSiteInfo()
  },

  // Purchase drafts and returns reuse the main purchase invoice mapper
  // Existing names
  buy_draft_normal: {
    invoice_title: () => 'أمر شراء',
    __inherit: 'buy_inv'
  },
  buy_return_draft: 'buy_inv',
  // DocTypes actually used by purchaseInvoices printConfig
  buy_order_draft: 'buy_draft_normal',
  // Buy Return - extends buy_inv with different title
  buy_return: {
    invoice_title: () => 'فاتورة مرتجع مشتريات',
    __inherit: 'buy_inv'
  },

  report_header: {
    report_title: (data) => {
      const explicit = data && (data.report_title || data.title);
      if (explicit) return explicit;
      const transportNumber = data && (data.Number ?? data.TransportID ?? data.transport_id ?? data.TransportId);
      if (transportNumber !== undefined && transportNumber !== null && transportNumber !== '') return \`أمر نقل رقم \${transportNumber}\`;
      return 'تقرير';
    },
    report_title_en: (data) => {
      const explicit = data && (data.report_title_en || data.title_en);
      if (explicit) return explicit;
      const transportNumber = data && (data.Number ?? data.TransportID ?? data.transport_id ?? data.TransportId);
      if (transportNumber !== undefined && transportNumber !== null && transportNumber !== '') return \`Transport Order #\${transportNumber}\`;
      return 'Report';
    },
    report_date: (data) => {
      const raw = data && (data.report_date || data.date || data.FromDate || data.CreatedDate || data.created_at);
      if (raw) {
        const s = String(raw);
        if (s.includes('T')) return s.split('T')[0];
        if (s.includes(' ')) return s.split(' ')[0];
        return s;
      }
      try {
        return new Date().toISOString().slice(0, 10);
      } catch {
        return '';
      }
    },
    printed_at: () => {
      try {
        const d = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        return \`\${d.getFullYear()}-\${pad(d.getMonth() + 1)}-\${pad(d.getDate())} \${pad(d.getHours())}:\${pad(d.getMinutes())}\`;
      } catch {
        return '';
      }
    },
    footer_ar: (data, user) => {
      const c = getCompanyInfo(user);
      const parts = [];
      if (c.company_address) parts.push(c.company_address);
      if (c.site_mobile) parts.push(\`الجوال: \${c.site_mobile}\`);
      else if (c.site_phone) parts.push(\`الهاتف: \${c.site_phone}\`);
      if (c.company_email) parts.push(\`البريد الإلكتروني: \${c.company_email}\`);
      return parts.join(' | ');
    },
    footer_en: (data, user) => {
      const c = getCompanyInfo(user);
      const parts = [];
      if (c.company_addressE) parts.push(c.company_addressE);
      if (c.site_mobile) parts.push(\`Mobile: \${c.site_mobile}\`);
      else if (c.site_phone) parts.push(\`Phone: \${c.site_phone}\`);
      if (c.company_email) parts.push(\`Email: \${c.company_email}\`);
      return parts.join(' | ');
    },
    report_content: (data) => {
      const explicit = data && data.report_content;
      if (explicit) return explicit;

      const transportNumber = data && (data.Number ?? data.TransportID ?? data.transport_id ?? data.TransportId);
      if (transportNumber === undefined || transportNumber === null || transportNumber === '') return '';

      const escapeHtml = (input) => {
        const s = input == null ? '' : String(input);
        return s
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      };

      const pick = (...vals) => {
        for (const v of vals) {
          if (v !== null && v !== undefined && v !== '') return v;
        }
        return '';
      };

      const val = (v, fallback = '-') => {
        if (v === null || v === undefined || v === '') return fallback;
        return String(v);
      };

      const fmtMoney = (v) => {
        if (v === null || v === undefined || v === '') return '-';
        return formatAmount(v);
      };

      const fmtWeight = (v) => {
        if (v === null || v === undefined || v === '') return '-';
        const n = Number(v);
        if (Number.isFinite(n)) return \`\${n}\`;
        return \`\${v}\`;
      };

      const fmtDateVal = (v) => {
        if (v === null || v === undefined || v === '') return '-';
        const s = String(v);
        if (s.includes('T')) return s.split('T')[0];
        if (s.includes(' ')) return s.split(' ')[0];
        return s;
      };

      const num = (v) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : 0;
      };

      const B_weight = num(pick(data.B_weight));
      const S_weight = num(pick(data.S_weight));
      const B_amount = num(pick(data.B_amount));
      const S_amount = num(pick(data.S_amount));
      const E_Driver = num(pick(data.E_Driver));
      const E_Transport = num(pick(data.E_Transport));

      const derivedN_weight = S_weight - B_weight;
      const derivedN_Exp = 0;
      const derivedN_cost = B_amount + E_Driver + E_Transport + derivedN_Exp;
      const derivedN_income = S_amount;
      const derivedN_profit = derivedN_income - derivedN_cost;

      const resolvedNumberOr = (fieldVal, derivedVal) => {
        if (fieldVal === null || fieldVal === undefined || fieldVal === '') return derivedVal;
        const n = Number(fieldVal);
        return Number.isFinite(n) ? n : derivedVal;
      };

      const n_weight = resolvedNumberOr(data.N_weight, derivedN_weight);
      const n_exp = resolvedNumberOr(data.N_Exp, derivedN_Exp);
      const n_cost = resolvedNumberOr(data.N_cost, derivedN_cost);
      const n_income = resolvedNumberOr(data.N_income, derivedN_income);
      const n_profit = resolvedNumberOr(data.N_profit, derivedN_profit);

      const vehiclesExpTotal = num(n_exp);

      const clientName = pick(data.Client_Name, data.ClientName);
      const supplierName = pick(data.BClient_Name, data.Supplier_Name, data.SupplierName);
      const carrierName = pick(data.Carrier_Name, data.CarrierName);
      const fromLoc = pick(data.FromLoc_Name, data.FromLocations_Name);
      const toLoc = pick(data.ToLoc_Name, data.ToLocations_Name);
      const fromDate = pick(data.FromDate);
      const toDate = pick(data.ToDate);
      const driverName = pick(data.Driver_Name, data.DriverName);
      const vehicleName = pick(data.Vehicles_Name, data.VehicleName);
      const vehicleNumber = pick(
        data.Vehicles_Number,
        data.VehiclesNumber,
        data.VehicleNumber,
        data.Vehicles,
      );
      const Vehicles_PlateA = pick(data.Vehicles_PlateA);
      const vehicle = [
        vehicleNumber,
        Vehicles_PlateA,
        vehicleName
      ].filter(Boolean).join(' - ');

      const bInvoice = pick(data.B_number_Number, data.B_number);
      const bCard = pick(data.B_card);
      const bVat = pick(data.B_Vat);
      const bTotal = pick(data.B_total);

      const sItem = pick(data.item_name, data.S_item);
      const sQty = pick(data.S_qty);
      const sUnit = pick(data.SUnitEntity_Entity_Name, data.S_unit);
      const sPrice = pick(data.S_Price);
      const sVat = pick(data.S_Vat);
      const sTotal = pick(data.S_total);
      const sCard = pick(data.S_card);

      const note = pick(data.TransportNote, data.Note, data.note, data.Notes);

      const compactRow = (label, value) => {
        return \`<tr><td style="padding:4px 6px; background: var(--bg-card, #fdb70012); border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;"><strong>\${escapeHtml(label)}</strong></td><td style="padding:4px 6px; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">\${escapeHtml(value)}</td></tr>\`;
      };

      const compactSection = (title, inner) => {
        return \`<div style="border: 1px solid var(--border-light, #cfd4e8); border-radius: 8px; overflow: hidden; margin-bottom: 8px; page-break-inside: avoid;"><div style="padding: 6px 8px; background: var(--bg-light, #fdb7000d); border-bottom: 1px solid var(--border-light, #cfd4e8); font-weight: 700; color: var(--primary-dark, #23315f); font-size: 11px;">\${escapeHtml(title)}</div><div style="padding: 6px 8px;">\${inner}</div></div>\`;
      };

      const tableCellStyle = 'padding: 6px 8px; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px; vertical-align: top;';
      const tableHeaderCellStyle = \`\${tableCellStyle} background: var(--bg-light, #fdb7000d); font-weight: 700; color: var(--primary-dark, #23315f);\`;
      const valOrDash = (v) => (v === null || v === undefined || v === '' ? '-' : String(v));

      // الرئيسية (old layout) - keep as it was
      const basicInfoContent = \`
        <!-- Row 1: Supplier (50%) + Client (50%) -->
        <div style="display: flex; gap: 4px; margin-bottom: 6px;">
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>المورد</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(val(supplierName))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>العميل</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(val(clientName))}</span>
          </div>
        </div>
        <!-- Row 2: Route, Load Date, Delivery Date (33.3% each) -->
        <div style="display: flex; gap: 4px; margin-bottom: 6px;">
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>المسار</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(\`\${val(fromLoc, '?')} ← \${val(toLoc, '?')}\`)}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>تاريخ التحميل</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(fmtDateVal(fromDate))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>تاريخ التسليم</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(fmtDateVal(toDate))}</span>
          </div>
        </div>
        <!-- Row 3: Carrier, Driver, Vehicle (33.3% each) -->
        <div style="display: flex; gap: 4px;">
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>الناقل</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(val(carrierName))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>السائق</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(val(driverName))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>لوحة المركبة</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(val(vehicle))}</span>
          </div>
        </div>
      \`;

      // الحمولة - inline label-value format (like الرئيسية)
      const loadContent = \`
        <div style="display: flex; gap: 4px;">
          <div style="display: flex; flex: 2; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>الصنف</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(valOrDash(sItem))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>الكمية</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(valOrDash(sQty))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>الوحدة</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(valOrDash(sUnit))}</span>
          </div>
        </div>
      \`;

      const diffNumberCell = (a, b, formatter) => {
        const na = Number(a);
        const nb = Number(b);
        if (!Number.isFinite(na) || !Number.isFinite(nb)) return '-';
        return formatter(na - nb);
      };

      const detailsRows = [
        {
          label: 'رقم الفاتورة',
          buy: valOrDash(bInvoice),
          sell: valOrDash(pick(data.S_number_Number, data.S_number)),
          diff: ''
        },
        {
          label: 'كرت الميزان',
          buy: valOrDash(bCard),
          sell: valOrDash(sCard),
          diff: ''
        },
        {
          label: 'الوزن',
          buy: fmtWeight(pick(data.B_weight)),
          sell: fmtWeight(pick(data.S_weight)),
          diff: fmtWeight(n_weight)
        },
        {
          label: 'السعر',
          buy: '-',
          sell: sPrice !== '' ? fmtMoney(sPrice) : '-',
          diff: '-'
        },
        {
          label: 'الاجمالي',
          buy: fmtMoney(pick(data.B_amount)),
          sell: fmtMoney(pick(data.S_amount)),
          diff: diffNumberCell(pick(data.S_amount), pick(data.B_amount), fmtMoney)
        },
        {
          label: 'الضريبة',
          buy: fmtMoney(bVat),
          sell: fmtMoney(sVat),
          diff: diffNumberCell(sVat, bVat, fmtMoney)
        }
      ];

      // التفاصيل - table format
      const detailsTable = \`
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
          <thead>
            <tr>
              <th style="\${tableHeaderCellStyle} width: 25%;">البيان</th>
              <th style="\${tableHeaderCellStyle} width: 25%;">المشتريات</th>
              <th style="\${tableHeaderCellStyle} width: 25%;">المبيعات</th>
              <th style="\${tableHeaderCellStyle} width: 25%;">الفارق</th>
            </tr>
          </thead>
          <tbody>
            \${detailsRows.map(r => \`
              <tr>
                <td style="\${tableCellStyle} background: var(--bg-card, #fdb70012); font-weight: 700;">\${escapeHtml(r.label)}</td>
                <td style="\${tableCellStyle}">\${escapeHtml(valOrDash(r.buy))}</td>
                <td style="\${tableCellStyle}">\${escapeHtml(valOrDash(r.sell))}</td>
                <td style="\${tableCellStyle}">\${escapeHtml(valOrDash(r.diff))}</td>
              </tr>
            \`).join('')}
          </tbody>
        </table>
      \`;

      // المصروفات - inline label-value format (like الرئيسية)
      const expensesContent = \`
        <div style="display: flex; gap: 4px;">
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>أجرة السائق</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(fmtMoney(pick(data.E_Driver)))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>إيجار النقل</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(fmtMoney(pick(data.E_Transport)))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>مصروفات المركبة</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(fmtMoney(vehiclesExpTotal))}</span>
          </div>
        </div>
      \`;

      // الملخص - inline label-value format (like الرئيسية)
      const summaryContent = \`
        <div style="display: flex; gap: 4px;">
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>مصروفات المركبة</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(fmtMoney(vehiclesExpTotal))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>اجمالي التكلفة</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(fmtMoney(n_cost))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>مجمل الدخل</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(fmtMoney(n_income))}</span>
          </div>
          <div style="display: flex; flex: 1; border: 1px solid var(--border-light, #cfd4e8); font-size: 10px;">
            <span style="padding: 4px 6px; background: var(--bg-card, #fdb70012); border-left: 1px solid var(--border-light, #cfd4e8);"><strong>صافي الربح</strong></span>
            <span style="padding: 4px 6px; flex: 1;">\${escapeHtml(fmtMoney(n_profit))}</span>
          </div>
        </div>
      \`;

      const noteHtml = note
        ? \`<div style="border: 1px solid var(--border-light, #cfd4e8); border-radius: 8px; padding: 8px; page-break-inside: avoid; margin-top: 8px;"><div style="font-weight: 700; color: var(--primary-dark, #23315f); margin-bottom: 4px; font-size: 11px;">ملاحظات</div><div style="white-space: pre-wrap; font-size: 10px;">\${String(note).replace(/\\n/g, '<br/>')}</div></div>\`
        : '';

      return \`
        <div style="display: flex; flex-direction: column; gap: 8px;">
          \${compactSection('الرئيسية', basicInfoContent)}
          \${compactSection('الحمولة', loadContent)}
          \${compactSection('التفاصيل', detailsTable)}
          \${compactSection('المصروفات', expensesContent)}
          \${compactSection('الملخص', summaryContent)}
        </div>
        \${noteHtml}
      \`;
    }
  },

  "القيود اليومية": "daily_entry",
  daily_entry: {
    _record: (data) => data?.data || data || {},
    _text: (value) => String(value || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim(),
    journal_id: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return d.Number || d.qidID || d.ID || d.id || '';
    },
    journal_date: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return formatDate(d.qidDate || d.Date || d.CreatedDate);
    },
    journal_reference: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return d.qidRef || d.Ref || d.Reference || '';
    },
    journal_source_number: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return PRINTABLE_PARAM_MAPPERS.daily_entry._text(d.qidINV);
    },
    journal_type_name: async (data, _user) => {
      const { _record, _text } = PRINTABLE_PARAM_MAPPERS.daily_entry;
      const d = _record(data);
      const savedName = _text(d.qidType_Name || d.qidTypeName || d.TypeName);
      if (savedName) return savedName;
      const typeId = Number(d.qidType);
      if (!Number.isInteger(typeId) || typeId <= 0) return '';
      try {
        const type = await fetchNameById('EntryType', typeId);
        return _text(type?.Name) || String(typeId);
      } catch {
        return String(typeId);
      }
    },
    journal_description: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return PRINTABLE_PARAM_MAPPERS.daily_entry._text(d.qidnote || d.description || d.Description || d.Note);
    },
    journal_currency_code: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return d.CurrencyCode || d.currency_code || d.currency || '';
    },
    journal_currency_rate: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return d.CurrencyRate || d.currency_rate || d.rate || '';
    },
    journal_creation_date: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return formatDate(d.CreatedDate || d.created_at);
    },
    current_time: () => new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', numberingSystem: 'latn' }),
    _rawRows: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      const parseRows = (value) => {
        if (Array.isArray(value)) return value;
        if (typeof value === 'string' && value.trim()) {
          try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        }
        return [];
      };
      const rows = parseRows(d.JournalTransaction)
        .concat(parseRows(d.journal_transactions_table))
        .concat(parseRows(d.entries))
        .concat(parseRows(d.rows))
        .concat(parseRows(d.qidE))
        .concat(parseRows(d.qid));
      const sourceRows = rows.length ? rows : (d.qidEAmountD !== undefined || d.qidEAmountC !== undefined ? [d] : []);
      return journalPrintLines(sourceRows, d.qidType);
    },
    items: (data) => {
      return PRINTABLE_PARAM_MAPPERS.daily_entry._rawRows(data).map((row) => {
        const account = row.JournalAccount || row.account || {};
        const debit = Number(row.currency_debit ?? row.debit ?? row.qidEAmountD ?? 0);
        const credit = Number(row.currency_credit ?? row.credit ?? row.qidEAmountC ?? 0);
        return {
          phase_class: row.startsPhase ? 'shift-phase-start' : '',
          account_code: account.code || row.account_code || row.AccCode || row.qidEAcc || '',
          account_name: account.name || row.account_name || row.AccName || row.AccNames || row.Name || '',
          description: PRINTABLE_PARAM_MAPPERS.daily_entry._text(row.description || row.qidEnote || row.note),
          debit: debit ? formatAmount(debit) : '',
          credit: credit ? formatAmount(credit) : ''
        };
      });
    },
    journal_total_debit: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      const rows = PRINTABLE_PARAM_MAPPERS.daily_entry._rawRows(d);
      const total = d.TotalDebit ?? d.total_debit ?? d.journal_total_debit ?? rows.reduce((sum, row) => sum + Number(String(row.currency_debit ?? row.debit ?? row.qidEAmountD ?? 0).replace(/,/g, '')), 0);
      return formatAmount(total);
    },
    journal_total_credit: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      const rows = PRINTABLE_PARAM_MAPPERS.daily_entry._rawRows(d);
      const total = d.TotalCredit ?? d.total_credit ?? d.journal_total_credit ?? rows.reduce((sum, row) => sum + Number(String(row.currency_credit ?? row.credit ?? row.qidEAmountC ?? 0).replace(/,/g, '')), 0);
      return formatAmount(total);
    },
    journal_total_debit_without_symbol: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return formatAmount(d.TotalDebit ?? d.total_debit ?? 0);
    },
    journal_total_credit_without_symbol: (data) => {
      const d = PRINTABLE_PARAM_MAPPERS.daily_entry._record(data);
      return formatAmount(d.TotalCredit ?? d.total_credit ?? 0);
    },
    cost_center_table: () => ''
  },

  // Receipts
  income_receipt: {
    // Main income receipt parameters
    voucher_title_ar: () => 'سند قبض',
    voucher_title_en: () => 'Receipt Voucher',
    voucher_party_label_ar: () => 'استلمنا من',
    voucher_party_label_en: () => 'Received from',
    expense_id: (data) => data.Number || data.id || '',
    amount: (data, user) => formatDocumentAmount(data.amount || 0, data, user),
    date: (data) => formatDate(data.date || data.CreatedDate),
    client_business_name: (data) => getClientOrVendorName(data),
    vendor: () => '',
    client_bussiness_name_or_journal_name: (data) => getClientOrVendorName(data),
    spelled_amount: (data, user) => spellAmount(data.amount || 0, 'ar', currencyCode(data, user)),
    currency_code: (data, user) => currencyCode(data, user),
    currency_symbol: (data, user) => currencySymbol(data, user),
    reference: (data) => data.reference || data.Reference || '',
    treasury: (data) => getTreasuryName(data),
    note: (data) => {
      const comments = Array.isArray(data?.sandE)
        ? data.sandE.map((entry) => entry?.sand_comment).filter(Boolean)
        : [];
      return comments.join('\\n');
    },
    // Company and branch information fields
    company_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_name;
    },
    company_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_nameE;
    },
    company_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_address;
    },
    company_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    branch_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_name;
    },
    branch_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_nameE;
    },
    branch_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_address;
    },
    branch_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_addressE;
    },
    branch_email: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email;
    },
    branch_email_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email_en;
    },
    vat_number: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.vat_number;
    },
    CRN: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.CRN;
    },
    // Legacy fields for backward compatibility
    site_business_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_business_name;
    },
    business_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.business_name;
    },
    site_address1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address1;
    },
    site_address1_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    site_address2: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address2;
    },
    site_address2_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address2;
    },
    site_city: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_city;
    },
    site_state: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_state;
    },
    site_postal_code: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_postal_code;
    },
    site_bn1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1;
    },
    site_bn1_label: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1_label;
    },
    site_bn1_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_nameE;
    },
    site_bn1_label_en: () => 'Branch',
    // Add missing template parameters
    business_info: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return \`\${companyInfo.business_name}<br/>\${companyInfo.site_address1}<br/>\${companyInfo.site_city}\`;
    },
    client_info: (data) => getClientOrVendorName(data),
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbzwvdGV4dD48L3N2Zz4=',
    'logo-width': () => '100',
    'logo-height': () => '100',
    ...getDefaultSiteInfo()
  },
  exepnse_receipt: {
    // Main expense receipt parameters
    voucher_title_ar: () => 'سند صرف',
    voucher_title_en: () => 'Payment Voucher',
    voucher_party_label_ar: () => 'دفعنا إلى',
    voucher_party_label_en: () => 'Paid to',
    expense_id: (data) => data.Number || data.number || data.id || data.ID || '',
    amount: (data, user) => formatDocumentAmount(data.amount ?? data.Amount ?? 0, data, user),
    date: (data) => formatDate(data.date || data.CreatedDate),
    account_names: (data) => {
      const names = Array.isArray(data?.sandE)
        ? data.sandE.map((entry) => entry?.ACC_AccName || entry?.sand_ACCName || entry?.AccName || entry?.AccNames).filter(Boolean)
        : [];
      return names.join('، ') || data?.AccNames || data?.SandCat_Name || '';
    },
    client_business_name: (data) => getClientOrVendorName(data),
    vendor: () => '',
    client_bussiness_name_or_journal_name: (data) => getClientOrVendorName(data),
    spelled_amount: (data, user) => spellAmount(data.amount ?? data.Amount ?? 0, 'ar', currencyCode(data, user)),
    currency_code: (data, user) => currencyCode(data, user),
    currency_symbol: (data, user) => currencySymbol(data, user),
    reference: (data) => data.reference || data.Reference || '',
    treasury: (data) => getTreasuryName(data),
    note: (data) => {
      const comments = Array.isArray(data?.sandE)
        ? data.sandE.map((entry) => entry?.sand_comment).filter(Boolean)
        : [];
      return comments.join('\\n');
    },
    // Company and branch information fields
    company_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_name;
    },
    company_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_nameE;
    },
    company_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_address;
    },
    company_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    branch_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_name;
    },
    branch_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_nameE;
    },
    branch_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_address;
    },
    branch_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_addressE;
    },
    branch_email: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email;
    },
    branch_email_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email_en;
    },
    vat_number: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.vat_number;
    },
    CRN: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.CRN;
    },
    // Legacy fields for backward compatibility
    site_business_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_business_name;
    },
    business_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.business_name;
    },
    site_address1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address1;
    },
    site_address1_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    site_address2: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address2;
    },
    site_address2_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address2;
    },
    site_city: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_city;
    },
    site_state: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_state;
    },
    site_postal_code: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_postal_code;
    },
    site_bn1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1;
    },
    site_bn1_label: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1_label;
    },
    site_bn1_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_nameE;
    },
    site_bn1_label_en: () => 'Branch',
    // Add missing template parameters
    business_info: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return \`\${companyInfo.business_name}<br/>\${companyInfo.site_address1}<br/>\${companyInfo.site_city}\`;
    },
    client_info: (data) => getClientOrVendorName(data),
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbzwvdGV4dD48L3N2Zz4=',
    'logo-width': () => '100',
    'logo-height': () => '100',
    ...getDefaultSiteInfo()
  },

  // Bank Payment (دفعة بنكية)
  bank_payment: {
    voucher_title_ar: () => 'دفعة بنكية',
    voucher_title_en: () => 'Bank Payment',
    voucher_party_label_ar: () => 'تم الدفع إلى',
    voucher_party_label_en: () => 'Bank payment to',
    expense_id: (data) => data.Number || data.id || '',
    amount: (data, user) => formatDocumentAmount(data.amount || 0, data, user),
    date: (data) => formatDate(data.date || data.CreatedDate),
    client_business_name: (data) => getClientOrVendorName(data),
    vendor: () => '',
    client_bussiness_name_or_journal_name: (data) => getClientOrVendorName(data),
    spelled_amount: (data, user) => spellAmount(data.amount || 0, 'ar', currencyCode(data, user)),
    currency_code: (data, user) => currencyCode(data, user),
    currency_symbol: (data, user) => currencySymbol(data, user),
    reference: (data) => data.reference || data.Reference || '',
    treasury: (data) => getTreasuryName(data),
    note: (data) => buildNoteText(data),
    // Company and branch information fields
    company_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_name;
    },
    company_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_nameE;
    },
    company_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_address;
    },
    company_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    branch_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_name;
    },
    branch_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_nameE;
    },
    branch_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_address;
    },
    branch_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_addressE;
    },
    branch_email: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email;
    },
    branch_email_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email_en;
    },
    // Legacy fields for backward compatibility
    site_business_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_business_name;
    },
    business_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.business_name;
    },
    site_address1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address1;
    },
    site_address1_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    site_address2: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address2;
    },
    site_address2_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address2;
    },
    site_city: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_city;
    },
    site_state: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_state;
    },
    site_postal_code: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_postal_code;
    },
    site_bn1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1;
    },
    site_bn1_label: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1_label;
    },
    site_bn1_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_nameE;
    },
    site_bn1_label_en: () => 'Branch',
    // Add missing template parameters
    business_info: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return \`\${companyInfo.business_name}<br/>\${companyInfo.site_address1}<br/>\${companyInfo.site_city}\`;
    },
    client_info: (data) => getClientOrVendorName(data),
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbzwvdGV4dD48L3N2Zz4=',
    'logo-width': () => '100',
    'logo-height': () => '100',
    ...getDefaultSiteInfo()
  },

  // Bank Deposit (ايداع بنكي)
  bank_deposit: {
    voucher_title_ar: () => 'إيداع بنكي',
    voucher_title_en: () => 'Bank Deposit',
    voucher_party_label_ar: () => 'تم الإيداع من',
    voucher_party_label_en: () => 'Bank deposit from',
    expense_id: (data) => data.Number || data.id || '',
    amount: (data, user) => formatDocumentAmount(data.amount || 0, data, user),
    date: (data) => formatDate(data.date || data.CreatedDate),
    client_business_name: (data) => getClientOrVendorName(data),
    vendor: () => '',
    client_bussiness_name_or_journal_name: (data) => getClientOrVendorName(data),
    spelled_amount: (data, user) => spellAmount(data.amount || 0, 'ar', currencyCode(data, user)),
    currency_code: (data, user) => currencyCode(data, user),
    currency_symbol: (data, user) => currencySymbol(data, user),
    reference: (data) => data.reference || data.Reference || '',
    treasury: (data) => getTreasuryName(data),
    note: (data) => buildNoteText(data),
    // Company and branch information fields
    company_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_name;
    },
    company_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_nameE;
    },
    company_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_address;
    },
    company_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    branch_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_name;
    },
    branch_nameE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_nameE;
    },
    branch_address: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_address;
    },
    branch_addressE: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_addressE;
    },
    branch_email: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email;
    },
    branch_email_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_email_en;
    },
    // Legacy fields for backward compatibility
    site_business_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_business_name;
    },
    business_name: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.business_name;
    },
    site_address1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address1;
    },
    site_address1_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.company_addressE;
    },
    site_address2: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address2;
    },
    site_address2_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_address2;
    },
    site_city: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_city;
    },
    site_state: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_state;
    },
    site_postal_code: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_postal_code;
    },
    site_bn1: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1;
    },
    site_bn1_label: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.site_bn1_label;
    },
    site_bn1_en: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return companyInfo.branch_nameE;
    },
    site_bn1_label_en: () => 'Branch',
    // Add missing template parameters
    business_info: (data, user) => {
      const companyInfo = getCompanyInfo(user);
      return \`\${companyInfo.business_name}<br/>\${companyInfo.site_address1}<br/>\${companyInfo.site_city}\`;
    },
    client_info: (data) => getClientOrVendorName(data),
    logo: (data, user) => resolveCompanyLogoUrl(user) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbzwvdGV4dD48L3N2Zz4=',
    'logo-width': () => '100',
    'logo-height': () => '100',
    ...getDefaultSiteInfo()
  }
};

export async function mapDataToTemplateParams(docType, data, user = null) {
  const resolveMapper = (type, seen = new Set()) => {
    if (seen.has(type)) return {};
    seen.add(type);
    let map = PRINTABLE_PARAM_MAPPERS[String(type)] || {};
    if (typeof map === 'string') return resolveMapper(map, seen);
    if (!map.__inherit) return map;
    const { __inherit, ...childMap } = map;
    return { ...resolveMapper(__inherit, seen), ...childMap };
  };
  const map = resolveMapper(docType);

  const out = {};

  // Generic document support: expose entry columns plus JSON payload fields.
  // New document designs need only placeholders matching their configured field names.
  const payloads = [data, data?.data, data?.DataJson, data?.FormConfigSnapshotJson]
    .map((value) => {
      if (!value || typeof value !== 'object') {
        try { return JSON.parse(value); } catch { return {}; }
      }
      return value;
    })
    .filter((value) => value && typeof value === 'object' && !Array.isArray(value));
  payloads.forEach((payload) => Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && typeof value !== 'object') out[key] = value;
  }));
  out.created_at = out.created_at || formatDate(data?.CreatedAt || data?.created_at || data?.UpdatedAt);
  out.DocumentEntryID = out.DocumentEntryID || data?.DocumentEntryID || data?.ID || '';
  out.EntityID = out.EntityID || data?.EntityID || '';
  // Document entries store user fields in DataJson; flatten them into template params.
  if (typeof data?.DataJson === 'string') {
    try {
      const fields = JSON.parse(data.DataJson);
      if (fields && typeof fields === 'object' && !Array.isArray(fields)) Object.assign(out, fields);
    } catch {}
  }

  const logoUrl = resolveCompanyLogoUrl(user);
  const companyInfo = getCompanyInfo(user);

  // Pass all company data to all printable templates
  Object.assign(out, companyInfo);

  for (const [paramKey, rule] of Object.entries(map)) {
    try {
      if (typeof rule === 'function') {
        // Pass both data and user context to the mapping function
        if (rule.length > 1) {
          out[paramKey] = await rule(data, user);
        } else {
          out[paramKey] = rule(data);
        }
      } else if (typeof rule === 'string') {
        out[paramKey] = data?.[rule];
      }

      // Override with company information if it's a site field or new company/branch field
      if (paramKey.startsWith('site_') || paramKey.startsWith('company_') || paramKey.startsWith('branch_') || paramKey === 'business_name' || paramKey === 'footer') {
        if (companyInfo[paramKey] !== undefined) {
          out[paramKey] = companyInfo[paramKey];
        }
      }

      // Add logo URL
      if (paramKey === 'logo_url') {
        out.logo = logoUrl; // Map logo_url to logo for template compatibility
        out.logo_url = logoUrl; // Keep both for backward compatibility
      }

    } catch (e) {
      console.error(\`mapDataToTemplateParams - Error processing param \${paramKey}:\`, e);
      // ignore mapping error for this key
    }
  }

  // Ensure logo URL is always available
  if (!out.logo_url) {
    out.logo_url = logoUrl;
  }
  if (!out.logo) {
    out.logo = logoUrl;
  }

  const salesDocTypes = new Set(['sell_inv', 'sell_quote_draft', 'sell_order_draft', 'sell_return', 'sell_draft_normal', 'sell_draft_thermal']);
  const document = data.data || data;
  const entries = document.order_entries || document.Items || [];
  if (salesDocTypes.has(docType) && Array.isArray(entries) && entries.length) {
    const totals = sumInvoice(entries.map((row) => resolveLine(row, {
      reasonCodeID: document.ReasonCodeID,
      pricesIncludeVat: Boolean(document.PricesIncludeVAT || document.prices_include_vat),
      taxRatePercent: getDefaultVatRate(document, user)
    })), { discount: 0 });
    const documentLevelDiscount = documentDiscount(document);
    out.subtotal = formatDocumentAmount(totals.subtotal, document, user);
    out.total_tax = formatDocumentAmount(totals.vat, document, user);
    out.total_amount = formatDocumentAmount(Math.max(totals.subtotal - documentLevelDiscount + totals.vat, 0), document, user);
    out.total_without_vat = formatDocumentAmount(Math.max(totals.subtotal - documentLevelDiscount, 0), document, user);
    const code = currencyCode(document, user);
    out.spelled_amount = spellAmount(totals.total, 'both', code);
    out.spelled_amount_ar = spellAmountAr(totals.total, code);
    out.spelled_amount_en = spellAmountEn(totals.total, code);
    out.total_in_words = out.spelled_amount;
    out.total_in_words_ar = out.spelled_amount_ar;
    out.total_in_words_en = out.spelled_amount_en;
  }

  if (!out.logo && logoUrl) out.logo = logoUrl;
  return out;
}


`;export{n as default};
