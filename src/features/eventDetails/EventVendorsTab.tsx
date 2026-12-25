import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Briefcase,
  Plus,
  Trash2,
  Edit2,
  Phone,
  Mail,
  IndianRupee,
  CheckCircle,
  XCircle,
  Clock,
  MessageCircle,
  FileText,
  Filter,
  Columns,
  List,
} from 'lucide-react';
import { PlanovaEvent, VendorItem, VendorCategory, VendorStatus } from '../../types';
import { addVendor, updateVendor, deleteVendor } from '../../services/dataService';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';

interface EventVendorsTabProps {
  event: PlanovaEvent;
  vendors: VendorItem[];
  onRefresh: () => void;
}

const VENDOR_CATEGORIES: { key: VendorCategory; labelEn: string; labelHi: string }[] = [
  { key: 'Venue', labelEn: 'Venue', labelHi: 'स्थान / वेन्यू' },
  { key: 'Catering', labelEn: 'Catering', labelHi: 'खान-पान / कैटरिंग' },
  { key: 'Decor', labelEn: 'Decor & Flowers', labelHi: 'सजावट व फूल' },
  { key: 'Photography', labelEn: 'Photography', labelHi: 'फोटोग्राफी' },
  { key: 'Videography', labelEn: 'Videography / Cinematography', labelHi: 'वीडियोग्राफी' },
  { key: 'Makeup & Styling', labelEn: 'Makeup & Styling', labelHi: 'मेकअप व स्टाइलिंग' },
  { key: 'Music & DJ', labelEn: 'Music & DJ', labelHi: 'संगीत व डीजे' },
  { key: 'Entertainment', labelEn: 'Entertainment', labelHi: 'मनोरंजन व लाइव कलाकार' },
  { key: 'Transportation', labelEn: 'Transportation', labelHi: 'परिवहन व गाड़ियां' },
  { key: 'Invitations & Gifts', labelEn: 'Invitations & Gifts', labelHi: 'निमंत्रण व उपहार' },
  { key: 'Other', labelEn: 'Other Services', labelHi: 'अन्य सेवाएं' },
];

const VENDOR_STATUSES: { key: VendorStatus; labelEn: string; labelHi: string; color: string }[] = [
  { key: 'Shortlisted', labelEn: 'Shortlisted', labelHi: 'शॉर्टलिस्टेड', color: 'bg-blue-100 text-blue-700' },
  { key: 'Contacted', labelEn: 'Contacted', labelHi: 'संपर्क किया', color: 'bg-purple-100 text-purple-700' },
  { key: 'Negotiating', labelEn: 'Negotiating', labelHi: 'बातचीत जारी', color: 'bg-amber-100 text-amber-700' },
  { key: 'Confirmed', labelEn: 'Confirmed', labelHi: 'पुष्टि की गई (Booked)', color: 'bg-green-100 text-green-700' },
  { key: 'Rejected', labelEn: 'Rejected', labelHi: 'अस्वीकृत', color: 'bg-red-100 text-red-700' },
];

export const EventVendorsTab: React.FC<EventVendorsTabProps> = ({ event, vendors, onRefresh }) => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  // Filters & Views
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'compare'>('cards');

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Venue' as VendorCategory,
    status: 'Shortlisted' as VendorStatus,
    contactPerson: '',
    phone: '',
    email: '',
    quotedPrice: 0,
    advancePaid: 0,
    bookingDetails: '',
    notes: '',
  });

  const handleOpenAdd = () => {
    setEditingVendor(null);
    setFormData({
      name: '',
      category: 'Venue',
      status: 'Shortlisted',
      contactPerson: '',
      phone: '',
      email: '',
      quotedPrice: 0,
      advancePaid: 0,
      bookingDetails: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: VendorItem) => {
    setEditingVendor(v);
    setFormData({
      name: v.name,
      category: v.category,
      status: v.status || 'Shortlisted',
      contactPerson: v.contactPerson || '',
      phone: v.phone || '',
      email: v.email || '',
      quotedPrice: v.quotedPrice || v.quotedAmount || 0,
      advancePaid: v.advancePaid || 0,
      bookingDetails: v.bookingDetails || '',
      notes: v.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVendor) {
      await updateVendor(editingVendor.id, {
        name: formData.name,
        category: formData.category,
        status: formData.status,
        contactPerson: formData.contactPerson,
        phone: formData.phone,
        email: formData.email,
        quotedPrice: Number(formData.quotedPrice) || 0,
        advancePaid: Number(formData.advancePaid) || 0,
        bookingDetails: formData.bookingDetails,
        notes: formData.notes,
      });
    } else {
      await addVendor({
        eventId: event.id,
        userId: event.userId,
        name: formData.name,
        category: formData.category,
        status: formData.status,
        contactPerson: formData.contactPerson,
        phone: formData.phone,
        email: formData.email,
        quotedPrice: Number(formData.quotedPrice) || 0,
        advancePaid: Number(formData.advancePaid) || 0,
        bookingDetails: formData.bookingDetails,
        notes: formData.notes,
      });
    }
    setIsModalOpen(false);
    onRefresh();
  };

  const handleDeleteVendor = async (id: string) => {
    if (window.confirm(isHi ? 'क्या आप इस वेंडर को हटाना चाहते हैं?' : 'Are you sure you want to remove this vendor?')) {
      await deleteVendor(id);
      onRefresh();
    }
  };

  // Metrics
  const totalVendors = vendors.length;
  const confirmedVendors = vendors.filter((v) => v.status === 'Confirmed');
  const totalCommitted = confirmedVendors.reduce((sum, v) => sum + (v.quotedPrice || v.quotedAmount || 0), 0);

  // Filter vendors
  const filteredVendors = vendors.filter((v) => {
    const matchCategory = filterCategory === 'all' || v.category === filterCategory;
    const matchStatus = filterStatus === 'all' || v.status === filterStatus;
    return matchCategory && matchStatus;
  });

  // Group vendors by category for Quote Comparison view
  const vendorsByCategory: Record<string, VendorItem[]> = {};
  vendors.forEach((v) => {
    if (!vendorsByCategory[v.category]) {
      vendorsByCategory[v.category] = [];
    }
    vendorsByCategory[v.category].push(v);
  });

  return (
    <div className="space-y-6">
      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted mb-1">
            {isHi ? 'कुल वेंडर' : 'Total Vendors'}
          </span>
          <span className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
            {totalVendors}
          </span>
          <span className="block text-[10px] text-planova-brown/50 dark:text-planova-dark-muted mt-1">
            {isHi ? 'पाइपलाइन में शामिल' : 'In vendor pipeline'}
          </span>
        </Card>

        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-green-700 dark:text-green-300 mb-1">
            {isHi ? 'अंतिम बुक / पक्का' : 'Confirmed / Booked'}
          </span>
          <span className="text-2xl font-bold font-display text-green-700 dark:text-green-300">
            {confirmedVendors.length}
          </span>
          <span className="block text-[10px] text-green-600/70 mt-1">
            {isHi ? 'पुष्टि किए गए सौदे' : 'Finalized contracts'}
          </span>
        </Card>

        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-1">
            {isHi ? 'सक्रिय बातचीत' : 'Negotiating'}
          </span>
          <span className="text-2xl font-bold font-display text-amber-700 dark:text-amber-300">
            {vendors.filter((v) => v.status === 'Negotiating' || v.status === 'Contacted').length}
          </span>
          <span className="block text-[10px] text-amber-600/70 mt-1">
            {isHi ? 'कोटेशन की समीक्षा' : 'Reviewing quotes'}
          </span>
        </Card>

        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted mb-1">
            {isHi ? 'पुष्टि कोटेशन मूल्य' : 'Confirmed Value'}
          </span>
          <div className="flex items-center gap-1">
            <IndianRupee className="w-5 h-5 text-planova-olive" />
            <span className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
              ₹{totalCommitted.toLocaleString('en-IN')}
            </span>
          </div>
          <span className="block text-[10px] text-planova-brown/50 dark:text-planova-dark-muted mt-1">
            {isHi ? 'कुल बुक की गई राशि' : 'Total booked contracts'}
          </span>
        </Card>
      </div>

      {/* Main Vendor Content */}
      <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
        {/* Header with View Toggle & Add Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display font-bold text-lg text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'वेंडर आयोजक व कोटेशन तुलना' : 'Vendor Directory & Quote Comparison'}
            </h3>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
              {isHi ? 'कोटेशन की तुलना करें, स्थिति ट्रैक करें और बुकिंग विवरण सहेजें' : 'Compare vendor quotations, track contracting status and booking terms'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-xl bg-planova-cream-200 dark:bg-planova-dark-bg p-1 border border-planova-cream-300 dark:border-planova-dark-border">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-planova-dark-card shadow-warm-xs text-planova-brown dark:text-planova-cream-100'
                    : 'text-planova-brown/60 dark:text-planova-dark-muted'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>{isHi ? 'सूची' : 'List'}</span>
              </button>

              <button
                onClick={() => setViewMode('compare')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                  viewMode === 'compare'
                    ? 'bg-white dark:bg-planova-dark-card shadow-warm-xs text-planova-brown dark:text-planova-cream-100'
                    : 'text-planova-brown/60 dark:text-planova-dark-muted'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>{isHi ? 'कोटेशन तुलना' : 'Compare Quotes'}</span>
              </button>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenAdd}
              className="text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{isHi ? 'वेंडर जोड़ें' : 'Add Vendor'}</span>
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-planova-cream-100/70 dark:bg-planova-dark-bg border border-planova-cream-300 dark:border-planova-dark-border mb-5">
          <div className="flex items-center gap-1.5 text-xs text-planova-brown/70 dark:text-planova-dark-muted">
            <Filter className="w-3.5 h-3.5 text-planova-rose" />
            <span className="font-semibold">{isHi ? 'फ़िल्टर:' : 'Filter:'}</span>
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card"
          >
            <option value="all">{isHi ? 'सभी श्रेणियां' : 'All Categories'}</option>
            {VENDOR_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{isHi ? c.labelHi : c.labelEn}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card"
          >
            <option value="all">{isHi ? 'सभी स्थिति' : 'All Statuses'}</option>
            {VENDOR_STATUSES.map((s) => (
              <option key={s.key} value={s.key}>{isHi ? s.labelHi : s.labelEn}</option>
            ))}
          </select>

          {(filterCategory !== 'all' || filterStatus !== 'all') && (
            <button
              onClick={() => {
                setFilterCategory('all');
                setFilterStatus('all');
              }}
              className="text-xs text-planova-rose hover:underline font-semibold"
            >
              {isHi ? 'रीसेट' : 'Clear'}
            </button>
          )}
        </div>

        {/* View Mode 1: List / Cards View */}
        {viewMode === 'cards' && (
          <>
            {filteredVendors.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-planova-cream-300 dark:border-planova-dark-border rounded-2xl">
                <Briefcase className="w-10 h-10 text-planova-rose/50 mb-2" />
                <p className="font-semibold text-sm text-planova-brown dark:text-planova-cream-100">
                  {isHi ? 'कोई वेंडर दर्ज नहीं है' : 'No vendors recorded'}
                </p>
                <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted mt-1 max-w-xs">
                  {isHi
                    ? 'वेन्यू, कैटरर या फोटोग्राफर के कोटेशन दर्ज करें ताकि आप उनकी तुलना कर सकें।'
                    : 'Add caterers, decorators or photographers to track quotes and negotiation.'}
                </p>
                <Button variant="outline" size="sm" onClick={handleOpenAdd} className="mt-4 text-xs">
                  {isHi ? '+ वेंडर जोड़ें' : '+ Add First Vendor'}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredVendors.map((vendor) => {
                  const statusObj = VENDOR_STATUSES.find((s) => s.key === vendor.status) || VENDOR_STATUSES[0];
                  const quote = vendor.quotedPrice || vendor.quotedAmount || 0;

                  return (
                    <Card
                      key={vendor.id}
                      className="p-4 border border-planova-cream-300 dark:border-planova-dark-border hover:shadow-warm-sm transition-shadow flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-planova-rose block">
                              {vendor.category}
                            </span>
                            <h4 className="font-bold text-base text-planova-brown dark:text-planova-cream-100">
                              {vendor.name}
                            </h4>
                          </div>

                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${statusObj.color}`}>
                            {isHi ? statusObj.labelHi : statusObj.labelEn}
                          </span>
                        </div>

                        {/* Price Quote */}
                        <div className="p-2.5 rounded-xl bg-planova-cream-100/60 dark:bg-planova-dark-bg border border-planova-cream-300 dark:border-planova-dark-border mb-3">
                          <span className="text-[10px] text-planova-brown/60 dark:text-planova-dark-muted uppercase font-semibold block">
                            {isHi ? 'कोटेशन मूल्य' : 'Quoted Price'}
                          </span>
                          <span className="text-lg font-bold font-display text-planova-brown dark:text-planova-cream-100">
                            ₹{quote.toLocaleString('en-IN')}
                          </span>
                          {vendor.advancePaid ? (
                            <span className="text-[10px] text-green-700 block font-medium mt-0.5">
                              {isHi ? `अग्रिम दिया गया: ₹${vendor.advancePaid.toLocaleString('en-IN')}` : `Advance paid: ₹${vendor.advancePaid.toLocaleString('en-IN')}`}
                            </span>
                          ) : null}
                        </div>

                        {/* Contact details */}
                        <div className="space-y-1 text-xs text-planova-brown/80 dark:text-planova-dark-muted mb-3">
                          {vendor.contactPerson && (
                            <p className="font-medium text-planova-brown dark:text-planova-cream-200">
                              {isHi ? 'संपर्क:' : 'Contact:'} {vendor.contactPerson}
                            </p>
                          )}
                          {vendor.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-planova-rose" />
                              <a href={`tel:${vendor.phone}`} className="hover:underline">{vendor.phone}</a>
                            </div>
                          )}
                          {vendor.email && (
                            <div className="flex items-center gap-1.5">
                              <Mail className="w-3 h-3 text-planova-rose" />
                              <a href={`mailto:${vendor.email}`} className="hover:underline truncate">{vendor.email}</a>
                            </div>
                          )}
                        </div>

                        {vendor.notes && (
                          <p className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted italic border-t border-planova-cream-200 dark:border-planova-dark-border pt-2 mb-2">
                            "{vendor.notes}"
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-1 pt-2 border-t border-planova-cream-300 dark:border-planova-dark-border">
                        <button
                          onClick={() => handleOpenEdit(vendor)}
                          className="p-1.5 rounded-lg hover:bg-planova-cream-200 dark:hover:bg-planova-dark-bg text-planova-brown/70 hover:text-planova-brown transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteVendor(vendor.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* View Mode 2: Quotation Comparison Table */}
        {viewMode === 'compare' && (
          <div className="space-y-6">
            {Object.keys(vendorsByCategory).length === 0 ? (
              <p className="text-center py-8 text-xs text-planova-brown/60 dark:text-planova-dark-muted">
                {isHi ? 'तुलना के लिए कोई वेंडर उपलब्ध नहीं है।' : 'No vendor quotations available to compare.'}
              </p>
            ) : (
              Object.entries(vendorsByCategory).map(([cat, list]) => (
                <div key={cat} className="p-4 rounded-2xl bg-planova-cream-100/50 dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
                  <h4 className="font-display font-bold text-sm text-planova-brown dark:text-planova-cream-100 mb-3 flex items-center justify-between">
                    <span>{cat} ({list.length} {isHi ? 'कोटेशन' : 'quotes'})</span>
                    <span className="text-xs text-planova-rose font-sans font-semibold">
                      {isHi ? 'सर्वोत्तम तुलना' : 'Price Comparison'}
                    </span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {list.map((v) => {
                      const quote = v.quotedPrice || v.quotedAmount || 0;
                      const isConfirmed = v.status === 'Confirmed';

                      return (
                        <div
                          key={v.id}
                          className={`p-3.5 rounded-xl border bg-white dark:bg-planova-dark-bg relative ${
                            isConfirmed ? 'ring-2 ring-planova-olive border-planova-olive' : 'border-planova-cream-300 dark:border-planova-dark-border'
                          }`}
                        >
                          {isConfirmed && (
                            <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[9px] font-bold bg-planova-olive text-white">
                              {isHi ? 'चयनित / बुक' : 'Selected'}
                            </span>
                          )}

                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-xs text-planova-brown dark:text-planova-cream-100">
                              {v.name}
                            </span>
                            <span className="text-[10px] font-bold text-planova-rose">
                              {v.status}
                            </span>
                          </div>

                          <div className="text-base font-bold font-display text-planova-brown dark:text-planova-cream-100 my-1">
                            ₹{quote.toLocaleString('en-IN')}
                          </div>

                          {v.contactPerson && (
                            <p className="text-[11px] text-planova-brown/70 dark:text-planova-dark-muted">
                              {v.contactPerson} ({v.phone})
                            </p>
                          )}

                          {v.notes && (
                            <p className="text-[10px] text-planova-brown/50 dark:text-planova-dark-muted mt-1 italic">
                              "{v.notes}"
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Card>

      {/* Add / Edit Vendor Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingVendor ? (isHi ? 'वेंडर विवरण संपादित करें' : 'Edit Vendor Details') : (isHi ? 'नया वेंडर जोड़ें' : 'Add New Vendor')}
      >
        <form onSubmit={handleSaveVendor} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'वेंडर / एजेंसी का नाम *' : 'Vendor / Agency Name *'}
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={isHi ? 'उदा. रॉयल डेकोरेटर्स' : 'e.g. Royal Decorators'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'श्रेणी' : 'Category'}
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as VendorCategory })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                {VENDOR_CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>{isHi ? c.labelHi : c.labelEn}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'स्थिति' : 'Status'}
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as VendorStatus })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                {VENDOR_STATUSES.map((s) => (
                  <option key={s.key} value={s.key}>{isHi ? s.labelHi : s.labelEn}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'संपर्क व्यक्ति' : 'Contact Person'}
              </label>
              <input
                type="text"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                placeholder="Ramesh Kumar"
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'फ़ोन नंबर' : 'Phone Number'}
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'कोटेशन मूल्य (₹)' : 'Quoted Price (₹)'}
              </label>
              <input
                type="number"
                min="0"
                value={formData.quotedPrice}
                onChange={(e) => setFormData({ ...formData, quotedPrice: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'अग्रिम भुगतान (Advance ₹)' : 'Advance Paid (₹)'}
              </label>
              <input
                type="number"
                min="0"
                value={formData.advancePaid}
                onChange={(e) => setFormData({ ...formData, advancePaid: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'बुकिंग नियम व नोट्स' : 'Booking Terms & Notes'}
            </label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={isHi ? 'उदा. 50% एडवांस, बाकी इवेंट के दिन' : 'e.g. Includes lighting setup, sound check at 4 PM'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-planova-cream-300 dark:border-planova-dark-border">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              {isHi ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {isHi ? 'सहेजें' : 'Save Vendor'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
