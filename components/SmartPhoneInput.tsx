'use client';

import { useState } from 'react';

interface CountryDialCode {
  iso: string;
  code: string;
  name: string;
  placeholder?: string;
}

const COUNTRY_CODES: readonly CountryDialCode[] = [
  // Default at top
  { iso: 'BD', code: '+880', name: 'Bangladesh', placeholder: '01953-188271' },
  // All countries alphabetically (A-Z)
  { iso: 'AF', code: '+93', name: 'Afghanistan' },
  { iso: 'AL', code: '+355', name: 'Albania' },
  { iso: 'DZ', code: '+213', name: 'Algeria' },
  { iso: 'AD', code: '+376', name: 'Andorra' },
  { iso: 'AO', code: '+244', name: 'Angola' },
  { iso: 'AG', code: '+1268', name: 'Antigua & Barbuda' },
  { iso: 'AR', code: '+54', name: 'Argentina' },
  { iso: 'AM', code: '+374', name: 'Armenia' },
  { iso: 'AU', code: '+61', name: 'Australia' },
  { iso: 'AT', code: '+43', name: 'Austria' },
  { iso: 'AZ', code: '+994', name: 'Azerbaijan' },
  { iso: 'BS', code: '+1242', name: 'Bahamas' },
  { iso: 'BH', code: '+973', name: 'Bahrain' },
  { iso: 'BB', code: '+1246', name: 'Barbados' },
  { iso: 'BY', code: '+375', name: 'Belarus' },
  { iso: 'BE', code: '+32', name: 'Belgium' },
  { iso: 'BZ', code: '+501', name: 'Belize' },
  { iso: 'BJ', code: '+229', name: 'Benin' },
  { iso: 'BT', code: '+975', name: 'Bhutan' },
  { iso: 'BO', code: '+591', name: 'Bolivia' },
  { iso: 'BA', code: '+387', name: 'Bosnia & Herzegovina' },
  { iso: 'BW', code: '+267', name: 'Botswana' },
  { iso: 'BR', code: '+55', name: 'Brazil' },
  { iso: 'BN', code: '+673', name: 'Brunei' },
  { iso: 'BG', code: '+359', name: 'Bulgaria' },
  { iso: 'BF', code: '+226', name: 'Burkina Faso' },
  { iso: 'BI', code: '+257', name: 'Burundi' },
  { iso: 'KH', code: '+855', name: 'Cambodia' },
  { iso: 'CM', code: '+237', name: 'Cameroon' },
  { iso: 'CA', code: '+1', name: 'Canada' },
  { iso: 'CV', code: '+238', name: 'Cape Verde' },
  { iso: 'CF', code: '+236', name: 'Central African Republic' },
  { iso: 'TD', code: '+235', name: 'Chad' },
  { iso: 'CL', code: '+56', name: 'Chile' },
  { iso: 'CN', code: '+86', name: 'China' },
  { iso: 'CO', code: '+57', name: 'Colombia' },
  { iso: 'KM', code: '+269', name: 'Comoros' },
  { iso: 'CG', code: '+242', name: 'Congo' },
  { iso: 'CD', code: '+243', name: 'Congo (DRC)' },
  { iso: 'CR', code: '+506', name: 'Costa Rica' },
  { iso: 'CI', code: '+225', name: "Cote d'Ivoire" },
  { iso: 'HR', code: '+385', name: 'Croatia' },
  { iso: 'CU', code: '+53', name: 'Cuba' },
  { iso: 'CY', code: '+357', name: 'Cyprus' },
  { iso: 'CZ', code: '+420', name: 'Czech Republic' },
  { iso: 'DK', code: '+45', name: 'Denmark' },
  { iso: 'DJ', code: '+253', name: 'Djibouti' },
  { iso: 'DM', code: '+1767', name: 'Dominica' },
  { iso: 'DO', code: '+1809', name: 'Dominican Republic' },
  { iso: 'EC', code: '+593', name: 'Ecuador' },
  { iso: 'EG', code: '+20', name: 'Egypt' },
  { iso: 'SV', code: '+503', name: 'El Salvador' },
  { iso: 'GQ', code: '+240', name: 'Equatorial Guinea' },
  { iso: 'ER', code: '+291', name: 'Eritrea' },
  { iso: 'EE', code: '+372', name: 'Estonia' },
  { iso: 'SZ', code: '+268', name: 'Eswatini' },
  { iso: 'ET', code: '+251', name: 'Ethiopia' },
  { iso: 'FJ', code: '+679', name: 'Fiji' },
  { iso: 'FI', code: '+358', name: 'Finland' },
  { iso: 'FR', code: '+33', name: 'France' },
  { iso: 'GA', code: '+241', name: 'Gabon' },
  { iso: 'GM', code: '+220', name: 'Gambia' },
  { iso: 'GE', code: '+995', name: 'Georgia' },
  { iso: 'DE', code: '+49', name: 'Germany' },
  { iso: 'GH', code: '+233', name: 'Ghana' },
  { iso: 'GR', code: '+30', name: 'Greece' },
  { iso: 'GD', code: '+1473', name: 'Grenada' },
  { iso: 'GT', code: '+502', name: 'Guatemala' },
  { iso: 'GN', code: '+224', name: 'Guinea' },
  { iso: 'GW', code: '+245', name: 'Guinea-Bissau' },
  { iso: 'GY', code: '+592', name: 'Guyana' },
  { iso: 'HT', code: '+509', name: 'Haiti' },
  { iso: 'HN', code: '+504', name: 'Honduras' },
  { iso: 'HK', code: '+852', name: 'Hong Kong' },
  { iso: 'HU', code: '+36', name: 'Hungary' },
  { iso: 'IS', code: '+354', name: 'Iceland' },
  { iso: 'IN', code: '+91', name: 'India' },
  { iso: 'ID', code: '+62', name: 'Indonesia' },
  { iso: 'IR', code: '+98', name: 'Iran' },
  { iso: 'IQ', code: '+964', name: 'Iraq' },
  { iso: 'IE', code: '+353', name: 'Ireland' },
  { iso: 'IL', code: '+972', name: 'Israel' },
  { iso: 'IT', code: '+39', name: 'Italy' },
  { iso: 'JM', code: '+1876', name: 'Jamaica' },
  { iso: 'JP', code: '+81', name: 'Japan' },
  { iso: 'JO', code: '+962', name: 'Jordan' },
  { iso: 'KZ', code: '+7', name: 'Kazakhstan' },
  { iso: 'KE', code: '+254', name: 'Kenya' },
  { iso: 'KI', code: '+686', name: 'Kiribati' },
  { iso: 'KW', code: '+965', name: 'Kuwait' },
  { iso: 'KG', code: '+996', name: 'Kyrgyzstan' },
  { iso: 'LA', code: '+856', name: 'Laos' },
  { iso: 'LV', code: '+371', name: 'Latvia' },
  { iso: 'LB', code: '+961', name: 'Lebanon' },
  { iso: 'LS', code: '+266', name: 'Lesotho' },
  { iso: 'LR', code: '+231', name: 'Liberia' },
  { iso: 'LY', code: '+218', name: 'Libya' },
  { iso: 'LI', code: '+423', name: 'Liechtenstein' },
  { iso: 'LT', code: '+370', name: 'Lithuania' },
  { iso: 'LU', code: '+352', name: 'Luxembourg' },
  { iso: 'MO', code: '+853', name: 'Macau' },
  { iso: 'MG', code: '+261', name: 'Madagascar' },
  { iso: 'MW', code: '+265', name: 'Malawi' },
  { iso: 'MY', code: '+60', name: 'Malaysia' },
  { iso: 'MV', code: '+960', name: 'Maldives' },
  { iso: 'ML', code: '+223', name: 'Mali' },
  { iso: 'MT', code: '+356', name: 'Malta' },
  { iso: 'MR', code: '+222', name: 'Mauritania' },
  { iso: 'MU', code: '+230', name: 'Mauritius' },
  { iso: 'MX', code: '+52', name: 'Mexico' },
  { iso: 'MD', code: '+373', name: 'Moldova' },
  { iso: 'MC', code: '+377', name: 'Monaco' },
  { iso: 'MN', code: '+976', name: 'Mongolia' },
  { iso: 'ME', code: '+382', name: 'Montenegro' },
  { iso: 'MA', code: '+212', name: 'Morocco' },
  { iso: 'MZ', code: '+258', name: 'Mozambique' },
  { iso: 'MM', code: '+95', name: 'Myanmar' },
  { iso: 'NA', code: '+264', name: 'Namibia' },
  { iso: 'NP', code: '+977', name: 'Nepal' },
  { iso: 'NL', code: '+31', name: 'Netherlands' },
  { iso: 'NZ', code: '+64', name: 'New Zealand' },
  { iso: 'NI', code: '+505', name: 'Nicaragua' },
  { iso: 'NE', code: '+227', name: 'Niger' },
  { iso: 'NG', code: '+234', name: 'Nigeria' },
  { iso: 'MK', code: '+389', name: 'North Macedonia' },
  { iso: 'NO', code: '+47', name: 'Norway' },
  { iso: 'OM', code: '+968', name: 'Oman' },
  { iso: 'PK', code: '+92', name: 'Pakistan' },
  { iso: 'PS', code: '+970', name: 'Palestine' },
  { iso: 'PA', code: '+507', name: 'Panama' },
  { iso: 'PG', code: '+675', name: 'Papua New Guinea' },
  { iso: 'PY', code: '+595', name: 'Paraguay' },
  { iso: 'PE', code: '+51', name: 'Peru' },
  { iso: 'PH', code: '+63', name: 'Philippines' },
  { iso: 'PL', code: '+48', name: 'Poland' },
  { iso: 'PT', code: '+351', name: 'Portugal' },
  { iso: 'QA', code: '+974', name: 'Qatar' },
  { iso: 'RO', code: '+40', name: 'Romania' },
  { iso: 'RU', code: '+7', name: 'Russia' },
  { iso: 'RW', code: '+250', name: 'Rwanda' },
  { iso: 'SA', code: '+966', name: 'Saudi Arabia' },
  { iso: 'SN', code: '+221', name: 'Senegal' },
  { iso: 'RS', code: '+381', name: 'Serbia' },
  { iso: 'SC', code: '+248', name: 'Seychelles' },
  { iso: 'SL', code: '+232', name: 'Sierra Leone' },
  { iso: 'SG', code: '+65', name: 'Singapore' },
  { iso: 'SK', code: '+421', name: 'Slovakia' },
  { iso: 'SI', code: '+386', name: 'Slovenia' },
  { iso: 'SB', code: '+677', name: 'Solomon Islands' },
  { iso: 'SO', code: '+252', name: 'Somalia' },
  { iso: 'ZA', code: '+27', name: 'South Africa' },
  { iso: 'KR', code: '+82', name: 'South Korea' },
  { iso: 'SS', code: '+211', name: 'South Sudan' },
  { iso: 'ES', code: '+34', name: 'Spain' },
  { iso: 'LK', code: '+94', name: 'Sri Lanka' },
  { iso: 'SD', code: '+249', name: 'Sudan' },
  { iso: 'SR', code: '+597', name: 'Suriname' },
  { iso: 'SE', code: '+46', name: 'Sweden' },
  { iso: 'CH', code: '+41', name: 'Switzerland' },
  { iso: 'SY', code: '+963', name: 'Syria' },
  { iso: 'TW', code: '+886', name: 'Taiwan' },
  { iso: 'TJ', code: '+992', name: 'Tajikistan' },
  { iso: 'TZ', code: '+255', name: 'Tanzania' },
  { iso: 'TH', code: '+66', name: 'Thailand' },
  { iso: 'TL', code: '+670', name: 'Timor-Leste' },
  { iso: 'TG', code: '+228', name: 'Togo' },
  { iso: 'TO', code: '+676', name: 'Tonga' },
  { iso: 'TT', code: '+1868', name: 'Trinidad & Tobago' },
  { iso: 'TN', code: '+216', name: 'Tunisia' },
  { iso: 'TR', code: '+90', name: 'Turkey' },
  { iso: 'TM', code: '+993', name: 'Turkmenistan' },
  { iso: 'UG', code: '+256', name: 'Uganda' },
  { iso: 'UA', code: '+380', name: 'Ukraine' },
  { iso: 'AE', code: '+971', name: 'United Arab Emirates' },
  { iso: 'GB', code: '+44', name: 'United Kingdom' },
  { iso: 'US', code: '+1', name: 'United States' },
  { iso: 'UY', code: '+598', name: 'Uruguay' },
  { iso: 'UZ', code: '+998', name: 'Uzbekistan' },
  { iso: 'VU', code: '+678', name: 'Vanuatu' },
  { iso: 'VE', code: '+58', name: 'Venezuela' },
  { iso: 'VN', code: '+84', name: 'Vietnam' },
  { iso: 'YE', code: '+967', name: 'Yemen' },
  { iso: 'ZM', code: '+260', name: 'Zambia' },
  { iso: 'ZW', code: '+263', name: 'Zimbabwe' },
  { iso: 'INTL', code: 'OTHER', name: 'Other Country (+)' },
];

function normalizeCombinedPhone(countryCode: string, localInput: string): string {
  const trimmed = localInput.trim();
  if (!trimmed) return '';

  // If user pasted a full international number starting with +
  if (trimmed.startsWith('+')) {
    return `+${trimmed.slice(1).replace(/[^\d]/g, '')}`;
  }

  let digits = trimmed.replace(/[^\d]/g, '');
  if (!digits) return '';

  if (countryCode === 'OTHER') {
    return `+${digits}`;
  }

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
  const [selectedIso, setSelectedIso] = useState<string>('BD');
  const [localNumber, setLocalNumber] = useState<string>(() => {
    if (value.startsWith('+880')) return `0${value.slice(4)}`;
    return value;
  });

  const activeCountry =
    COUNTRY_CODES.find((c) => c.iso === selectedIso) || COUNTRY_CODES[0];

  const handleCountryChange = (nextIso: string) => {
    setSelectedIso(nextIso);
    const nextCountry =
      COUNTRY_CODES.find((c) => c.iso === nextIso) || COUNTRY_CODES[0];
    onChange(normalizeCombinedPhone(nextCountry.code, localNumber));
  };

  const handleNumberChange = (raw: string) => {
    // Auto-detect country if user pastes +880..., +234..., +44..., etc.
    const trimmed = raw.trim();
    if (trimmed.startsWith('+')) {
      const matched = [...COUNTRY_CODES]
        .filter((c) => c.code !== 'OTHER')
        .sort((a, b) => b.code.length - a.code.length)
        .find((c) => trimmed.startsWith(c.code));
      if (matched) {
        setSelectedIso(matched.iso);
        let rest = trimmed.slice(matched.code.length).replace(/[^\d]/g, '');
        if (matched.code === '+880' && !rest.startsWith('0') && rest.length === 10) {
          rest = `0${rest}`;
        }
        setLocalNumber(rest);
        onChange(normalizeCombinedPhone(matched.code, rest));
        return;
      }

      // Unlisted international dial code -> switch to Other (+)
      setSelectedIso('INTL');
      const cleaned = `+${trimmed.slice(1).replace(/[^\d]/g, '')}`;
      setLocalNumber(cleaned);
      onChange(cleaned);
      return;
    }

    setLocalNumber(raw);
    onChange(normalizeCombinedPhone(activeCountry.code, raw));
  };

  return (
    <div className="flex items-stretch gap-2">
      <select
        aria-label="Country dial code"
        value={selectedIso}
        onChange={(e) => handleCountryChange(e.target.value)}
        className="w-[155px] sm:w-[170px] h-12 light:h-11 px-2.5 rounded-xl light:rounded-lg uwb-input text-xs font-mono shrink-0 cursor-pointer"
      >
        {COUNTRY_CODES.map((c) => (
          <option key={c.iso} value={c.iso}>
            {c.code === 'OTHER'
              ? c.name
              : `${c.iso} ${c.code} · ${c.name}`}
          </option>
        ))}
      </select>
      <input
        id={id}
        type="tel"
        required={required}
        value={localNumber}
        onChange={(e) => handleNumberChange(e.target.value)}
        placeholder={activeCountry.placeholder || 'Phone number'}
        className="flex-1 min-w-0 h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm font-mono"
      />
    </div>
  );
}
