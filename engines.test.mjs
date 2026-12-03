import test from 'node:test';
import assert from 'node:assert/strict';

import { classifyDoubtMode, solveMathQuery } from '../src/engines/mathSolver.ts';
import { solveTheoryQuery } from '../src/engines/theoryRag.ts';
import {
  buildRemediationTasks,
  generateMockTest,
  gradeMockTest,
  parseSyllabusTopics,
} from '../src/engines/testGenerator.ts';
import { createSkillSprint } from '../src/engines/sprintGenerator.ts';
import { createSeedDatabase } from '../src/engines/seedData.ts';

test('mathSolver solves linear equations step-by-step and verifies LHS=RHS', () => {
  assert.equal(classifyDoubtMode('4x - 5 = 2x + 9', 'auto'), 'math');
  const res = solveMathQuery('4x - 5 = 2x + 9');
  assert.equal(res.matched, true);
  assert.equal(res.verified, true);
  assert.equal(res.finalAnswer, 'x = 7');
  assert.ok(res.steps.length >= 4);
});

test('mathSolver solves quadratic equations and system of 2 equations', () => {
  const quad = solveMathQuery('x^2 - 5x + 6 = 0');
  assert.equal(quad.matched, true);
  assert.equal(quad.verified, true);
  assert.ok(quad.finalAnswer.includes('3') && quad.finalAnswer.includes('2'));

  const sys = solveMathQuery('2x + y = 10, x - y = 2');
  assert.equal(sys.matched, true);
  assert.equal(sys.verified, true);
  assert.equal(sys.finalAnswer, 'x = 4, y = 2');
});

test('mathSolver computes calculus derivatives, integrals, and percentages', () => {
  const deriv = solveMathQuery('derivative of 3x^3 + 4x');
  assert.equal(deriv.matched, true);
  assert.ok(deriv.finalAnswer.includes('9') && deriv.finalAnswer.includes('4'));

  const integral = solveMathQuery('integrate 3x^2 + 4x');
  assert.equal(integral.matched, true);
  assert.ok(integral.finalAnswer.includes('+ C'));

  const pct = solveMathQuery('15% of 240');
  assert.equal(pct.matched, true);
  assert.equal(pct.finalAnswer, '36');
});

test('theoryRag grounds theory doubts in saved folder notes with subheadings and points', () => {
  const seed = createSeedDatabase();
  assert.equal(classifyDoubtMode('Explain Coffman conditions in Deadlocks', 'auto'), 'theory');

  const res = solveTheoryQuery('Explain Coffman conditions in Deadlocks', seed.notes, seed.folders, 'folder-cs');
  assert.ok(res.sections.length >= 2);
  assert.ok(res.sections.every((s) => s.subheading.length > 0 && s.points.length > 0));
  assert.ok(res.citations.length >= 1);
  assert.equal(res.citations[0].noteId, 'note-deadlock');
});

test('testGenerator creates syllabus tests, grades weak topics, and generates remediation tasks', () => {
  const seed = createSeedDatabase();
  const topics = parseSyllabusTopics('Linear Equations\nDeadlocks & Coffman Conditions\nNewton Laws');
  assert.equal(topics.length, 3);

  const questions = generateMockTest(topics, 3, seed.notes);
  assert.equal(questions.length, 3);

  const userAnswers = {
    [questions[0].id]: questions[0].correctAnswer,
    [questions[1].id]: 'wrong answer',
    [questions[2].id]: questions[2].correctAnswer,
  };
  const graded = gradeMockTest(questions, userAnswers);
  assert.equal(graded.score, 2);
  assert.equal(graded.total, 3);
  assert.equal(graded.weakTopics.length, 1);

  const remediation = buildRemediationTasks(graded.weakTopics, 'Midterm Test');
  assert.equal(remediation.length, 1);
  assert.equal(remediation[0].source, 'test-remediation');
  assert.ok(remediation[0].checklist.length >= 2);
});

test('sprintGenerator creates day-by-day checklist plans and flashcards for target period', () => {
  const sprint = createSkillSprint({
    category: 'language',
    targetName: 'Japanese',
    goalStatement: 'Learn Hiragana & basic travel phrases',
    totalDays: 10,
    dailyMinutes: 25,
  });
  assert.equal(sprint.days.length, 10);
  assert.ok(sprint.days.every((d) => d.microTasks.length === 3));
  assert.ok(sprint.flashcards.length >= 3);
});
