import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { getSupportWhatsappUrl } from '../utils/format';
import { HardHatLogo } from './Logo';

// Senha de acesso ao aplicativo (troque aqui quando precisar)
export const ACCESS_PASSWORD = 'OBRA2026';

interface AccessGateProps {
  onUnlock: () => void;
}

export const AccessGate: React.FC<AccessGateProps> = ({ onUnlock }) => {
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === ACCESS_PASSWORD) {
      setErrorMsg('');
      onUnlock();
    } else {
      setErrorMsg('Senha incorreta. Confira a senha que chegou no seu WhatsApp.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="card-obra w-full max-w-sm p-6 space-y-5 text-center"
      >
        <div className="flex justify-center">
          <HardHatLogo size={54} />
        </div>

        <h1 className="titulo text-2xl text-[#0B2A3C]">
          Digite sua senha de acesso
        </h1>

        <p className="text-base font-bold bg-[#F4F6F8] text-[#0B2A3C] rounded-2xl py-2.5 px-4">
          Senha: <span className="text-[#F47B20]">{ACCESS_PASSWORD}</span>
        </p>

        <div className="text-left space-y-2">
          <div className="relative">
            <Lock className="w-5 h-5 text-[#6E757C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              className="campo !pl-11 text-lg"
              placeholder="Sua senha"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              autoFocus
            />
          </div>

          {errorMsg && (
            <p className="text-base font-semibold text-red-600 bg-red-50 rounded-2xl p-3">
              {errorMsg}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="btn-principal w-full py-4 text-lg"
        >
          Entrar
        </button>

        <p className="text-base text-[#5A6068] leading-relaxed">
          A senha chegou no seu WhatsApp junto com o link. Não achou?{' '}
          <a
            href={getSupportWhatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#F47B20] underline"
          >
            Fale com a gente
          </a>
        </p>
      </form>
    </div>
  );
};
