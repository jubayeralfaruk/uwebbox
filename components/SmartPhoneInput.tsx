'use client';

import { useState } from 'react';

const COUNTRY_CODES = [
  { code: '+880', label: 'BD +880', flag: '🇧🇩', placeholder: '01953-188271' },
  { code: '+1', label: 'US/CA +1', flag: '🇺🇸', placeholder: '555-0199' },
  { code: '+44', label: 'UK +44', flag: '🇬🇧', placeholder: '7911-123456' },
  { code: '+91', label: 'IN +91', flag: '🇮🇳', placeholder: '98765-43210' },
  { code: '+971', label: 'UAE +971', flag: '🇦🇪', placeholder: '50-1234567' },
  { code: '+966', label: 'KSA +966', flag: '🇸🇦', placeholder: '50-1234567' },
  { code: '+60', label: 'MY +60', flag: '🇲🇾', placeholder: '12-3456789' },
  { code: '+65', label: 'SG +65', flag: '🇸🇬', placeholder: '8123-4567' },
  { code: '+61', label: 'AU +61', flag: '🇦🇺', placeholder: '412-345678' },
] as const;

function normalizeCombinedPhone(countryCode: string, localInput: string): string {
  const trimmed = localInput.trim();
  if (!trimmed) return '';

  // If user pasted a full international number starting with +
  if (trimmed.startsWith('+')) {
    const cleaned = `+${trimmed.slice(1).replace(/[^\d]/g, '')}`;
    return cleaned;
  }

  let digits = trimmed.replace(/[^\d]/g, '');
  if (!digits) return '';

  const ccDigits = countryCode.replace('+', '');
  if (digits.startsWith(ccDigits) && digits.length >= ccDigits.length + 7) {
    digits = digits.slice(ccDigits.length);
  }

  // For Bangladesh (+880), strip leading 0 so 01953188271 becomes +8801953188271
  if (countryCode === '+880' && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  return `${countryCode}${digits}`;
}

export default function SmartPhoneInput({
  id,
  value,
  onChange,
  required = true,
}: {
  id: string;
  value: string;
  onChange: (normalizedE164: string) => void;
  required?: boolean;
}) {
  const [countryCode, setCountryCode] = useState<string>('+880');
  const [localNumber, setLocalNumber] = useState<string>(() => {
    if (value.startsWith('+880')) return `0${value.slice(4)}`;
    return value;
  });

  const activeCountry =
    COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  const handleCountryChange = (nextCode: string) => {
    setCountryCode(nextCode);
    onChange(normalizeCombinedPhone(nextCode, localNumber));
  };

  const handleNumberChange = (raw: string) => {
    // Auto-detect country if user pastes +880..., +1..., +44..., etc.
    const trimmed = raw.trim();
    if (trimmed.startsWith('+')) {
      const matched = [...COUNTRY_CODES]
        .sort((a, b) => b.code.length - a.code.length)
        .find((c) => trimmed.startsWith(c.code));
      if (matched) {
        setCountryCode(matched.code);
        let rest = trimmed.slice(matched.code.length).replace(/[^\d]/g, '');
        if (matched.code === '+880' && !rest.startsWith('0') && rest.length === 10) {
          rest = `0${rest}`;
        }
        setLocalNumber(rest);
        onChange(normalizeCombinedPhone(matched.code, rest));
        return;
      }
    }

    setLocalNumber(raw);
    onChange(normalizeCombinedPhone(countryCode, raw));
  };

  return (
    <div className="flex items-stretch gap-2">
      <select
        aria-label="Country code"
        value={countryCode}
        onChange={(e) => handleCountryChange(e.target.value)}
        className="h-12 light:h-11 px-2.5 rounded-xl light:rounded-lg uwb-input text-xs font-mono shrink-0 cursor-pointer"
      >
        {COUNTRY_CODES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.flag} {c.label}
          </option>
        ))}
      </select>
      <input
        id={id}
        type="tel"
        required={required}
        value={localNumber}
        onChange={(e) => handleNumberChange(e.target.value)}
        placeholder={activeCountry.placeholder}
        className="flex-1 min-w-0 h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm font-mono"
      />
    </div>
  );
}
