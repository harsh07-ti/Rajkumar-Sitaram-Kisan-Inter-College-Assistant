import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { ref, onValue, get } from 'firebase/database';
import { useAuth } from '../lib/AuthContext';
import { motion } from 'motion/react';
import { Bell, User, LogOut, Wallet, Calendar } from 'lucide-react';
import { FeeRecord, Notice, Student } from '../types';

export default function StudentPanel() {
  const { user, signOut } = useAuth();
  const [studentRecord, setStudentRecord] = useState<(Student & { id: string }) | null>(null);
  const [fees, setFees] = useState<FeeRecord | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [attendancePercent, setAttendancePercent] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Get user document to find phone
    const fetchStudentData = async () => {
      if (!user) return;
      const userSnap = await get(ref(db, `users/${user.uid}`));
      const userData = userSnap.val();
      
      if (userData?.phone) {
        // Find student by mobileNumber
        const studentsSnap = await get(ref(db, 'students'));
        const allStudents = studentsSnap.val() || {};
        const matched = Object.entries(allStudents).find(([id, s]: [string, any]) => s.mobileNumber === userData.phone);
        
        if (matched) {
          const sId = matched[0];
          setStudentRecord({ id: sId, ...matched[1] as Student });
          
          // Fetch Fees
          onValue(ref(db, `fees/${sId}`), (snap) => {
            setFees(snap.val());
          });

          // Calculate Attendance for current month dynamically
          // To calculate attendance, we need to scan the attendance tree for their class
          const className = (matched[1] as Student).className;
          onValue(ref(db, `attendance/${className}`), (snap) => {
            const classAtt = snap.val() || {};
            let presentC = 0;
            let totalC = 0;
            
            // Get current month prefix, e.g., '2026-04'
            const currentMonth = new Date().toISOString().slice(0, 7);

            Object.entries(classAtt).forEach(([dateStr, record]: [string, any]) => {
              if(dateStr.startsWith(currentMonth)) {
                totalC++;
                if(record[sId] === 'Present') presentC++;
              }
            });
            
            if(totalC > 0) {
              setAttendancePercent(Math.round((presentC / totalC) * 100));
            } else {
              setAttendancePercent(0); // no records yet
            }
          });
        }
      }
      setLoading(false);
    };

    fetchStudentData();

    // Fetch Notices
    onValue(ref(db, 'notices'), (snap) => {
      const data = snap.val();
      if(data) setNotices(Object.entries(data).map(([id, val]: [string, any]) => ({ id, ...val })).reverse());
    });

  }, [user]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col pb-20 font-sans text-[#111827]">
      <header className="bg-white border-b border-[#E5E7EB] p-[24px] sticky top-0 z-10 flex flex-col gap-[20px]">
        <div className="flex justify-between items-center">
          <div className="w-[32px] h-[32px] bg-[#2563EB] rounded-[8px]"></div>
          <h1 className="text-[20px] font-[700] ml-3 flex-1">Student Area</h1>
          <button onClick={signOut} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-[#6B7280]">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center space-x-4">
          <div className="w-[40px] h-[40px] rounded-full bg-[#E5E7EB] flex items-center justify-center border-2 border-white">
             <User className="w-5 h-5 text-[#6B7280]" />
          </div>
          <div>
            <h2 className="text-[14px] font-[600]">{studentRecord?.name || 'Student Not Linked'}</h2>
            <p className="text-[12px] text-[#6B7280]">Class: {studentRecord?.className || 'N/A'} • {studentRecord?.id.slice(0, 8)}</p>
          </div>
        </div>
      </header>

      <main className="flex-1 p-[24px] max-w-lg w-full mx-auto space-y-[24px]">
        
        {!studentRecord && (
          <div className="bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] p-4 rounded-[12px] text-sm">
            Your account is not linked to any student record. Please ask admin to add a student with your phone number.
          </div>
        )}

        {/* Dashboard Grid */}
        <div className="grid grid-cols-2 gap-[20px]">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white p-[20px] rounded-[12px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] border-none">
            <p className="text-[12px] text-[#6B7280] uppercase tracking-wider font-[600]">Avg Attendance</p>
            <div className="text-[24px] font-[700] my-[4px]">
              {attendancePercent}%
            </div>
            <p className={`text-[11px] ${attendancePercent >= 75 ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>This Month</p>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-white p-[20px] rounded-[12px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] border-none">
            <p className="text-[12px] text-[#6B7280] uppercase tracking-wider font-[600]">Pending Dues</p>
            <div className="text-[24px] font-[700] my-[4px]">
              ₹{fees?.remainingFees || 0}
            </div>
            {fees && fees.remainingFees > 0 ? (
              <a href="#pay" className="mt-2 text-[11px] text-[#F59E0B] font-[600] inline-block">Action Required</a>
            ) : (
              <span className="text-[11px] text-[#10B981]">All clear</span>
            )}
          </motion.div>
        </div>

        {/* Notices */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-white p-[24px] rounded-[16px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] border-none">
          <div className="flex justify-between items-center mb-[20px]">
            <h3 className="text-[#111827] font-[600] text-[16px]">Announcements</h3>
          </div>
          {notices.length === 0 ? (
            <p className="text-[14px] text-[#6B7280]">No new notices</p>
          ) : (
            <div>
              {notices.map((n, i) => (
                <div key={n.id} className={`border-l-[3px] p-[12px_16px] bg-[#F9FAFB] rounded-[0_8px_8px_0] mb-[12px] ${i % 2 === 0 ? 'border-[#2563EB]' : 'border-[#F59E0B]'}`}>
                  <div className="text-[11px] text-[#6B7280]">{new Date(n.date).toLocaleDateString()}</div>
                  <div className="text-[14px] font-[600] mt-[4px] mb-[4px]">{n.title}</div>
                  <p className="text-[12px] text-[#6B7280]">{n.description}</p>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Payment Section (Manual UPI instructions) */}
        {fees && fees.remainingFees > 0 && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} id="pay" className="bg-[#DBEAFE] rounded-[12px] p-[16px] text-center border-none">
            <span className="text-[11px] uppercase opacity-70 text-[#111827] font-[600]">Student Fee UPI</span>
            <span className="font-mono font-[700] text-[#2563EB] block my-[8px] text-[16px]">school.payment@upi</span>
            <p className="text-[10px] text-[#6B7280]">Manual verification required. Amount: ₹{fees.remainingFees}</p>
            <div className="mt-[16px] w-[120px] h-[120px] bg-white mx-auto rounded-[8px] flex justify-center items-center text-[10px] text-[#6B7280]">
              QR Code
            </div>
          </motion.div>
        )}

      </main>
    </div>
  );
}
