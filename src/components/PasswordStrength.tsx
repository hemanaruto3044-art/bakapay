import React from 'react';
import { cn } from '../lib/utils';

interface PasswordStrengthProps {
  password: string;
}

export function getPasswordStrength(password: string) {
  if (!password) return { score: 0, label: '', color: 'bg-gray-200' };
  
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: 'Weak', color: 'bg-red-500' };
  if (score <= 3) return { score, label: 'Fair', color: 'bg-yellow-500' };
  if (score <= 4) return { score, label: 'Good', color: 'bg-blue-500' };
  return { score, label: 'Strong', color: 'bg-[#2ecc71]' };
}

export default function PasswordStrength({ password }: PasswordStrengthProps) {
  const strength = getPasswordStrength(password);
  
  if (!password) return null;

  return (
    <div className="mt-2 space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Strength: {strength.label}</span>
      </div>
      <div className="flex space-x-1 h-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <div 
            key={level}
            className={cn(
              "flex-1 rounded-full transition-all duration-300",
              level <= strength.score ? strength.color : "bg-gray-100"
            )}
          />
        ))}
      </div>
    </div>
  );
}
