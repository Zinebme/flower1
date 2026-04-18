import { useState } from 'react';
import { adminLogin } from '../store';
import { Lock, Eye, EyeOff, Flower2 } from 'lucide-react';

interface Props {
  onLogin: () => void;
}

export default function AdminLogin({ onLogin }: Props) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    setTimeout(() => {
      if (adminLogin(password)) {
        onLogin();
      } else {
        setError('Mot de passe incorrect');
      }
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#c9a96e] rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#d4af37] rounded-full blur-[150px]" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#c9a96e] to-[#d4af37] flex items-center justify-center mx-auto mb-4">
            <Flower2 className="w-10 h-10 text-black" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wider" style={{ fontFamily: 'Georgia, serif' }}>
            Administration
          </h1>
          <p className="text-gray-400 text-sm mt-2">Flower by me — Panel Admin</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8">
          <div className="mb-6">
            <label className="block text-gray-400 text-sm mb-2">Mot de passe administrateur</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-12 py-3.5 text-white placeholder-gray-600 focus:border-[#c9a96e] focus:outline-none transition-colors"
                placeholder="••••••••"
                autoFocus
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && (
              <p className="text-red-400 text-sm mt-2 flex items-center gap-1">
                <span>⚠</span> {error}
              </p>
            )}
          </div>

          <button type="submit" disabled={loading || !password}
            className="w-full bg-gradient-to-r from-[#c9a96e] to-[#d4af37] text-black py-3.5 rounded-xl font-bold tracking-wider text-sm hover:shadow-lg hover:shadow-[#c9a96e]/25 transition-all disabled:opacity-50">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                Connexion...
              </span>
            ) : 'SE CONNECTER'}
          </button>

          <p className="text-center text-gray-600 text-xs mt-6">
            Mot de passe par défaut : flower2024
          </p>
        </form>
      </div>
    </div>
  );
}
