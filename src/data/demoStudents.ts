import type { StudentProfile } from '../types/horizon';
import { hydrateStudentWithAssessmentDepth } from './demoPersonaDepth';
import { DEMO_UNIVERSITY_NAME, LOGIN_PERSONA_PROFILES } from './students/loginPersonas';
import { POOL_COHORT_A } from './students/poolCohortA';
import { POOL_COHORT_B } from './students/poolCohortB';
import { POOL_COHORT_C } from './students/poolCohortC';

export { DEMO_UNIVERSITY_NAME };

const RAW_DEMO_STUDENTS: StudentProfile[] = [
  ...LOGIN_PERSONA_PROFILES,
  ...POOL_COHORT_A,
  ...POOL_COHORT_B,
  ...POOL_COHORT_C,
];

export const DEMO_STUDENTS: StudentProfile[] = RAW_DEMO_STUDENTS.map(
  hydrateStudentWithAssessmentDepth
);

export const DEMO_LOGIN_PERSONAS: StudentProfile[] = DEMO_STUDENTS.filter(
  (student) => student.isLoginPersona
);

export function findStudentById(id: string): StudentProfile | undefined {
  return DEMO_STUDENTS.find((student) => student.id === id);
}
