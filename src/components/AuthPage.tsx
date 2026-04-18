import React, { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, set } from 'firebase/database';
import { BookOpen, UserCircle2, KeyRound } from 'lucide-react';
import { motion } from 'motion/react';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState(''); // Essential for student
  const [role, setRole] = useState<'admin' | 'teacher' | 'student'>('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Save user role and extra details
        await set(ref(db, `users/${user.uid}`), {
          email,
          role,
          phone,
          createdAt: new Date().toISOString()
        });

        // If student, we might need an initial student record or wait for admin to create one.
        // The spec says Admin creates students. We just set the role for now.
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4 font-sans text-[#111827]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[16px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-1px_rgba(0,0,0,0.06)] overflow-hidden border-none"
      >
        <div className="bg-[#2563EB] p-[32px] text-center">
          <div className="inline-flex items-center justify-center w-[64px] h-[64px] rounded-[16px] bg-white/20 mb-[16px]">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-[24px] font-[800] text-white">EduFlow</h1>
          <p className="text-[#DBEAFE] mt-2 text-[14px]">School Management System</p>
        </div>

        <div className="p-[32px]">
          <h2 className="text-[20px] font-[600] text-[#111827] mb-[24px] text-center">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[13px] font-[500] text-[#6B7280] mb-1">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserCircle2 className="h-5 w-5 text-[#6B7280]" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-[40px] pr-[12px] py-[12px] border border-[#E5E7EB] rounded-[8px] focus:outline-none focus:border-[#2563EB] text-[14px]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-[500] text-[#6B7280] mb-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <KeyRound className="h-5 w-5 text-[#6B7280]" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-[40px] pr-[12px] py-[12px] border border-[#E5E7EB] rounded-[8px] focus:outline-none focus:border-[#2563EB] text-[14px]"
                  required
                  minLength={6}
                />
              </div>
            </div>

            {!isLogin && (
              <>
                <div>
                  <label className="block text-[13px] font-[500] text-[#6B7280] mb-1">Phone Number (Required for Students)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full px-[12px] py-[12px] border border-[#E5E7EB] rounded-[8px] focus:outline-none focus:border-[#2563EB] text-[14px]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-[500] text-[#6B7280] mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="block w-full px-[12px] py-[12px] border border-[#E5E7EB] rounded-[8px] focus:outline-none focus:border-[#2563EB] text-[14px]"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin</option>
                  </select>
                  <p className="text-[11px] text-[#6B7280] mt-1">In a real app, admin/teacher signup would require special codes.</p>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-[12px] px-4 border-none rounded-[8px] font-[600] text-[14px] text-white bg-[#2563EB] hover:bg-blue-700 cursor-pointer disabled:opacity-50 mt-[24px]"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-[13px] font-[600] text-[#2563EB] hover:text-blue-700 cursor-pointer border-none bg-transparent"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
