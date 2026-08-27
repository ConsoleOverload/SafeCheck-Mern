import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { ShieldCheck, Mail, Lock } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const data = await login(email, password);
      if (data.success && data.user) {
        if (data.user.role === 'student') {
          navigate('/student/dashboard');
        } else if (data.user.role === 'trusted_contact') {
          navigate('/contact/dashboard');
        } else {
          navigate('/student/dashboard');
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to login. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-[420px] mx-auto px-4 py-20 relative bg-grid-pattern min-h-[85vh] flex items-center justify-center">
      {/* Background soft glow orbs */}
      <div className="absolute top-[20%] left-[-20%] w-[300px] h-[300px] bg-blue-600/5 rounded-full blur-[80px] pointer-events-none -z-10" />
      <div className="absolute bottom-[20%] right-[-20%] w-[250px] h-[250px] bg-indigo-600/5 rounded-full blur-[70px] pointer-events-none -z-10" />

      <Card className="border border-border/50 shadow-2xl relative w-full overflow-hidden">
        {/* Top visual glow bar */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-500" />
        
        <CardHeader className="text-center pb-2">
          <div className="mx-auto bg-blue-600/10 p-2.5 w-fit rounded-2xl border border-blue-500/25 mb-4 text-blue-500 shadow-sm">
            <ShieldCheck size={22} className="animate-pulse" />
          </div>
          <CardTitle className="text-xl font-extrabold text-white tracking-tight">Welcome Back</CardTitle>
          <CardDescription className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-2">Sign in to SafeCheck</CardDescription>
        </CardHeader>
        <CardContent className="mt-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3 px-4 rounded-xl mb-5 font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail size={14} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="block w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock size={14} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
                />
              </div>
            </div>

            <Button type="submit" className="w-full mt-6 py-3 text-xs uppercase tracking-wider font-bold" isLoading={isLoading}>
              Sign In
            </Button>
          </form>

          <p className="text-center text-xs text-slate-450 mt-8 font-medium">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
