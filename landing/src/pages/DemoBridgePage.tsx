import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { DemoShell } from '../components/demo/DemoShell';
import { OrbAvatar } from '../components/demo/OrbAvatar';
import { findStudentById } from '../data/demoStudents';

interface DemoBridgePageProps {
  mode: 'match' | 'chat';
}

export const DemoBridgePage: React.FC<DemoBridgePageProps> = ({ mode }) => {
  const { id } = useParams<{ id: string }>();
  const student = id ? findStudentById(id) : undefined;

  return (
    <DemoShell>
      <div className="mx-auto max-w-[680px] rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[rgba(14,19,29,0.88)] p-6 sm:p-8">
        {student ? (
          <div className="flex items-center gap-4 mb-5">
            <OrbAvatar signature={student.orbSignature} size={52} />
            <div>
              <p className="font-tech text-xs uppercase tracking-[0.14em] text-[#34D1BF]">
                {student.program} · {student.year}
              </p>
              <h1 className="font-editorial text-3xl text-[#F3EEE6]">{student.displayName}</h1>
            </div>
          </div>
        ) : (
          <h1 className="font-editorial text-3xl text-[#F3EEE6]">Match Workspace</h1>
        )}

        <p className="text-sm leading-relaxed text-[#C5CDD8]">
          {mode === 'match'
            ? 'Full tabbed Match Card + interactive What-If Lab will open here in Step (c).'
            : 'Simulated persona conversation view will open here in Step (d).'}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/demo/discover"
            className="min-h-[44px] inline-flex items-center rounded-full bg-[#F3EEE6] px-5 py-2 text-sm font-semibold text-[#07090F] no-underline hover:bg-[#FF8552]"
          >
            ← Back to Top-3 Reveal
          </Link>
        </div>
      </div>
    </DemoShell>
  );
};
