import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { ShieldAlert } from 'lucide-react';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    // Listener para o Android resetar o loading se o login for cancelado ou falhar
    (window as any).resetLoginLoading = (mensagemErro?: string) => {
      setLoading(false);
      if (mensagemErro) setErro(mensagemErro);
    };
    return () => {
      delete (window as any).resetLoginLoading;
    };
  }, []);

  const handleGoogleLogin = async () => {
    // SUPORTE AO LOGIN NATIVO ANDROID (Operação Meridian Pattern)
    if ((window as any).Android) {
      setLoading(true);
      (window as any).Android.startGoogleLogin();
      return;
    }

    setLoading(true);
    setErro(null);

    // Timeout de segurança: Se o redirecionamento OAuth demorar mais de 10s sem resposta/redirecionamento, liberar botão
    const loginTimeout = setTimeout(() => {
      setLoading(false);
      setErro('O redirecionamento do Google demorou mais que o esperado. Por favor, tente novamente.');
    }, 10000);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        clearTimeout(loginTimeout);
        setErro('Erro ao autenticar com o Google: ' + error.message);
        setLoading(false);
      }
    } catch (err: any) {
      clearTimeout(loginTimeout);
      setErro(err.message || 'Erro inesperado ao realizar login.');
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col justify-center min-h-[calc(100vh-4rem)] p-6 w-full max-w-md mx-auto">
      <div className="text-center mb-8 flex flex-col items-center">
        {/* Logo GoPlay destacado */}
        <img src="/goplay.png" alt="GoPlay Logo" className="w-28 h-28 object-contain rounded-2xl mb-4 drop-shadow-md" />
        <p className="text-slate-600 text-sm font-medium">
          Monte times, organize partidas e gerencie seus jogos.
        </p>
      </div>

      <div className="glass p-8 rounded-2xl shadow-xl shadow-slate-200/25 text-center relative overflow-hidden border border-slate-100">
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#eb3237] to-red-500" />
        
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Bem-vindo</h2>
        <p className="text-xs text-slate-600 mb-8">Acesse de forma rápida e segura utilizando sua conta Google.</p>
        
        {erro && (
          <div className="flex items-center gap-2 mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-left text-sm">
            <ShieldAlert size={18} className="shrink-0 text-red-400" />
            <span>{erro}</span>
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-4 px-4 bg-white hover:bg-slate-50 text-slate-900 font-bold rounded-xl shadow-lg active:scale-[0.98] transition-all text-sm flex justify-center items-center gap-3 cursor-pointer border border-slate-200"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
              <span>Entrar com o Google</span>
            </>
          )}
        </button>
        <a href="/privacidade.html" className="inline-block mt-6 text-xs font-semibold text-red-700 underline underline-offset-4">Política de Privacidade</a>
      </div>
    </div>
  );
}
