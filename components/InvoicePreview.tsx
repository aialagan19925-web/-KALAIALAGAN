
import React from 'react';
import { CompanyInfo, Invoice, InvoiceItem } from '../types';
import { numberToWords } from '../utils/numberToWords';

interface Props {
  company: CompanyInfo;
  invoice: Invoice;
}

const InvoicePreview: React.FC<Props> = ({ company, invoice }) => {
  const subTotal = invoice.items.reduce((sum, item) => sum + item.amount, 0);
  const totalTax = invoice.items.reduce((sum, item) => sum + item.cgst + item.sgst + item.igst, 0);
  const grandTotal = subTotal + totalTax;

  const isInterState = invoice.customer && company.gstin.substring(0, 2) !== invoice.customer.gstin.substring(0, 2);

  return (
    <div id="invoice-preview" className="a4-container border-[2px] border-slate-900 mx-auto text-[13px] leading-tight text-slate-900 bg-white shadow-none">
      {/* Title Header */}
      <div className="text-center border-b-[2px] border-slate-900 py-4 mb-4 bg-slate-50">
        <h1 className="text-2xl font-black tracking-[0.2em] uppercase mb-1">TAX INVOICE</h1>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">(Under GST Rules, 2017)</p>
      </div>

      {/* Identity Grid */}
      <div className="grid grid-cols-2 border-b-[2px] border-slate-900 pb-5 mb-5">
        <div className="pr-6 border-r-[1px] border-slate-300">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Service Provider</p>
          <h2 className="text-xl font-black uppercase text-slate-900 mb-1">{company.name}</h2>
          <p className="whitespace-pre-wrap font-medium leading-relaxed text-slate-700">{company.address}</p>
          <div className="mt-3 py-1 px-3 bg-slate-900 text-white inline-block rounded font-mono font-bold text-xs uppercase tracking-tighter">
            GSTIN: {company.gstin}
          </div>
          <div className="mt-3 flex space-x-4 text-[11px] font-bold text-slate-500">
            {company.email && <span>Email: {company.email}</span>}
            {company.phone && <span>Ph: {company.phone}</span>}
          </div>
        </div>
        <div className="pl-8 flex flex-col justify-center">
          <div className="grid grid-cols-2 gap-y-3">
            <span className="font-black uppercase text-[10px] text-slate-400">Invoice Number</span>
            <span className="font-bold text-slate-900">{invoice.invoiceNo}</span>
            <span className="font-black uppercase text-[10px] text-slate-400">Date of Issue</span>
            <span className="font-bold text-slate-900">{new Date(invoice.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
            <span className="font-black uppercase text-[10px] text-slate-400">Place of Supply</span>
            <span className="font-bold text-slate-900">{invoice.placeOfSupply || 'Registered State'}</span>
            <span className="font-black uppercase text-[10px] text-slate-400">Reverse Charge</span>
            <span className="font-bold text-slate-900 uppercase">{invoice.reverseCharge ? 'Yes' : 'No'}</span>
          </div>
        </div>
      </div>

      {/* Recipient Details */}
      <div className="grid grid-cols-2 border-b-[2px] border-slate-900 pb-5 mb-5">
        <div className="pr-6">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Bill To (Recipient Details)</p>
          {invoice.customer ? (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <p className="font-black uppercase text-slate-900 mb-1">{invoice.customer.name}</p>
              <p className="whitespace-pre-wrap text-slate-600 font-medium">{invoice.customer.address}</p>
              <p className="mt-3 font-mono font-bold text-indigo-700">GSTIN: {invoice.customer.gstin}</p>
              <p className="text-[11px] font-bold text-slate-500 mt-1 uppercase tracking-widest">State: {invoice.customer.state} ({invoice.customer.stateCode})</p>
            </div>
          ) : (
            <p className="text-slate-400 italic">No customer selected</p>
          )}
        </div>
        <div className="pl-8">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Ship To (Consignee Details)</p>
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 border-dashed">
             <p className="italic text-slate-400 font-medium">Recipient details are identical for this transaction.</p>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="min-h-[420px]">
        <table className="w-full border-collapse border-[1px] border-slate-900 text-[11px]">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="border-[1px] border-slate-900 p-2 w-10 text-center">#</th>
              <th className="border-[1px] border-slate-900 p-2 text-left uppercase tracking-widest">Description of Services</th>
              <th className="border-[1px] border-slate-900 p-2 w-20 text-center uppercase tracking-widest">HSN/SAC</th>
              <th className="border-[1px] border-slate-900 p-2 w-16 text-center uppercase tracking-widest">Qty</th>
              <th className="border-[1px] border-slate-900 p-2 w-20 text-right uppercase tracking-widest">Rate</th>
              {!isInterState ? (
                <>
                  <th className="border-[1px] border-slate-900 p-2 w-20 text-right uppercase tracking-widest">CGST</th>
                  <th className="border-[1px] border-slate-900 p-2 w-20 text-right uppercase tracking-widest">SGST</th>
                </>
              ) : (
                <th className="border-[1px] border-slate-900 p-2 w-20 text-right uppercase tracking-widest">IGST</th>
              )}
              <th className="border-[1px] border-slate-900 p-2 w-24 text-right uppercase tracking-widest">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, index) => (
              <tr key={item.id} className="h-10">
                <td className="border-[1px] border-slate-900 p-2 text-center font-bold text-slate-400">{index + 1}</td>
                <td className="border-[1px] border-slate-900 p-2 font-black uppercase text-slate-800">{item.description}</td>
                <td className="border-[1px] border-slate-900 p-2 text-center font-mono">{item.hsn}</td>
                <td className="border-[1px] border-slate-900 p-2 text-center font-bold">{item.qty}</td>
                <td className="border-[1px] border-slate-900 p-2 text-right">{item.rate.toFixed(2)}</td>
                {!isInterState ? (
                  <>
                    <td className="border-[1px] border-slate-900 p-2 text-right">
                      <div className="text-[9px] text-slate-400">@{item.gstPercent/2}%</div>
                      <span className="font-bold">{item.cgst.toFixed(2)}</span>
                    </td>
                    <td className="border-[1px] border-slate-900 p-2 text-right">
                      <div className="text-[9px] text-slate-400">@{item.gstPercent/2}%</div>
                      <span className="font-bold">{item.sgst.toFixed(2)}</span>
                    </td>
                  </>
                ) : (
                  <td className="border-[1px] border-slate-900 p-2 text-right">
                    <div className="text-[9px] text-slate-400">@{item.gstPercent}%</div>
                    <span className="font-bold">{item.igst.toFixed(2)}</span>
                  </td>
                )}
                <td className="border-[1px] border-slate-900 p-2 text-right font-black text-slate-900 bg-slate-50/50">{item.total.toFixed(2)}</td>
              </tr>
            ))}
            {/* Filler rows */}
            {Array.from({ length: Math.max(0, 10 - invoice.items.length) }).map((_, i) => (
              <tr key={`fill-${i}`} className="h-10">
                {Array.from({ length: isInterState ? 6 : 7 }).map((_, j) => (
                  <td key={j} className="border-[1px] border-slate-900 p-2"></td>
                ))}
              </tr>
            ))}
            {/* Final Totals */}
            <tr className="bg-slate-100 font-black">
              <td colSpan={4} className="border-[1px] border-slate-900 p-3 text-right uppercase tracking-widest text-[10px]">Taxable Subtotal</td>
              <td colSpan={isInterState ? 2 : 3} className="border-[1px] border-slate-900 p-3 text-right">₹{subTotal.toFixed(2)}</td>
            </tr>
            <tr className="bg-slate-200 font-black text-[15px]">
              <td colSpan={4} className="border-[1px] border-slate-900 p-4 text-right uppercase tracking-[0.3em] text-[11px] text-indigo-900">Final Grand Total</td>
              <td colSpan={isInterState ? 2 : 3} className="border-[1px] border-slate-900 p-4 text-right bg-indigo-900 text-white">
                ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Payment Summary */}
      <div className="mt-8 grid grid-cols-2 gap-10">
        <div>
          <p className="font-black text-[10px] uppercase text-slate-400 tracking-widest mb-2 underline">Amount in Words:</p>
          <p className="italic font-bold text-slate-900 leading-tight border-l-4 border-slate-900 pl-3">{numberToWords(grandTotal)}</p>
          
          <div className="mt-10 p-4 bg-slate-50 border border-slate-200 rounded-xl">
             <p className="text-[9px] font-black uppercase tracking-widest mb-2 text-slate-400">Terms & Declaration</p>
             <ul className="text-[10px] space-y-1 font-bold text-slate-600 list-disc pl-4">
                <li>We declare that this invoice shows the actual price of the services described and that all particulars are true and correct.</li>
                <li>Certified that all services are performed under legal CA registration.</li>
                <li>Payments are strictly non-refundable.</li>
             </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-end">
          <div className="text-center w-full max-w-[280px]">
            <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-16">For {company.name}</p>
            <div className="border-t-[2px] border-slate-900 pt-2">
              <p className="font-black uppercase tracking-widest text-slate-900">Authorised Signatory</p>
              <p className="text-[8px] font-bold text-slate-400 italic">This is a system-authenticated digital invoice.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
