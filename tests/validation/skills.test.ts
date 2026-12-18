import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';

const SKILLS_DIR = join(__dirname, '..', '..', 'skills');

const EXPECTED_SKILLS = [
  'analyze-cbo-obj', 'analyze-code', 'analyze-symptom', 'ask-consultant',
  'compare-programs', 'create-object', 'create-program', 'deep-interview', 'design-lead', 'humanize-ko',
  'mcp-setup', 'program-to-spec', 'release', 'sap-diagram', 'sap-doctor', 'sap-guide-docx',
  'sap-option', 'sapgui-mockup', 'setup', 'team', 'trust-session',
];

describe('Skills Validation', () => {
  it(`all ${EXPECTED_SKILLS.length} skill directories exist`, () => {
    for (const skill of EXPECTED_SKILLS) {
      const dir = join(SKILLS_DIR, skill);
      expect(existsSync(dir), `Missing skill directory: ${skill}`).toBe(true);
    }
  });

  for (const skill of EXPECTED_SKILLS) {
    describe(`mzc-sap:${skill}`, () => {
      const skillFile = join(SKILLS_DIR, skill, 'SKILL.md');

      it('SKILL.md exists', () => {
        expect(existsSync(skillFile)).toBe(true);
      });

      it('has valid frontmatter', () => {
        if (!existsSync(skillFile)) return;
        const content = readFileSync(skillFile, 'utf-8');
        const frontmatterMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        expect(frontmatterMatch, 'Missing frontmatter delimiters').toBeTruthy();
        const fm = frontmatterMatch![1];
        expect(fm).toContain('name:');
        expect(fm).toContain('description:');
      });

      it('has mzc-sap: prefix in name', () => {
        if (!existsSync(skillFile)) return;
        const content = readFileSync(skillFile, 'utf-8');
        const nameMatch = content.match(/name:\s*mzc-sap:/);
        expect(nameMatch, 'Skill name must have mzc-sap: prefix').toBeTruthy();
      });
    });
  }
});
