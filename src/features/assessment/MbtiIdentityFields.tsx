import React from 'react';

interface MbtiIdentityFieldsProps {
  nameId: string;
  programId: string;
  yearId: string;
  displayName: string;
  program: string;
  year: string;
  onChangeDisplayName: (value: string) => void;
  onChangeProgram: (value: string) => void;
  onChangeYear: (value: string) => void;
}

export const MbtiIdentityFields: React.FC<MbtiIdentityFieldsProps> = ({
  nameId,
  programId,
  yearId,
  displayName,
  program,
  year,
  onChangeDisplayName,
  onChangeProgram,
  onChangeYear,
}) => (
  <div className="mt-5 grid gap-3 rounded-2xl border border-[rgba(243,238,230,0.1)] bg-[rgba(7,9,15,0.5)] p-4 sm:grid-cols-3">
    <div>
      <label htmlFor={nameId} className="block font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#A8B1BE] mb-1">
        First name / nickname
      </label>
      <input
        id={nameId}
        type="text"
        value={displayName}
        onChange={(e) => onChangeDisplayName(e.target.value)}
        className="w-full min-h-[40px] rounded-lg border border-[rgba(243,238,230,0.18)] bg-[rgba(14,19,29,0.85)] px-3 text-sm text-[#F3EEE6]"
      />
    </div>
    <div>
      <label htmlFor={programId} className="block font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#A8B1BE] mb-1">
        Program or interest area
      </label>
      <input
        id={programId}
        type="text"
        value={program}
        onChange={(e) => onChangeProgram(e.target.value)}
        className="w-full min-h-[40px] rounded-lg border border-[rgba(243,238,230,0.18)] bg-[rgba(14,19,29,0.85)] px-3 text-sm text-[#F3EEE6]"
      />
    </div>
    <div>
      <label htmlFor={yearId} className="block font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#A8B1BE] mb-1">
        Year
      </label>
      <select
        id={yearId}
        value={year}
        onChange={(e) => onChangeYear(e.target.value)}
        className="w-full min-h-[40px] rounded-lg border border-[rgba(243,238,230,0.18)] bg-[rgba(14,19,29,0.85)] px-3 text-sm text-[#F3EEE6]"
      >
        <option value="1st year">1st year</option>
        <option value="2nd year">2nd year</option>
        <option value="3rd year">3rd year</option>
        <option value="4th year">4th year</option>
        <option value="Graduate">Graduate</option>
      </select>
    </div>
  </div>
);
