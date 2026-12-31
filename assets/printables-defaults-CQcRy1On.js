const n=`{
  "printableTypes": [
    {
      "docType": "period_close",
      "name": "إقفال الفترة",
      "nameE": "Period Close",
      "default_html": "period_close_default_ar.txt",
      "params_path": null,
      "templates": [
        {
          "tempType": "period_close_default_ar",
          "name": "إقفال الفترة الافتراضي",
          "default_html": "period_close_default_ar.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "sell_inv",
      "name": "فواتير المبيعات",
      "nameE": "Sell Invoices",
      "default_html": "defulat_print_temp/sell_tax_invoice_ar_en.txt",
      "params_path": "defaults/sell_invoices.params.json",
      "templates": [
        {
          "tempType": "zacta_ar",
          "name": "فاتورة زكاة عربي",
          "default_html": "sell_invoices/Zacta_ar.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "sell_invoice_default_ar_en",
          "name": "فاتورة افتراضية عربي-إنجليزي",
          "default_html": "defulat_print_temp/sell_tax_invoice_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "sell_invoice_pro_ar_en",
          "name": "فاتورة احترافية عربي-إنجليزي",
          "default_html": "sell_invoices/tax_invoice_pro_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "sell_invoice_modern_ar_en",
          "name": "فاتورة حديثة عربي-إنجليزي",
          "default_html": "sell_invoices/tax_invoice_modern_ar_en.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "sell_order_draft",
      "name": "مسودة امر بيع",
      "nameE": "Sell Order Draft",
      "default_html": "sell_invoices/sell_order_draft_ar_en.txt",
      "params_path": "defaults/sell_invoices.params.json",
      "templates": [
        {
          "tempType": "sell_order_default_ar_en",
          "name": "امر بيع افتراضي عربي-إنجليزي",
          "default_html": "defulat_print_temp/order_invoice_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "sell_order_quotation_ar",
          "name": "عرض سعر عربي",
          "default_html": "sell_invoices/sell_order_quotation_ar.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "sell_order_pro_ar_en",
          "name": "امر بيع احترافي عربي-إنجليزي",
          "default_html": "sell_invoices/sell_order_draft_pro_ar_en.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "sell_quote_draft",
      "name": "مسودة عرض سعر",
      "nameE": "Quote Draft",
      "default_html": "defulat_print_temp/Quote_invoice_ar_en.txt",
      "params_path": "defaults/sell_invoices.params.json",
      "templates": [
        {
          "tempType": "sell_invoice_default_ar_en",
          "name": "فاتورة افتراضية عربي-إنجليزي",
          "default_html": "defulat_print_temp/Quote_invoice_ar_en.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "income_receipt",
      "name": "سند قبض",
      "nameE": "Income Receipt",
      "default_html": null,
      "params_path": "defaults/income_receipt.params.json",
      "templates": [
        {
          "tempType": "income_template_2_ar",
          "name": "القالب الاول",
          "default_html": "income_receipt/income_template_2_ar.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "exepnse_receipt",
      "name": "سند صرف",
      "nameE": "Expense Receipt",
      "default_html": "exepnse_receipt/exepnse_template_2_ar.txt",
      "params_path": "defaults/exepnse_receipt.params.json",
      "templates": [
        {
          "tempType": "exepnse_template_2_ar",
          "name": "القالب الاول",
          "default_html": "exepnse_receipt/exepnse_template_2_ar.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "bank_payment",
      "name": "دفعة بنكية",
      "nameE": "Bank Payment",
      "default_html": "exepnse_receipt/Template_expense_121.txt",
      "params_path": "defaults/exepnse_receipt.params.json",
      "templates": [
        {
          "tempType": "Template_expense_121",
          "name": "دفعة بنكية",
          "default_html": "exepnse_receipt/Template_expense_121.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "bank_deposit",
      "name": "ايداع بنكي",
      "nameE": "Bank Deposit",
      "default_html": "income_receipt/Template_income_123.txt",
      "params_path": "defaults/income_receipt.params.json",
      "templates": [
        {
          "tempType": "Template_income_123",
          "name": "ايداع بنكي",
          "default_html": "income_receipt/Template_income_123.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "client_payment",
      "name": "سند مدفوعات عميل",
      "nameE": "Client Payment",
      "default_html": null,
      "params_path": "defaults/client_payment.params.json",
      "templates": [
        {
          "tempType": "bahrain_voucher_a4_ar_en",
          "name": "سند بحريني عربي-إنجليزي",
          "default_html": "income_receipt/bahrain_payment_voucher_a4_ar_en.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "supplier_payment",
      "name": "سند مدفوعات مورد",
      "nameE": "Supplier Payment",
      "default_html": null,
      "params_path": "defaults/supplier_payment.params.json",
      "templates": [
        {
          "tempType": "bahrain_voucher_a4_ar_en",
          "name": "سند بحريني عربي-إنجليزي",
          "default_html": "income_receipt/bahrain_payment_voucher_a4_ar_en.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "barcode",
      "name": "ملصق باركود",
      "nameE": "Barcode",
      "default_html": null,
      "params_path": "defaults/barcode.params.json"
    },
    {
      "docType": "الاذون المخزنية",
      "name": "اذن مخزني",
      "nameE": "Warehouse Voucher",
      "default_html": null,
      "params_path": "defaults/warehouse_voucher.params.json"
    },
    {
      "docType": "القيود اليومية",
      "name": "قيد يومية",
      "nameE": "Daily Entries",
      "default_html": null,
      "params_path": "defaults/daily_entries.params.json"
    },
    {
      "docType": "sell_inv",
      "name": "فاتورة بيع",
      "nameE": "Sell Invoice",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "sell_draft_normal",
      "name": "مسودة بيع",
      "nameE": "Sell Draft (Normal)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "sell_return",
      "name": "فاتورة مرتجع",
      "nameE": "Sell Return",
      "default_html": "sell_invoices/sales_return_modern_ar_en.txt",
      "params_path": "defaults/sell_invoices.params.json",
      "templates": [
        {
          "tempType": "sell_return_default_ar_en",
          "name": "فاتورة مرتجع افتراضية عربي-إنجليزي",
          "default_html": "defulat_print_temp/sell_return_tax_invoice_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "sell_return_pro_ar_en",
          "name": "فاتورة مرتجع احترافية عربي-إنجليزي",
          "default_html": "sell_invoices/sell_return_pro_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "sell_return_modern_ar_en",
          "name": "فاتورة مرتجع حديثة عربي-إنجليزي",
          "default_html": "sell_invoices/sell_return_modern_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "sell_return_modern_ar_en",
          "name": "تصميم حديث عربي-إنجليزي",
          "default_html": "sell_invoices/sales_return_modern_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "sell_return_thermal_ar",
          "name": "مرتجع مبيعات حراري 80مم",
          "default_html": "sell_invoices/receipt_pos_ar.txt",
          "displaySize": "80mm"
        }
      ]
    },
    {
      "docType": "sell_return_draft_normal",
      "name": "مسودة مرتجع",
      "nameE": "Sell Return Draft (Normal)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "thermal_sell",
      "name": "فاتورة بيع (حراري)",
      "nameE": "Thermal Sell Invoice",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "sell_draft_thermal",
      "name": "مسودة بيع (حراري)",
      "nameE": "Sell Draft (Thermal)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "thermal_return",
      "name": "فاتورة مرتجع (حراري)",
      "nameE": "Thermal Return",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "sell_return_draft_thermal",
      "name": "مسودة مرتجع (حراري)",
      "nameE": "Sell Return Draft (Thermal)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "client_payment_normal",
      "name": "سند مدفوعات عميل",
      "nameE": "Client Payment (A4)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "client_payment_thermal",
      "name": "سند مدفوعات عميل (حراري)",
      "nameE": "Client Payment (Thermal)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "buy_inv",
      "name": "فاتورة مشتريات",
      "nameE": "Buy Invoice",
      "default_html": "sell_invoices/purchase_invoice_modern_ar_en.txt",
      "params_path": "defaults/buy_invoices.params.json",
      "templates": [
        {
          "tempType": "buy_invoice_default_ar_en",
          "name": "فاتورة مشتريات افتراضية عربي-إنجليزي",
          "default_html": "defulat_print_temp/buy_tax_invoice_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "buy_invoice_classic_ar",
          "name": "فاتورة مشتريات كلاسيكية عربي",
          "default_html": "buy_invoices/tax_invoice_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "buy_inv_modern_ar_en",
          "name": "تصميم حديث عربي-إنجليزي",
          "default_html": "sell_invoices/purchase_invoice_modern_ar_en.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "buy_draft_normal",
      "name": "مسودة مشتريات",
      "nameE": "Buy Draft (Normal)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "buy_return",
      "name": "فاتورة مرتجع مشتريات",
      "nameE": "Buy Return",
      "default_html": "sell_invoices/purchase_return_modern_ar_en.txt",
      "params_path": "defaults/buy_invoices.params.json",
      "templates": [
        {
          "tempType": "buy_return_default_ar_en",
          "name": "فاتورة مرتجع مشتريات افتراضية عربي-إنجليزي",
          "default_html": "defulat_print_temp/buy_return_tax_invoice_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "buy_return_classic_ar",
          "name": "فاتورة مرتجع مشتريات كلاسيكية عربي",
          "default_html": "buy_invoices/buy_return_tax_invoice_ar_en.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "buy_return_modern_ar_en",
          "name": "تصميم حديث عربي-إنجليزي",
          "default_html": "sell_invoices/purchase_return_modern_ar_en.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "buy_return_draft",
      "name": "مسودة مرتجع مشتريات",
      "nameE": "Buy Return Draft",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "supplier_payment_normal",
      "name": "سند مدفوعات مورد",
      "nameE": "Supplier Payment (A4)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "supplier_payment_thermal",
      "name": "سند مدفوعات مورد (حراري)",
      "nameE": "Supplier Payment (Thermal)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "store_voucher",
      "name": "إذن مخزني",
      "nameE": "Stock Voucher",
      "default_html": "store_voucher_default_ar.txt",
      "params_path": "defaults/warehouse_voucher.params.json"
    },
    {
      "docType": "warehouse_voucher",
      "name": "اذن مخزني",
      "nameE": "Warehouse Voucher",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "warehouse_voucher_no_price",
      "name": "اذن مخزني بدون سعر",
      "nameE": "Warehouse Voucher (No Price)",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "barcode_50x25",
      "name": "ملصق باركود 50x25",
      "nameE": "Barcode 50x25",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "barcode_40x20",
      "name": "ملصق باركود 40x20",
      "nameE": "Barcode 40x20",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "barcode_30x10",
      "name": "ملصق باركود 30x10",
      "nameE": "Barcode 30x10",
      "default_html": null,
      "params_path": null
    },
    {
      "docType": "daily_entry",
      "name": "قيد يومية",
      "nameE": "Daily Entry",
      "default_html": "القيود اليومية/daily_entry_modern_ar.txt",
      "params_path": "defaults/daily_entries.params.json",
      "templates": [
        {
          "tempType": "daily_entry_modern_ar",
          "name": "قيد يومية حديث",
          "default_html": "القيود اليومية/daily_entry_modern_ar.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "daily_entry_default_ar",
          "name": "قيد يومية افتراضي",
          "default_html": "القيود اليومية/قالب قيد يومية.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "daily_entry_company_ar",
          "name": "قيد يومية - بيانات الشركة",
          "default_html": "القيود اليومية/قالب قيد يومية - بيانات الشركة.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "daily_entry_local_currency_ar",
          "name": "قيد يومية - عرض العملة المحلية",
          "default_html": "القيود اليومية/قالب قيد يومية - عرض العملة المحلية.txt",
          "displaySize": "A4"
        },
        {
          "tempType": "daily_entry_tax_split_ar",
          "name": "قيد يومية مع فصل حسابات الضريبة",
          "default_html": "القيود اليومية/قالب قيد يومية مع فصل حسابات الضريبة.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "report_header",
      "name": "ترويسة التقارير",
      "nameE": "Reports Header",
      "default_html": "reports/report_header_ar_en.txt",
      "params_path": "defaults/report_header.params.json",
      "templates": [
        {
          "tempType": "report_header_default_ar_en",
          "name": "ترويسة التقارير (عربي-إنجليزي)",
          "default_html": "reports/report_header_ar_en.txt",
          "displaySize": "A4"
        }
      ]
    },
    {
      "docType": "pos_session_report",
      "name": "تقرير جلسة نقطة البيع",
      "nameE": "POS Session Report",
      "default_html": "session_report/pos_session_a4.txt",
      "params_path": "defaults/pos_session_report.params.json",
      "templates": [
        {
          "tempType": "pos_session_a4",
          "name": "تقرير جلسة A4 عربي-إنجليزي",
          "nameE": "Bilingual A4 POS Session Report",
          "default_html": "session_report/pos_session_a4.txt",
          "displaySize": "A4"
        }
      ]
    }
  ]
}
`;export{n as default};
