
import React, { useState, useEffect, useMemo } from 'react';
import { CompanyInfo, Customer, Product, Invoice, AppView, InvoiceItem } from './types';
import InvoicePreview from './components/InvoicePreview';
import { Plus, Users, Box, Building, FileText, LayoutDashboard, Printer, ChevronLeft, Save, Trash2, X, CheckCircle2, Eye } from 'lucide-react';

const INITIAL_COMPANY: CompanyInfo = {
  name: 'TAX CONSULTANTS & CO.',
  address: '123 Business Hub, MG Road,\nBangalore, Karnataka - 560001',
  gstin: '29AAAAA0000A1Z5',
  email: 'info@taxconsultants.com',
  phone: '+91 9876543210'
};

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('DASHBOARD');
  const [company, setCompany] = useState<CompanyInfo>(INITIAL_COMPANY);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  
  const [customerForm, setCustomerForm] = useState({ name: '', address: '', gstin: '', state: 'Local', stateCode: '29' });
  const [productForm, setProductForm] = useState({ name: '', hsn: '', rate: '', gstPercent: '18' });

  const [activeInvoice, setActiveInvoice] = useState<Invoice | null>(null);

  // Load data ONCE on mount
  useEffect(() => {
    const storedCompany = localStorage.getItem('ca_company');
    const storedCustomers = localStorage.getItem('ca_customers');
    const storedProducts = localStorage.getItem('ca_products');
    const storedInvoices = localStorage.getItem('ca_invoices');

    if (storedCompany) setCompany(JSON.parse(storedCompany));
    if (storedCustomers) setCustomers(JSON.parse(storedCustomers));
    if (storedProducts) setProducts(JSON.parse(storedProducts));
    if (storedInvoices) setInvoices(JSON.parse(storedInvoices));
  }, []);

  // Sync to Storage
  useEffect(() => { localStorage.setItem('ca_company', JSON.stringify(company)); }, [company]);
  useEffect(() => { localStorage.setItem('ca_customers', JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem('ca_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('ca_invoices', JSON.stringify(invoices)); }, [invoices]);

  const handleSaveInvoice = (invoice: Invoice) => {
    const updatedInvoices = [...invoices, invoice];
    setInvoices(updatedInvoices);
    localStorage.setItem('ca_invoices', JSON.stringify(updatedInvoices));
    setActiveInvoice(invoice);
    setView('VIEW_INVOICE');
  };

  const handlePrint = () => {
    window.focus();
    // Delay ensures browser has focused the window before print dialog
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const startNewInvoice = () => {
    const nextNum = invoices.length + 1;
    const inv: Invoice = {
      invoiceNo: `2025-26/${String(nextNum).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      customer: null,
      items: [],
      reverseCharge: false,
      placeOfSupply: ''
    };
    setActiveInvoice(inv);
    setView('CREATE_INVOICE');
  };

  const saveCustomer = () => {
    if (!customerForm.name || !customerForm.gstin) return;
    setCustomers(prev => [...prev, { id: crypto.randomUUID(), ...customerForm }]);
    setIsCustomerModalOpen(false);
    setCustomerForm({ name: '', address: '', gstin: '', state: 'Local', stateCode: '29' });
  };

  const saveProduct = () => {
    if (!productForm.name || !productForm.rate) return;
    setProducts(prev => [...prev, {
      id: crypto.randomUUID(),
      name: productForm.name,
      hsn: productForm.hsn,
      rate: parseFloat(productForm.rate),
      unit: 'Nos',
      gstPercent: parseFloat(productForm.gstPercent)
    }]);
    setIsProductModalOpen(false);
    setProductForm({ name: '', hsn: '', rate: '', gstPercent: '18' });
  };

  const sortedInvoices = useMemo(() => [...invoices].reverse(), [invoices]);

  return (
    <div className="min-h-screen flex bg-slate-50 no-print font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col p-6 space-y-2 no-print shrink-0 shadow-sm z-20">
        <div className="mb-10 px-2 flex items-center text-indigo-900">
           <div className="bg-indigo-600 p-2.5 rounded-xl text-white mr-3 shadow-lg shadow-indigo-200">
              <FileText size={22} strokeWidth={3} />
           </div>
           <div>
              <h1 className="text-xl font-black leading-none tracking-tight">TAX INVOICE</h1>
              <p className="text-[9px] text-slate-400 font-black tracking-[0.2em] uppercase">CA Professional</p>
           </div>
        </div>

        <nav className="flex-1 space-y-1">
          <button onClick={() => setView('DASHBOARD')} className={`flex items-center space-x-3 w-full p-3.5 rounded-xl transition-all ${view === 'DASHBOARD' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'hover:bg-indigo-50 text-slate-600'}`}>
            <LayoutDashboard size={20} />
            <span className="font-bold">Dashboard</span>
          </button>
          <button onClick={startNewInvoice} className={`flex items-center space-x-3 w-full p-3.5 rounded-xl transition-all ${view === 'CREATE_INVOICE' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'hover:bg-indigo-50 text-slate-600'}`}>
            <Plus size={20} />
            <span className="font-bold">Create Bill</span>
          </button>
          
          <div className="pt-8 pb-3 px-3">
            <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Administration</p>
          </div>
          
          <button onClick={() => setView('MASTER_COMPANY')} className={`flex items-center space-x-3 w-full p-3.5 rounded-xl transition-all ${view === 'MASTER_COMPANY' ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50 text-slate-600'}`}>
            <Building size={20} />
            <span className="font-medium">Office Profile</span>
          </button>
          <button onClick={() => setView('MASTER_CUSTOMERS')} className={`flex items-center space-x-3 w-full p-3.5 rounded-xl transition-all ${view === 'MASTER_CUSTOMERS' ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50 text-slate-600'}`}>
            <Users size={20} />
            <span className="font-medium">Clients</span>
          </button>
          <button onClick={() => setView('MASTER_PRODUCTS')} className={`flex items-center space-x-3 w-full p-3.5 rounded-xl transition-all ${view === 'MASTER_PRODUCTS' ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50 text-slate-600'}`}>
            <Box size={20} />
            <span className="font-medium">SAC Catalog</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto relative">
        {view === 'DASHBOARD' && (
          <div className="p-10 max-w-5xl mx-auto animate-in">
            <div className="flex justify-between items-end mb-10">
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Billing Dashboard</h2>
                <p className="text-slate-500 font-medium">Professional history for {company.name}</p>
              </div>
              <button onClick={startNewInvoice} className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center">
                <Plus size={22} className="mr-2" /> New Bill
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 mb-12">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">Bills Issued</p>
                <h3 className="text-5xl font-black text-slate-900">{invoices.length}</h3>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">Client Records</p>
                <h3 className="text-5xl font-black text-slate-900">{customers.length}</h3>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">Total SACs</p>
                <h3 className="text-5xl font-black text-slate-900">{products.length}</h3>
              </div>
            </div>
            
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Recent Transactions</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                    <tr>
                      <th className="px-8 py-5">Bill No</th>
                      <th className="px-8 py-5">Client</th>
                      <th className="px-8 py-5">Date</th>
                      <th className="px-8 py-5">Value</th>
                      <th className="px-8 py-5 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedInvoices.map((inv, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-8 py-5 font-black text-indigo-700">{inv.invoiceNo}</td>
                        <td className="px-8 py-5 font-bold text-slate-700">{inv.customer?.name}</td>
                        <td className="px-8 py-5 text-slate-500 font-medium">{new Date(inv.date).toLocaleDateString()}</td>
                        <td className="px-8 py-5 font-black text-slate-900">₹{inv.items.reduce((s, i) => s + i.total, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                        <td className="px-8 py-5">
                          <div className="flex justify-center space-x-3">
                            <button onClick={() => { setActiveInvoice(inv); setView('VIEW_INVOICE'); }} className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                              <Eye size={18} />
                            </button>
                            <button onClick={() => { setActiveInvoice(inv); setView('VIEW_INVOICE'); setTimeout(handlePrint, 500); }} className="p-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-800 hover:text-white transition-all shadow-sm">
                              <Printer size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {invoices.length === 0 && (
                      <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400 font-medium italic">No transactions yet. Start by creating a new bill.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {view === 'MASTER_COMPANY' && (
          <div className="p-10 max-w-3xl mx-auto animate-in">
             <div className="bg-white p-12 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
                <h2 className="text-3xl font-black mb-10 flex items-center text-slate-900"><Building className="mr-4 text-indigo-600" /> Office Profile</h2>
                <div className="space-y-8">
                  <div className="grid grid-cols-1 gap-8">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Professional Firm Name</label>
                      <input type="text" value={company.name} onChange={e => setCompany({...company, name: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl p-4 focus:border-indigo-600 outline-none font-bold text-lg" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Registered Office Address</label>
                      <textarea value={company.address} onChange={e => setCompany({...company, address: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl p-4 focus:border-indigo-600 outline-none font-medium h-32" />
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Firm GSTIN</label>
                        <input type="text" value={company.gstin} onChange={e => setCompany({...company, gstin: e.target.value.toUpperCase()})} className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl p-4 focus:border-indigo-600 outline-none font-mono font-bold uppercase" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Contact Detail</label>
                        <input type="text" value={company.phone} onChange={e => setCompany({...company, phone: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl p-4 focus:border-indigo-600 outline-none font-bold" />
                      </div>
                    </div>
                  </div>
                  <div className="pt-10 flex justify-end">
                    <button onClick={() => { alert("Settings updated!"); setView('DASHBOARD'); }} className="bg-indigo-600 text-white px-12 py-4 rounded-2xl font-black shadow-xl hover:bg-indigo-700 flex items-center">
                      <CheckCircle2 className="mr-3" /> Save Changes
                    </button>
                  </div>
                </div>
             </div>
          </div>
        )}

        {view === 'CREATE_INVOICE' && activeInvoice && (
          <div className="p-10 max-w-6xl mx-auto animate-in space-y-8">
             <div className="flex items-center justify-between">
                <div><h2 className="text-3xl font-black text-slate-900 tracking-tight">Draft Tax Invoice</h2><p className="text-slate-500 font-medium">Issue professional invoice from {company.name}</p></div>
                <div className="flex space-x-4">
                  <button onClick={() => setView('DASHBOARD')} className="px-6 py-3.5 bg-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-300">Discard</button>
                  <button onClick={() => handleSaveInvoice(activeInvoice)} className="px-10 py-3.5 bg-indigo-600 text-white rounded-2xl font-black shadow-2xl shadow-indigo-100 hover:bg-indigo-700 flex items-center"><Save className="mr-2" /> Save & Finalize</button>
                </div>
             </div>

             <div className="grid grid-cols-3 gap-10">
                <div className="col-span-2 space-y-8">
                   <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
                      <div className="flex justify-between items-center mb-8 pb-6 border-b border-slate-50">
                        <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm flex items-center"><Box className="mr-3 text-indigo-600" /> Particulars</h3>
                        <select className="bg-slate-50 border-none rounded-2xl px-5 py-3 font-bold text-sm cursor-pointer hover:bg-slate-100 transition-all" onChange={(e) => {
                          const product = products.find(p => p.id === e.target.value);
                          if (product) {
                            const isInter = activeInvoice.customer && company.gstin.substring(0, 2) !== activeInvoice.customer.gstin.substring(0, 2);
                            const amount = product.rate * 1;
                            const cgst = isInter ? 0 : (amount * (product.gstPercent / 2)) / 100;
                            const sgst = isInter ? 0 : (amount * (product.gstPercent / 2)) / 100;
                            const igst = isInter ? (amount * product.gstPercent) / 100 : 0;
                            const newItem = { id: crypto.randomUUID(), productId: product.id, description: product.name, hsn: product.hsn, qty: 1, rate: product.rate, amount, gstPercent: product.gstPercent, cgst, sgst, igst, total: amount + cgst + sgst + igst };
                            setActiveInvoice({...activeInvoice, items: [...activeInvoice.items, newItem]});
                          }
                          e.target.value = '';
                        }}>
                          <option value="">+ Add Service Item</option>
                          {products.map(p => <option key={p.id} value={p.id}>{p.name} (₹{p.rate})</option>)}
                        </select>
                      </div>
                      <table className="w-full">
                         <thead className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-50">
                            <tr><th className="pb-4 text-left">Description</th><th className="pb-4 text-center w-24">Qty</th><th className="pb-4 text-right w-32">Rate</th><th className="pb-4 text-right w-32">Total</th><th className="pb-4 w-12"></th></tr>
                         </thead>
                         <tbody className="divide-y divide-slate-50">
                            {activeInvoice.items.length === 0 ? (<tr><td colSpan={5} className="py-20 text-center text-slate-400 italic font-medium">Add services from the SAC catalog to populate this invoice.</td></tr>) : (
                              activeInvoice.items.map((item, idx) => (
                                <tr key={item.id} className="group">
                                  <td className="py-6"><p className="font-bold text-slate-900">{item.description}</p><p className="text-[10px] font-mono text-slate-400">SAC: {item.hsn}</p></td>
                                  <td className="py-6 text-center"><input type="number" value={item.qty} onChange={(e) => {
                                    const qty = parseFloat(e.target.value) || 0;
                                    const updated = [...activeInvoice.items];
                                    const isInter = activeInvoice.customer && company.gstin.substring(0, 2) !== activeInvoice.customer.gstin.substring(0, 2);
                                    const amt = qty * updated[idx].rate;
                                    const cgst = isInter ? 0 : (amt * (updated[idx].gstPercent / 2)) / 100;
                                    const sgst = isInter ? 0 : (amt * (updated[idx].gstPercent / 2)) / 100;
                                    const igst = isInter ? (amt * updated[idx].gstPercent) / 100 : 0;
                                    updated[idx] = { ...updated[idx], qty, amount: amt, cgst, sgst, igst, total: amt + cgst + sgst + igst };
                                    setActiveInvoice({...activeInvoice, items: updated});
                                  }} className="w-20 bg-slate-50 border-none rounded-xl p-2.5 text-center font-black" /></td>
                                  <td className="py-6 text-right font-bold text-slate-900">₹{item.rate.toLocaleString()}</td>
                                  <td className="py-6 text-right font-black text-slate-900 text-lg">₹{item.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                  <td className="py-6 text-center"><button onClick={() => setActiveInvoice({...activeInvoice, items: activeInvoice.items.filter(i => i.id !== item.id)})} className="text-slate-200 hover:text-red-500 transition-colors"><X size={18} /></button></td>
                                </tr>
                              ))
                            )}
                         </tbody>
                      </table>
                   </div>
                </div>

                <div className="space-y-8">
                   <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Billing Controls</h3>
                      <div><label className="block text-[10px] font-black uppercase mb-1">Invoice Number</label><input type="text" value={activeInvoice.invoiceNo} onChange={e => setActiveInvoice({...activeInvoice, invoiceNo: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl p-3.5 font-mono font-bold text-indigo-700" /></div>
                      <div><label className="block text-[10px] font-black uppercase mb-1">Date of Issue</label><input type="date" value={activeInvoice.date} onChange={e => setActiveInvoice({...activeInvoice, date: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl p-3.5 font-bold" /></div>
                      <div><label className="block text-[10px] font-black uppercase mb-1">Select Recipient</label>
                        <select className="w-full bg-slate-50 border-none rounded-xl p-3.5 font-bold cursor-pointer" value={activeInvoice.customer?.id || ''} onChange={(e) => { const c = customers.find(x => x.id === e.target.value); setActiveInvoice({...activeInvoice, customer: c || null}); }}>
                          <option value="">-- Search Clients --</option>
                          {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                   </div>
                   <div className="bg-slate-900 text-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-300 space-y-6">
                      <div className="flex justify-between items-center text-slate-400 text-[10px] font-black uppercase"><span>Tax (GST)</span><span className="text-white text-base font-black">₹{activeInvoice.items.reduce((s, i) => s + i.cgst + i.sgst + i.igst, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
                      <div className="pt-6 border-t border-slate-800"><p className="text-indigo-400 text-[10px] font-black uppercase mb-1">Total Payable</p><h4 className="text-4xl font-black">₹{activeInvoice.items.reduce((s, i) => s + i.total, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h4></div>
                   </div>
                </div>
             </div>
          </div>
        )}

        {view === 'VIEW_INVOICE' && activeInvoice && (
          <div className="p-10 pb-40">
            <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex space-x-4 no-print bg-white/90 backdrop-blur-xl p-5 rounded-[2.5rem] shadow-2xl border border-slate-200 items-center animate-in">
               <button onClick={() => setView('DASHBOARD')} className="bg-slate-100 text-slate-700 px-8 py-4 rounded-2xl font-black hover:bg-slate-200 transition-all flex items-center"><ChevronLeft className="mr-2" /> Back to History</button>
               <button onClick={handlePrint} className="bg-indigo-600 text-white px-12 py-4 rounded-2xl font-black flex items-center shadow-2xl shadow-indigo-200 hover:bg-indigo-700 hover:scale-105 transition-all"><Printer className="mr-2" /> Download / Print PDF</button>
               <div className="px-6 text-[10px] text-slate-400 font-black uppercase tracking-widest max-w-[160px] leading-tight border-l border-slate-100 ml-2">Choose "Destination: Save as PDF" in print menu.</div>
            </div>
            <div className="text-center mb-10 no-print"><span className="bg-emerald-50 text-emerald-700 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-sm border border-emerald-100">Document Authenticated & Ready</span></div>
            <InvoicePreview company={company} invoice={activeInvoice} />
          </div>
        )}

        {/* MASTER VIEWS: CUSTOMERS & PRODUCTS (Simplified for brevity as they work well) */}
        {view === 'MASTER_CUSTOMERS' && (
          <div className="p-10 max-w-5xl mx-auto animate-in">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-black">Client Master</h2>
              <button onClick={() => setIsCustomerModalOpen(true)} className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black shadow-lg hover:bg-indigo-700 flex items-center"><Plus className="mr-2" /> Register Client</button>
            </div>
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                  <tr><th className="px-8 py-5">Client Name</th><th className="px-8 py-5">GSTIN</th><th className="px-8 py-5 text-center">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {customers.map(c => <tr key={c.id}><td className="px-8 py-6 font-bold">{c.name}</td><td className="px-8 py-6 font-mono font-bold text-slate-500">{c.gstin}</td><td className="px-8 py-6 text-center"><button onClick={() => setCustomers(customers.filter(x => x.id !== c.id))} className="text-slate-300 hover:text-red-500"><Trash2 size={18}/></button></td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view === 'MASTER_PRODUCTS' && (
          <div className="p-10 max-w-5xl mx-auto animate-in">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-black">SAC Master</h2>
              <button onClick={() => setIsProductModalOpen(true)} className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black shadow-lg hover:bg-indigo-700 flex items-center"><Plus className="mr-2" /> Add Service</button>
            </div>
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                  <tr><th className="px-8 py-5">Service Description</th><th className="px-8 py-5">SAC Code</th><th className="px-8 py-5 text-right">Fee Rate</th><th className="px-8 py-5 text-center">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {products.map(p => <tr key={p.id}><td className="px-8 py-6 font-bold">{p.name}</td><td className="px-8 py-6 font-mono font-bold text-slate-500">{p.hsn}</td><td className="px-8 py-6 text-right font-black">₹{p.rate.toFixed(2)}</td><td className="px-8 py-6 text-center"><button onClick={() => setProducts(products.filter(x => x.id !== p.id))} className="text-slate-300 hover:text-red-500"><Trash2 size={18}/></button></td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MODALS */}
        {isCustomerModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in">
            <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden">
               <div className="px-12 py-8 border-b flex justify-between items-center"><h3 className="text-2xl font-black">New Client Registry</h3><button onClick={() => setIsCustomerModalOpen(false)} className="bg-slate-100 p-2 rounded-xl"><X /></button></div>
               <div className="p-12 space-y-6">
                  <div><label className="block text-[10px] font-black uppercase mb-2">Legal Name</label><input type="text" value={customerForm.name} onChange={e => setCustomerForm({...customerForm, name: e.target.value})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl p-4 font-bold" /></div>
                  <div><label className="block text-[10px] font-black uppercase mb-2">Billing Address</label><textarea value={customerForm.address} onChange={e => setCustomerForm({...customerForm, address: e.target.value})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl p-4 font-medium h-24" /></div>
                  <div className="grid grid-cols-2 gap-6">
                     <div><label className="block text-[10px] font-black uppercase mb-2">GSTIN</label><input type="text" value={customerForm.gstin} onChange={e => setCustomerForm({...customerForm, gstin: e.target.value.toUpperCase()})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl p-4 font-mono font-bold uppercase" /></div>
                     <div><label className="block text-[10px] font-black uppercase mb-2">State (Code)</label><input type="text" value={customerForm.state} onChange={e => setCustomerForm({...customerForm, state: e.target.value})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl p-4 font-bold" /></div>
                  </div>
               </div>
               <div className="px-12 py-8 border-t bg-slate-50/50 flex space-x-4"><button onClick={() => setIsCustomerModalOpen(false)} className="flex-1 py-4 font-bold">Cancel</button><button onClick={saveCustomer} className="flex-[2] bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-xl">Add Client</button></div>
            </div>
          </div>
        )}

        {isProductModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in">
            <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden">
               <div className="px-12 py-8 border-b flex justify-between items-center"><h3 className="text-2xl font-black">Add Service Master</h3><button onClick={() => setIsProductModalOpen(false)} className="bg-slate-100 p-2 rounded-xl"><X /></button></div>
               <div className="p-12 space-y-6">
                  <div><label className="block text-[10px] font-black uppercase mb-2">Service Description</label><input type="text" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl p-4 font-bold" /></div>
                  <div className="grid grid-cols-2 gap-6">
                     <div><label className="block text-[10px] font-black uppercase mb-2">SAC Code</label><input type="text" value={productForm.hsn} onChange={e => setProductForm({...productForm, hsn: e.target.value})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl p-4 font-mono font-bold" /></div>
                     <div><label className="block text-[10px] font-black uppercase mb-2">Standard Fee (₹)</label><input type="number" value={productForm.rate} onChange={e => setProductForm({...productForm, rate: e.target.value})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl p-4 font-black text-indigo-700" /></div>
                  </div>
               </div>
               <div className="px-12 py-8 border-t bg-slate-50/50 flex space-x-4"><button onClick={() => setIsProductModalOpen(false)} className="flex-1 py-4 font-bold">Cancel</button><button onClick={saveProduct} className="flex-[2] bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-xl">Save Item</button></div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
