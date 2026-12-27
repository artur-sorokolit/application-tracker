DELETE FROM application_changes;
DELETE FROM applications;
DELETE FROM tracker_notes;

INSERT INTO applications
  (company, role, status, applied_on, last_activity_on, next_step, source, gmail_url, notes, thread_ids)
VALUES
  ('Wayne Enterprises', 'Senior Full-Stack Engineer', 'Offer', date('now', '-34 days'), date('now', '-1 day'), 'Answer the offer by Friday', 'Agency', 'https://mail.google.com/mail/#all/19b0000000000001', '£82k, hybrid, two days in the office', '["19b0000000000001"]'),
  ('Pied Piper', 'Product Engineer', 'Interview', date('now', '-19 days'), date('now', '-2 days'), 'Technical interview on Tuesday at 14:00', 'Company site', 'https://mail.google.com/mail/#all/19b0000000000002', 'Remote. Asked about real-time sync', '["19b0000000000002"]'),
  ('Tyrell Corporation', 'Frontend Engineer', 'Interview', date('now', '-24 days'), date('now', '-3 days'), 'Send the take-home task by Sunday', 'LinkedIn', NULL, 'React, design system team', '["19b0000000000003"]'),
  ('Acme', 'Full-Stack Developer', 'In contact', date('now', '-9 days'), date('now', '-1 day'), 'Reply to Sam about the salary', 'Direct email', 'https://mail.google.com/mail/#all/19b0000000000004', 'Small team, 8 people', '["19b0000000000004"]'),
  ('Aperture Science', 'Software Engineer, Tools', 'In contact', date('now', '-12 days'), date('now', '-4 days'), 'Pick a slot for the first call', 'LinkedIn', NULL, 'The recruiter wrote first', '["19b0000000000005"]'),
  ('Globex', 'TypeScript Engineer', 'Applied', date('now', '-1 day'), date('now', '-1 day'), NULL, 'Company site', NULL, 'Hono and D1 in the stack', '["19b0000000000006"]'),
  ('Initech', 'Backend Developer', 'Applied', date('now', '-2 days'), date('now', '-2 days'), NULL, 'Job board', NULL, NULL, '["19b0000000000007"]'),
  ('Hooli', 'Senior Software Engineer', 'Applied', date('now', '-3 days'), date('now', '-3 days'), NULL, 'Company site', NULL, 'Referral from Alex', '["19b0000000000008"]'),
  ('Stark Industries', 'Platform Engineer', 'Applied', date('now', '-5 days'), date('now', '-5 days'), NULL, 'LinkedIn', NULL, NULL, '["19b0000000000009"]'),
  ('Massive Dynamic', 'Web Developer', 'Applied', date('now', '-6 days'), date('now', '-6 days'), NULL, 'Job board', NULL, 'Contract, six months', '["19b0000000000010"]'),
  ('Cyberdyne Systems', 'Node.js Developer', 'Applied', date('now', '-11 days'), date('now', '-11 days'), NULL, 'Agency', NULL, NULL, '["19b0000000000011"]'),
  ('Vandelay Industries', 'Software Engineer', 'Applied', date('now', '-16 days'), date('now', '-16 days'), 'Follow up next week', 'Direct email', NULL, NULL, '["19b0000000000012"]'),
  ('Wonka Industries', 'Full-Stack Engineer', 'Applied', date('now', '-26 days'), date('now', '-26 days'), 'Ask if the role is still open', 'Company site', NULL, 'Went quiet after the confirmation email', '["19b0000000000013"]'),
  ('Soylent', 'Frontend Developer', 'Applied', date('now', '-29 days'), date('now', '-29 days'), NULL, 'Job board', NULL, NULL, '["19b0000000000014"]'),
  ('Umbrella', 'Software Engineer', 'No response', date('now', '-41 days'), date('now', '-41 days'), NULL, 'Company site', NULL, NULL, '["19b0000000000015"]'),
  ('Oscorp', 'React Developer', 'No response', date('now', '-46 days'), date('now', '-46 days'), NULL, 'Job board', NULL, NULL, '["19b0000000000016"]'),
  ('Dunder Mifflin', 'Web Developer', 'No response', date('now', '-52 days'), date('now', '-52 days'), NULL, 'LinkedIn', NULL, NULL, '["19b0000000000017"]'),
  ('Los Pollos Hermanos', 'Full-Stack Developer', 'No response', date('now', '-58 days'), date('now', '-58 days'), NULL, 'Agency', NULL, NULL, '["19b0000000000018"]'),
  ('Weyland-Yutani', 'Senior Frontend Engineer', 'Rejected', date('now', '-31 days'), date('now', '-14 days'), NULL, 'Company site', NULL, 'Wanted more Kubernetes', '["19b0000000000019"]'),
  ('Monsters, Inc.', 'JavaScript Engineer', 'Rejected', date('now', '-37 days'), date('now', '-22 days'), NULL, 'LinkedIn', NULL, NULL, '["19b0000000000020"]'),
  ('Sirius Cybernetics', 'Software Engineer', 'Rejected', date('now', '-49 days'), date('now', '-40 days'), NULL, 'Job board', NULL, 'Automatic answer within a day', '["19b0000000000021"]'),
  ('Prestige Worldwide', 'Tech Lead', 'Closed', date('now', '-44 days'), date('now', '-30 days'), NULL, 'Agency', NULL, 'The role was put on hold', '["19b0000000000022"]');

INSERT INTO application_changes (application_id, created_at, author_email, channel, before, after)
SELECT id, strftime('%Y-%m-%dT%H:%M:%fZ', applied_on, '+10 hours'), 'you@example.com', 'web', NULL,
  json_object('company', company, 'role', role, 'status', 'Applied', 'appliedOn', applied_on)
FROM applications
ORDER BY applied_on;

INSERT INTO application_changes (application_id, created_at, author_email, channel, before, after)
SELECT id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-26 hours'), 'partner@example.com', 'claude',
  '{"status":"Interview","nextStep":"Wait for the decision"}',
  json_object('status', status, 'nextStep', next_step)
FROM applications WHERE company = 'Wayne Enterprises';

INSERT INTO application_changes (application_id, created_at, author_email, channel, before, after)
SELECT id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-25 hours'), 'you@example.com', 'claude',
  json_object('lastActivityOn', date('now', '-6 days'), 'nextStep', NULL),
  json_object('lastActivityOn', last_activity_on, 'nextStep', next_step)
FROM applications WHERE company = 'Acme';

INSERT INTO application_changes (application_id, created_at, author_email, channel, before, after)
SELECT id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 hours'), 'partner@example.com', 'web',
  '{"notes":null}',
  json_object('notes', notes)
FROM applications WHERE company = 'Pied Piper';

INSERT INTO tracker_notes (created_at, author_email, channel, content)
VALUES (
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-25 hours'),
  'partner@example.com',
  'claude',
  'Open conversations
- Wayne Enterprises: the offer expires on Friday, compare it with Pied Piper first.
- Acme: Sam asked about the salary, the answer is ready in the drafts.

Watch for
- Tyrell Corporation sends the take-home task from a no-reply address.'
);
