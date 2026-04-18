import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { ref, onValue, set, get } from 'firebase/database';
import { LogOut, CalendarCheck } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { motion } from 'motion/react';
import { Student } from '../types';

export default function TeacherPanel() {
  const { signOut } = useAuth();
  const [students, setStudents] = useState<(Student & { id: string })[]>([]);
  const [selectedClass, setSelectedClass] = useState('10');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<string, 'Present' | 'Absent'>>({});
  const [saving, setSaving] = useState(false);

  // Available classes (could be dynamic)
  const classes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

  useEffect(() => {
    // Fetch students
    onValue(ref(db, 'students'), (snap) => {
      const data = snap.val();
      if(data) {
        const allStudents = Object.entries(data).map(([id, val]: [string, any]) => ({ id, ...val }));
        setStudents(allStudents.filter(s => s.className === selectedClass));
      } else {
        setStudents([]);
      }
    });
  }, [selectedClass]);

  useEffect(() => {
    // Fetch existing attendance for this class and date
    if (students.length > 0) {
      get(ref(db, `attendance/${selectedClass}/${date}`)).then(snap => {
        if(snap.exists()) {
          setAttendance(snap.val());
        } else {
          // Default all to Present
          const defaultAtt: Record<string, 'Present' | 'Absent'> = {};
          students.forEach(s => defaultAtt[s.id] = 'Present');
          setAttendance(defaultAtt);
        }
      });
    } else {
      setAttendance({});
    }
  }, [selectedClass, date, students]);

  const handleSave = async () => {
    setSaving(true);
    await set(ref(db, `attendance/${selectedClass}/${date}`), attendance);
    setSaving(false);
    alert('Attendance saved successfully!');
  };

  const toggleStatus = (id: string) => {
    setAttendance(prev => ({
      ...prev,
      [id]: prev[id] === 'Present' ? 'Absent' : 'Present'
    }));
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col font-sans text-[#111827]">
      <header className="bg-[#FFFFFF] border-b border-[#E5E7EB] px-4 md:px-[24px] py-[24px] flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center space-x-3 text-[#2563EB]">
          <CalendarCheck className="w-6 h-6" />
          <h1 className="text-[20px] font-[700]">Teacher Portal</h1>
        </div>
        <button onClick={signOut} className="p-2 text-[#6B7280] hover:bg-gray-100 rounded-full">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 p-4 md:p-[24px] max-w-4xl w-full mx-auto">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-[16px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] p-[24px] mb-[24px]">
          <h2 className="text-[20px] font-[600] mb-[24px]">Mark Attendance</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] mb-[32px] bg-[#F9FAFB] p-[20px] rounded-[12px]">
            <div>
              <label className="block text-[13px] font-[500] text-[#6B7280] mb-1">Select Class</label>
              <select 
                value={selectedClass} 
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full border-[#E5E7EB] rounded-[8px] py-[8px] px-[12px] border focus:outline-none focus:border-[#2563EB] text-[14px]"
              >
                {classes.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-[500] text-[#6B7280] mb-1">Date</label>
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)}
                className="w-full border-[#E5E7EB] rounded-[8px] py-[8px] px-[12px] border focus:outline-none focus:border-[#2563EB] text-[14px]"
              />
            </div>
          </div>

          <div className="space-y-0">
            {students.length === 0 ? (
              <p className="text-center py-8 text-[#6B7280] text-[14px]">No students found in Class {selectedClass}.</p>
            ) : (
              students.map(s => (
                <div key={s.id} className="flex items-center justify-between py-[16px] border-b border-[#E5E7EB] last:border-b-0 hover:bg-[#F9FAFB] transition-colors rounded-none px-[12px]">
                  <div>
                    <p className="font-[600] text-[#111827] text-[14px]">{s.name}</p>
                    <p className="text-[12px] text-[#6B7280]">Roll: {s.id.slice(0, 6)}</p>
                  </div>
                  <button 
                    onClick={() => toggleStatus(s.id)}
                    className={`px-[12px] py-[6px] rounded-full font-[600] text-[11px] transition-colors w-[80px] border-none cursor-pointer uppercase tracking-wider ${attendance[s.id] === 'Present' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}
                  >
                    {attendance[s.id] || 'Present'}
                  </button>
                </div>
              ))
            )}
          </div>

          {students.length > 0 && (
            <div className="mt-8 flex justify-end">
              <button 
                onClick={handleSave} 
                disabled={saving}
                className="px-[16px] py-[8px] bg-[#2563EB] text-white rounded-[8px] font-[600] text-[12px] border-none cursor-pointer hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Submit Attendance'}
              </button>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
