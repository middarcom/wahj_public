const n=`<!DOCTYPE html
    PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">

<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <title>Invoice Template</title>
</head>
<style type="text/css">
    * {
        margin: 0;
        padding: 0;
    }

    body {
        background: transparent;
        font: 12px "Tahoma", Arial, Helvetica, sans-serif;
        direction: rtl;
        text-align: right;
    }

    .invoice-wrap {
        width: 660px;
        margin: 0 auto;
        background: #fff;
        color: #000;
    }

    .invoice-inner {
        margin: 0 30px;
        padding: 20px 0;
    }

    .invoice-address {
        border-top: 3px double #000000;
        margin: 35px 0;
        padding-top: 25px;
    }

    bold_title {
        font-weight: bold;
    }

    big_title {
        font-size: 18px;
        font-weight: 100;
    }

    .bussines-name {
        font-size: 18px;
        font-weight: 100;
    }

    .invoice-name {
        font-size: 22px;
        font-weight: 700;
    }

    .listing-table th {
        background-color: #e5e5e5;
        border-bottom: 1px solid #555555;
        border-top: 1px solid #555555;
        font-weight: bold;
        text-align: right;
        padding: 6px 4px;
    }

    .listing-table td {
        border-bottom: 1px solid #555555;
        text-align: right;
        padding: 5px 6px;
        vertical-align: top;
    }

    .total-table td {
        border-right: 1px solid #555555;
    }

    .total-row {
        background-color: #e5e5e5;
        border-bottom: 1px solid #555555;
        border-top: 1px solid #555555;
        font-weight: bold;
    }

    .row-items {
        margin: 5px 0;
        display: block;
    }

    .notes-block {
        margin: 50px 0 0 0;
    }

    tr,
    td,
    th {
        page-break-inside: avoid !important;
    }

    #business_info {
        line-height: 1.4;
    }

    #listing_table th:last-child,
    #listing_table td:last-child {
        border-left: 1px solid #555555;
    }

    #label_subtotal {
        width: 65px;
    }

    #label_field3,
    #label_field4 {
        width: 55px;
    }

    #items-list>table:nth-child(2) tr td:nth-child(1) {
        width: 60%;
    }

    #listing_table th,
    #listing_table td {
        text-align: center;
    }

    #listing_table th:nth-child(2),
    #listing_table td:nth-child(2) {
        text-align: right;
    }

    .invoice-inner {
        margin: 0 25px;
    }

    /* th#label_field5,
    #listing_table td:nth-child(5) {
      display: none;
    } */
    .qr-code img {
        margin-top: 10px;
    }

    .hidden {
        display: none
    }

   
.label_unit_price, .label_quantity, .item_discount, .label_tax_percent, .label_tax_value {
        white-space: nowrap;
        direction: rtl
}
.label_subtotal, .label_unit_price {
direction: ltr !important;
}

#items-list>table:nth-child(2) tr td:last-child {
    direction: rtl;
}
#items-list table:nth-child(2) tr td:last-child{
white-space:nowrap;
}
#label_unit_price, #label_quantity, #item_discount, #label_tax_percent, #label_tax_value{
width: 50px;
}
#label_subtotal{width: 70px;}
#total_before_tax, .total_before_tax {
    display: none;
}
.total_before_tax, #total_before_tax {display:table-cell}
  /* To fix content ovrlaping the thead try remove the comment from the below style */
  /* thead, tfoot {
  display: table-row-group;
}
#listing_table tr, #listing_table td {
page-break-inside: auto !important
} */
</style>

<body>
    <div class="invoice-wrap">
        {%html_sticky_header%}
        <div class="invoice-inner">
            <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                    <td align="right" valign="top">
                        <img id="logo" class="editable-area" src="{%logo%}" width="{%logo-width%}"
                            height="{%logo-height%}" />
                    </td>
                    <td align="right" valign="top">
                        <div id="business_info" class="editable-area">
                            {%business_info%}
                        </div>
                    </td>
                    <td valign="top" align="left">
                        <p id="invoice_title" class="editable-area invoice-name">
                            {%invoice_title%}
                        </p>
                        <div class="qr-code">{%sa_qr_code_image%}<br /></div>
                    </td>
                </tr>
            </table>

            <div class="invoice-address">
                <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                        <td width="50%" align="right" valign="top">
                            <table border="0" cellspacing="0" cellpadding="0">
                                <tr>
                                    <td valign="top" style="float: right">
                                        <strong id="field1" class="editable-area">{%field1%}</strong>
                                    </td>
                                    <td style="padding-right: 20px" valign="top">
                                        <div id="client_info" class="editable-area">
                                            {%client_info%}
                                        </div>
                                    </td>
                                </tr>
                                <tr id="shipping_options" style="display: none">
                                    <td valign="top" style="float: right">
                                        <br /><strong id="label_ship" class="editable-area">{%label_ship%}</strong>
                                    </td>
                                    <td style="padding-right: 20px" valign="top">
                                        <br />
                                        <div id="ship_info" class="editable-area">
                                            {%ship_info%}
                                        </div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                        <td width="50%" valign="top" align="left">
                            <table id="invoice_basics" border="0" cellspacing="0" cellpadding="0" align="left">
                                <tr>
                                    <td align="left">
                                        <strong class="editable-area"
                                            id="label_invoice_no">{%label_invoice_no%}</strong>
                                    </td>
                                    <td style="padding-right: 20px" align="right">
                                        {%invoice_number%}
                                    </td>
                                </tr>
                                <tr {%refund_invoice_number_condition%}>
                                    <td align="right">
                                        <strong class="editable-area"
                                            id="refund_label_invoice_no">{%refund_invoice_no_title%}</strong>
                                    </td>
                                    <td style="padding-left: 20px" align="left">
                                        {%refund_invoice_number%}
                                    </td>
                                </tr>
                                <!-- InvoiceDate -->
                                <tr>
                                    <td align="left">
                                        <strong class="editable-area" id="label_date">{%label_date%}</strong>
                                    </td>
                                    <td style="padding-right: 20px" align="right">
                                        {%invoice_date%}
                                    </td>
                                </tr>
                                <!-- /InvoiceDate -->
                            </table>
                            <custom_field id="custom_fields" style="clear: both" class="editable-area" border="0"
                                cellspacing="0" cellpadding="0" align="left">
                                {%custom_fields%}
                            </custom_field>
                        </td>
                    </tr>
                </table>
            </div>

            <div id="items-list">{%items_list%}</div>

            <div class="notes-block">
                <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                        <td>
                            <div style="font-style: italic" class="editable-area" id="footer">
                                {%footer%}
                            </div>
                        </td>
                    </tr>
                </table>
            </div>
            <br />
        </div>
        <div style="display: none">
            <div id="discount">{%discount%}</div>
            <div id="item-discount">{%item-discount-total%}</div>
        </div>

        {%html_sticky_footer%}
    </div>
<script>
        function resetColumnsClass(column_id, table_id) {
            var table = document.getElementById(table_id);
            var thElements = table.getElementsByTagName('th');
            var columnIndex = -1;
            for (var i = 0; i < thElements.length; i++) {
                if (thElements[i].id === column_id) {
                    columnIndex = i;
                    break;
                }
            }

            if (columnIndex !== -1) {
                for (var j = 1, row; row = table.rows[j]; j++) {
                    var cell = row.cells[columnIndex];
                    if (cell) {
                        cell.className = column_id;
                    }
                }
            } else {
                console.log('Column with id ' + column_id + ' not found.');
            }
        }


        function resetTableColumns(table_id){
            var table = document.getElementById(table_id);
            var thElements = table.getElementsByTagName('th');
            for(var i =0; i<thElements.length; i++){
                var thId = thElements[i].id
                resetColumnsClass(thId, table_id)
            }
        }

function checkForDiscountCoulmn(){
// Get the table element by its ID
var table = document.getElementById('listing_table');

// Ensure the table exists
if (table) {
    // Get all the <th> elements within the table
    var thElements = table.getElementsByTagName('th');

    for (var i = 0; i < thElements.length; i++) {
        var th = thElements[i];

        // Check if the <th> has the ID 'label_subtotal' and it's not the last <th> in the table
        if (th.id === 'label_subtotal' && i !== thElements.length - 1) {
            // Change the ID to 'item_discount'
            th.id = 'item_discount';
        }
    }
}
}

function formatNumber(num) {
  if (typeof num !== 'number') {
    return '';
  }

  // Round for display and convert to fixed string
  var fixed = num.toFixed(Number(getComputedStyle(document.documentElement).getPropertyValue('--money-digits').trim() || 2));

  // Split into integer and decimal parts
  var parts = fixed.split('.');
  var integerPart = parts[0];
  var decimalPart = parts[1];

  // Add thousand separators to integer part
  var withCommas = '';
  var count = 0;

  for (var i = integerPart.length - 1; i >= 0; i--) {
    withCommas = integerPart.charAt(i) + withCommas;
    count++;
    if (count % 3 === 0 && i !== 0) {
      withCommas = ',' + withCommas;
    }
  }

  // Combine and return
  return decimalPart ? withCommas + '.' + decimalPart : withCommas;
}


        function isLabelUnitPriceAfterLabelQuantity() {
            var ths = document.getElementsByTagName('th');
            var label_unit_price, label_quantity;

            for (var i = 0; i < ths.length; i++) {
                if (ths[i].id == 'label_unit_price') {
                    label_unit_price = ths[i];
                } else if (ths[i].id == 'label_quantity') {
                    label_quantity = ths[i];
                }
            }

            if (label_unit_price && label_quantity) {
                var currentElement = label_quantity;
                while (currentElement = currentElement.nextSibling) {
                    if (currentElement == label_unit_price) {
                        return true;
                    }
                }
            }
            return false;
        }

function calcTotalBeforeTax() {
    var table = document.getElementById('listing_table');

    // Add header cell
    var headerRow = table.getElementsByTagName('thead')[0].getElementsByTagName('tr')[0];
    var qtyCell = headerRow.querySelector('#label_quantity');
    var priceCell = headerRow.querySelector('#label_unit_price');
    var isPriceAfterQty = isLabelUnitPriceAfterLabelQuantity();

    var newHeaderCell = document.createElement('th');
    newHeaderCell.setAttribute('width', '80');
    newHeaderCell.setAttribute('bgcolor', '#e5e5e5');
    newHeaderCell.setAttribute('class', 'editable-area col-8');
    newHeaderCell.setAttribute('id', 'total_before_tax');
    newHeaderCell.innerHTML = 'المجموع قبل الضريبة';

    // Insert header cell after qty or price
    if (isPriceAfterQty) {
        if (priceCell.nextSibling) {
            headerRow.insertBefore(newHeaderCell, priceCell.nextSibling);
        } else {
            headerRow.appendChild(newHeaderCell);
        }
    } else {
        if (qtyCell.nextSibling) {
            headerRow.insertBefore(newHeaderCell, qtyCell.nextSibling);
        } else {
            headerRow.appendChild(newHeaderCell);
        }
    }

    // Add data cells
    var rows = table.getElementsByTagName('tbody')[0].getElementsByTagName('tr');
    for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        var qtyDataCell = row.querySelector('.label_quantity');
        var priceDataCell = row.querySelector('.label_unit_price');

        var subtotalCell = row.querySelector('.label_subtotal');
        var taxValueCell = row.querySelector('.label_tax_value');

        var subtotal = parseFloat(subtotalCell.textContent.replace(/,|\\s/g, ''));
        var taxValue = parseFloat(taxValueCell.textContent.replace(/,|\\s/g, ''));

        var totalBeforeTax = subtotal - taxValue;

        var newDataCell = document.createElement('td');
        newDataCell.className = 'total_before_tax';
        newDataCell.textContent = formatNumber(totalBeforeTax) 

        // Insert data cell after qty or price
        var referenceCell = isPriceAfterQty ? priceDataCell : qtyDataCell;
        if (referenceCell.nextSibling) {
            row.insertBefore(newDataCell, referenceCell.nextSibling);
        } else {
            row.appendChild(newDataCell);
        }
    }
}
try{checkForDiscountCoulmn();resetTableColumns('listing_table');calcTotalBeforeTax()}catch(e){}
<\/script>
</body>

</html>`;export{n as default};
