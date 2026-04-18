import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { ref, push, set, onValue, remove, update } from 'firebase/database';
import { Users, CreditCard, Bell, LogOut, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Student, Notice, FeeRecord } from '../types';

export default function AdminPanel() {
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'admission' | 'fees' | 'notices'>('admission');

  return (
    <div className="flex h-screen bg-[#F3F4F6] flex-col md:flex-row font-sans text-[#111827]">
      {/* Sidebar / Bottom Nav for Mobile */}
      <nav className="md:w-[240px] bg-[#FFFFFF] border-b md:border-b-0 md:border-r border-[#E5E7EB] text-[#111827] flex-shrink-0 flex md:flex-col justify-between py-4 md:py-[24px] pb-safe z-10 sticky md:static bottom-0 order-2 md:order-1">
        <div className="hidden md:flex items-center px-[24px] mb-[32px] gap-[10px]">
          <div className="w-[32px] h-[32px] bg-[#2563EB] rounded-[8px]"></div>
          <h2 className="text-[22px] font-[800] text-[#2563EB]">EduFlow</h2>
        </div>
        
        <div className="flex w-full md:w-auto justify-around md:flex-col md:justify-start flex-grow">
          <button 
            onClick={() => setActiveTab('admission')}
            className={`flex flex-col md:flex-row items-center md:px-[24px] md:py-[12px] md:space-x-[12px] text-xs md:text-[14px] font-[500] transition-colors md:rounded-none rounded-lg ${activeTab === 'admission' ? 'bg-[#DBEAFE] text-[#2563EB] md:border-l-[3px] border-[#2563EB]' : 'text-[#6B7280] md:border-l-[3px] border-transparent hover:bg-gray-50'}`}
          >
            <Users className="w-6 h-6 md:w-5 md:h-5 mb-1 md:mb-0" />
            <span>Admission</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('fees')}
            className={`flex flex-col md:flex-row items-center md:px-[24px] md:py-[12px] md:space-x-[12px] text-xs md:text-[14px] font-[500] transition-colors md:rounded-none rounded-lg ${activeTab === 'fees' ? 'bg-[#DBEAFE] text-[#2563EB] md:border-l-[3px] border-[#2563EB]' : 'text-[#6B7280] md:border-l-[3px] border-transparent hover:bg-gray-50'}`}
          >
            <CreditCard className="w-6 h-6 md:w-5 md:h-5 mb-1 md:mb-0" />
            <span>Fees</span>
          </button>

          <button 
            onClick={() => setActiveTab('notices')}
            className={`flex flex-col md:flex-row items-center md:px-[24px] md:py-[12px] md:space-x-[12px] text-xs md:text-[14px] font-[500] transition-colors md:rounded-none rounded-lg ${activeTab === 'notices' ? 'bg-[#DBEAFE] text-[#2563EB] md:border-l-[3px] border-[#2563EB]' : 'text-[#6B7280] md:border-l-[3px] border-transparent hover:bg-gray-50'}`}
          >
            <Bell className="w-6 h-6 md:w-5 md:h-5 mb-1 md:mb-0" />
            <span>Notices</span>
          </button>
        </div>

        <div className="hidden md:flex flex-col px-[24px] mt-auto">
          <div className="bg-[#E0E7FF] text-[#4338CA] px-3 py-1 rounded-full text-[12px] font-[600] uppercase self-start mb-6">
            Admin Access
          </div>
          <button 
            onClick={signOut}
            className="flex items-center text-[14px] font-[500] text-[#6B7280] hover:text-[#111827] transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-[24px] order-1 md:order-2 pb-24 md:pb-8 flex flex-col gap-[24px]">
        <div className="md:hidden flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Admin Panel</h2>
          <button onClick={signOut} className="p-2 text-[#6B7280] hover:bg-gray-200 rounded-full">
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'admission' && <AdmissionSystem key="admission" />}
          {activeTab === 'fees' && <FeesSystem key="fees" />}
          {activeTab === 'notices' && <NoticesSystem key="notices" />}
        </AnimatePresence>
      </main>
    </div>
  );
}

// ==========================================
// ADMISSION SYSTEM SUB-COMPONENT
// ==========================================
function AdmissionSystem() {
  const [students, setStudents] = useState<(Student & { id: string })[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<Omit<Student, 'id'>>({
    name: '', fatherName: '', className: '', mobileNumber: '', address: '', admissionDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const studentsRef = ref(db, 'students');
    const unsub = onValue(studentsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setStudents(Object.entries(data).map(([id, val]: [string, any]) => ({ id, ...val })));
      } else {
        setStudents([]);
      }
    });
    return () => unsub();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const newStudentRef = push(ref(db, 'students'));
    await set(newStudentRef, formData);
    
    // Initialize fees for this student
    await set(ref(db, `fees/${newStudentRef.key}`), {
      totalFees: 10000,
      paidFees: 0,
      remainingFees: 10000
    });

    setIsAdding(false);
    setFormData({ name: '', fatherName: '', className: '', mobileNumber: '', address: '', admissionDate: new Date().toISOString().split('T')[0] });
  };

  const handleDelete = async (id: string) => {
    if(confirm('Are you sure you want to delete this student?')) {
      await remove(ref(db, `students/${id}`));
      await remove(ref(db, `fees/${id}`));
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <div className="flex justify-between items-center mb-[24px]">
        <h3 className="text-[20px] font-[700]">Admission Portal</h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center px-[16px] py-[8px] bg-[#2563EB] text-white rounded-[8px] border-none font-[600] text-[12px] cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-2" />
          {isAdding ? 'Cancel' : '+ Add Admission'}
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-[24px] rounded-[16px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] border-none mb-[24px]">
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs text-gray-500 font-medium">Name</label><input required className="w-full mt-1 px-3 py-2 border rounded-md" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} /></div>
            <div><label className="text-xs text-gray-500 font-medium">Father's Name</label><input required className="w-full mt-1 px-3 py-2 border rounded-md" value={formData.fatherName} onChange={e=>setFormData({...formData, fatherName: e.target.value})} /></div>
            <div><label className="text-xs text-gray-500 font-medium">Class</label><input required className="w-full mt-1 px-3 py-2 border rounded-md" value={formData.className} onChange={e=>setFormData({...formData, className: e.target.value})} /></div>
            <div><label className="text-xs text-gray-500 font-medium">Mobile Number</label><input required className="w-full mt-1 px-3 py-2 border rounded-md" value={formData.mobileNumber} onChange={e=>setFormData({...formData, mobileNumber: e.target.value})} /></div>
            <div className="md:col-span-2"><label className="text-xs text-gray-500 font-medium">Address</label><input required className="w-full mt-1 px-3 py-2 border rounded-md" value={formData.address} onChange={e=>setFormData({...formData, address: e.target.value})} /></div>
            <div className="md:col-span-2 flex justify-end"><button type="submit" className="px-[16px] py-[8px] bg-[#2563EB] text-white border-none rounded-[8px] font-[600] text-[12px] cursor-pointer">Save Record</button></div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[20px]">
        {students.map(s => (
          <div key={s.id} className="bg-white p-[20px] rounded-[12px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] border-none">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-[600] text-[16px] text-[#111827]">{s.name}</h4>
                <p className="text-[12px] text-[#6B7280]">Class: {s.className}</p>
              </div>
              <button onClick={() => handleDelete(s.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-md">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 text-[13px] text-[#6B7280] space-y-1">
              <p>Father: {s.fatherName}</p>
              <p>Mobile: {s.mobileNumber}</p>
              <p>Admitted: {s.admissionDate}</p>
            </div>
          </div>
        ))}
        {students.length === 0 && !isAdding && (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
            No students found. Click 'New Admission' to add.
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ==========================================
// FEES SYSTEM SUB-COMPONENT
// ==========================================
function FeesSystem() {
  const [students, setStudents] = useState<(Student & { id: string })[]>([]);
  const [fees, setFees] = useState<Record<string, FeeRecord>>({});
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    onValue(ref(db, 'students'), (snap) => {
      const data = snap.val();
      if(data) setStudents(Object.entries(data).map(([id, val]: [string, any]) => ({ id, ...val })));
    });
    onValue(ref(db, 'fees'), (snap) => {
      if(snap.val()) setFees(snap.val());
    });
  }, []);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!selectedStudent) return;
    
    const currentFee = fees[selectedStudent];
    const amount = Number(paymentAmount);
    
    if(amount > currentFee.remainingFees) {
      alert("Cannot pay more than remaining fees");
      return;
    }

    await update(ref(db, `fees/${selectedStudent}`), {
      paidFees: currentFee.paidFees + amount,
      remainingFees: currentFee.remainingFees - amount,
      lastPaymentDate: new Date().toISOString()
    });

    setSelectedStudent(null);
    setPaymentAmount('');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h3 className="text-[20px] font-[700] mb-[24px]">Fees Management</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px]">
        <div className="space-y-[20px]">
          <h4 className="font-[600] text-[16px]">Student List</h4>
          {students.map(s => {
            const f = fees[s.id] || { totalFees: 0, paidFees: 0, remainingFees: 0 };
            return (
              <div key={s.id} className="bg-white p-[20px] rounded-[12px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] border-none flex justify-between items-center">
                <div>
                  <p className="font-[600] text-[14px] text-[#111827]">{s.name}</p>
                  <p className="text-[11px] text-[#F59E0B] font-[600]">Remaining: ₹{f.remainingFees}</p>
                </div>
                <button 
                  onClick={() => setSelectedStudent(s.id)}
                  className="px-[12px] py-[4px] text-[12px] bg-[#DBEAFE] text-[#2563EB] font-[600] rounded-[8px] border-none cursor-pointer"
                >
                  Update
                </button>
              </div>
            )
          })}
        </div>

        {selectedStudent && (
          <div className="bg-white p-[24px] rounded-[16px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] border-none sticky top-4 self-start">
            <h4 className="font-[600] text-[16px] mb-[20px]">Record Payment for {students.find(s=>s.id===selectedStudent)?.name}</h4>
            <div className="space-y-[8px] mb-[24px]">
              <div className="flex justify-between text-[13px]"><span className="text-[#6B7280]">Total Fees:</span><span className="font-[600]">₹{fees[selectedStudent]?.totalFees}</span></div>
              <div className="flex justify-between text-[13px]"><span className="text-[#6B7280]">Paid:</span><span className="font-[600] text-[#10B981]">₹{fees[selectedStudent]?.paidFees}</span></div>
              <div className="flex justify-between text-[13px]"><span className="text-[#6B7280]">Remaining:</span><span className="font-[600] text-[#F59E0B]">₹{fees[selectedStudent]?.remainingFees}</span></div>
            </div>
            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="block text-[13px] text-[#6B7280] font-medium mb-1">Amount Received (₹)</label>
                <input 
                  type="number" 
                  min="1"
                  max={fees[selectedStudent]?.remainingFees}
                  required 
                  className="w-full border border-[#E5E7EB] rounded-[8px] px-4 py-2"
                  value={paymentAmount}
                  onChange={e=>setPaymentAmount(e.target.value)}
                />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="flex-1 bg-[#2563EB] text-white rounded-[8px] py-2 font-[600] text-[12px] border-none cursor-pointer">Record</button>
                <button type="button" onClick={() => setSelectedStudent(null)} className="flex-1 bg-[#F3F4F6] text-[#6B7280] rounded-[8px] py-2 font-[600] text-[12px] border-none cursor-pointer">Cancel</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ==========================================
// NOTICES SYSTEM SUB-COMPONENT
// ==========================================
function NoticesSystem() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    onValue(ref(db, 'notices'), (snap) => {
      const data = snap.val();
      if(data) {
        setNotices(Object.entries(data).map(([id, val]: [string, any]) => ({ id, ...val })).reverse()); // newest first
      } else {
        setNotices([]);
      }
    });
  }, []);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    await set(push(ref(db, 'notices')), {
      title,
      description: desc,
      date: new Date().toISOString()
    });
    setTitle(''); setDesc('');
  };

  const handleDelete = async (id: string) => {
    await remove(ref(db, `notices/${id}`));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h3 className="text-[20px] font-[700] mb-[24px]">Notice Board Management</h3>
      
      <div className="bg-white p-[24px] rounded-[16px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] border-none mb-[24px]">
        <h4 className="font-[600] text-[16px] mb-[20px]">Post New Notice</h4>
        <form onSubmit={handlePost} className="space-y-4">
          <input 
            required placeholder="Notice Title" className="w-full px-4 py-2 border rounded-[8px] text-[14px]"
            value={title} onChange={e=>setTitle(e.target.value)}
          />
          <textarea 
            required placeholder="Notice Description" className="w-full px-4 py-2 border rounded-[8px] h-24 resize-none text-[14px]"
            value={desc} onChange={e=>setDesc(e.target.value)}
          />
          <button type="submit" className="px-[16px] py-[8px] bg-[#2563EB] text-white rounded-[8px] font-[600] text-[12px] border-none cursor-pointer">Broadcast Notice</button>
        </form>
      </div>

      <div className="space-y-[12px]">
        {notices.map((n, i) => (
          <div key={n.id} className={`border-l-[3px] p-[12px_16px] bg-[#F9FAFB] rounded-[0_8px_8px_0] ${i % 2 === 0 ? 'border-[#2563EB]' : 'border-[#F59E0B]'}`}>
            <div className="flex justify-between items-start">
              <h5 className="font-[600] text-[14px]">{n.title}</h5>
              <button onClick={()=>handleDelete(n.id)} className="text-[#6B7280] p-1.5"><Trash2 className="w-4 h-4" /></button>
            </div>
            <p className="text-[12px] text-[#6B7280] mt-[4px] whitespace-pre-wrap">{n.description}</p>
            <p className="text-[11px] text-[#6B7280] mt-[8px]">{new Date(n.date).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
