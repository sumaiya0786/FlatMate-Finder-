-- Test data. Every seeded account uses the password: Password@123

INSERT INTO users (id, email, password_hash, role) VALUES
    (1, 'admin@flatmate.test',  '$2b$10$0mBk3gEQasNptUSSG9QDIOiv5t8lclDrSucgpluaWGuJVYS9nGN8O', 'ADMIN'),
    (2, 'aarav@flatmate.test',  '$2b$10$0mBk3gEQasNptUSSG9QDIOiv5t8lclDrSucgpluaWGuJVYS9nGN8O', 'USER'),
    (3, 'priya@flatmate.test',  '$2b$10$0mBk3gEQasNptUSSG9QDIOiv5t8lclDrSucgpluaWGuJVYS9nGN8O', 'USER'),
    (4, 'rohan@flatmate.test',  '$2b$10$0mBk3gEQasNptUSSG9QDIOiv5t8lclDrSucgpluaWGuJVYS9nGN8O', 'USER'),
    (5, 'ananya@flatmate.test', '$2b$10$0mBk3gEQasNptUSSG9QDIOiv5t8lclDrSucgpluaWGuJVYS9nGN8O', 'USER'),
    (6, 'karan@flatmate.test',  '$2b$10$0mBk3gEQasNptUSSG9QDIOiv5t8lclDrSucgpluaWGuJVYS9nGN8O', 'USER'),
    (7, 'sneha@flatmate.test',  '$2b$10$0mBk3gEQasNptUSSG9QDIOiv5t8lclDrSucgpluaWGuJVYS9nGN8O', 'USER'),
    (8, 'vikram@flatmate.test', '$2b$10$0mBk3gEQasNptUSSG9QDIOiv5t8lclDrSucgpluaWGuJVYS9nGN8O', 'USER'),
    (9, 'neha@flatmate.test',   '$2b$10$0mBk3gEQasNptUSSG9QDIOiv5t8lclDrSucgpluaWGuJVYS9nGN8O', 'USER');

INSERT INTO profiles (id, user_id, name, age, gender, occupation, bio, city, locality, latitude, longitude,
                      budget_min, budget_max, move_in_date, looking_for) VALUES
    (1, 2, 'Aarav Sharma', 24, 'MALE',   'WORKING', 'Software engineer who likes a tidy, calm home and morning runs.',
        'Indore', 'Vijay Nagar',  22.7533, 75.8937, 6000, 9000,  '2026-12-01', 'ROOM'),
    (2, 3, 'Priya Verma',  25, 'FEMALE', 'WORKING', 'Designer, early riser, loves cooking vegetarian food.',
        'Indore', 'Scheme 54',    22.7480, 75.8980, 7000, 10000, '2026-12-05', 'BOTH'),
    (3, 4, 'Rohan Mehta',  22, 'MALE',   'STUDENT', 'MBA student, night owl, easy going and sociable.',
        'Indore', 'Bhawarkua',    22.6926, 75.8680, 4000, 6500,  '2026-12-15', 'ROOM'),
    (4, 5, 'Ananya Jain',  23, 'FEMALE', 'STUDENT', 'Pursuing CA. Quiet, studious and a plant lover.',
        'Indore', 'Nipania',      22.7690, 75.9100, 5000, 8000,  '2026-12-10', 'FLATMATE'),
    (5, 6, 'Karan Singh',  27, 'MALE',   'WORKING', 'Sales manager, social, works from home twice a week.',
        'Indore', 'Palasia',      22.7244, 75.8839, 9000, 14000, '2027-01-01', 'BOTH'),
    (6, 7, 'Sneha Patel',  26, 'FEMALE', 'WORKING', 'Marketing professional, pet lover, works from home.',
        'Indore', 'Geeta Bhawan', 22.7233, 75.8888, 8000, 12000, '2026-12-20', 'ROOM'),
    (7, 8, 'Vikram Yadav', 28, 'MALE',   'WORKING', 'Government job, disciplined routine, simple living.',
        'Indore', 'Rau',          22.6420, 75.8120, 5000, 8000,  '2026-12-01', 'FLATMATE'),
    (8, 9, 'Neha Gupta',   24, 'FEMALE', 'WORKING', 'Content writer, clean and organised, enjoys quiet evenings.',
        'Bhopal', 'Arera Colony', 23.2146, 77.4332, 6000, 9000,  '2026-12-12', 'BOTH');

INSERT INTO preferences (profile_id, smoking, drinking, food, sleep_schedule, cleanliness, guests_allowed, pets,
                         noise_tolerance, gender_preference, work_from_home) VALUES
    (1, FALSE, FALSE, 'VEG',     'EARLY_BIRD', 4, TRUE,  FALSE, 3, 'ANY',    FALSE),
    (2, FALSE, FALSE, 'VEG',     'EARLY_BIRD', 5, FALSE, TRUE,  2, 'FEMALE', TRUE),
    (3, TRUE,  TRUE,  'NON_VEG', 'NIGHT_OWL',  2, TRUE,  FALSE, 5, 'MALE',   FALSE),
    (4, FALSE, FALSE, 'VEG',     'EARLY_BIRD', 4, TRUE,  TRUE,  2, 'FEMALE', FALSE),
    (5, TRUE,  TRUE,  'NON_VEG', 'NIGHT_OWL',  3, TRUE,  FALSE, 4, 'ANY',    TRUE),
    (6, FALSE, TRUE,  'EGG',     'NIGHT_OWL',  4, TRUE,  TRUE,  3, 'FEMALE', TRUE),
    (7, FALSE, FALSE, 'NON_VEG', 'EARLY_BIRD', 3, FALSE, FALSE, 3, 'MALE',   FALSE),
    (8, FALSE, FALSE, 'VEG',     'EARLY_BIRD', 5, TRUE,  FALSE, 2, 'FEMALE', TRUE);

INSERT INTO requirements (profile_id, category, value, age_min, age_max, radius_km, importance) VALUES
    (1, 'SMOKING',     'false',     NULL, NULL, NULL, 'MUST_HAVE'),
    (1, 'FOOD',        'VEG',       NULL, NULL, NULL, 'NICE_TO_HAVE'),
    (1, 'AGE',         NULL,        22,   30,   NULL, 'IMPORTANT'),
    (1, 'LOCATION',    NULL,        NULL, NULL, 6,    'IMPORTANT'),
    (1, 'BUDGET',      NULL,        NULL, NULL, NULL, 'IMPORTANT'),
    (2, 'GENDER',      'FEMALE',    NULL, NULL, NULL, 'MUST_HAVE'),
    (2, 'SMOKING',     'false',     NULL, NULL, NULL, 'MUST_HAVE'),
    (2, 'FOOD',        'VEG',       NULL, NULL, NULL, 'IMPORTANT'),
    (2, 'SLEEP',       'EARLY_BIRD', NULL, NULL, NULL, 'NICE_TO_HAVE'),
    (2, 'CLEANLINESS', '4',         NULL, NULL, NULL, 'IMPORTANT'),
    (2, 'AGE',         NULL,        22,   30,   NULL, 'IMPORTANT'),
    (2, 'LOCATION',    NULL,        NULL, NULL, 5,    'IMPORTANT'),
    (2, 'BUDGET',      NULL,        NULL, NULL, NULL, 'IMPORTANT'),
    (3, 'GENDER',      'MALE',      NULL, NULL, NULL, 'MUST_HAVE'),
    (3, 'LOCATION',    NULL,        NULL, NULL, 10,   'NICE_TO_HAVE'),
    (3, 'BUDGET',      NULL,        NULL, NULL, NULL, 'IMPORTANT'),
    (4, 'GENDER',      'FEMALE',    NULL, NULL, NULL, 'MUST_HAVE'),
    (4, 'FOOD',        'VEG',       NULL, NULL, NULL, 'MUST_HAVE'),
    (4, 'SMOKING',     'false',     NULL, NULL, NULL, 'MUST_HAVE'),
    (4, 'SLEEP',       'EARLY_BIRD', NULL, NULL, NULL, 'IMPORTANT'),
    (4, 'AGE',         NULL,        21,   28,   NULL, 'IMPORTANT'),
    (4, 'LOCATION',    NULL,        NULL, NULL, 5,    'IMPORTANT'),
    (5, 'SLEEP',       'NIGHT_OWL', NULL, NULL, NULL, 'NICE_TO_HAVE'),
    (5, 'LOCATION',    NULL,        NULL, NULL, 8,    'IMPORTANT'),
    (5, 'BUDGET',      NULL,        NULL, NULL, NULL, 'IMPORTANT'),
    (6, 'GENDER',      'FEMALE',    NULL, NULL, NULL, 'MUST_HAVE'),
    (6, 'PETS',        'true',      NULL, NULL, NULL, 'NICE_TO_HAVE'),
    (6, 'LOCATION',    NULL,        NULL, NULL, 5,    'IMPORTANT'),
    (6, 'BUDGET',      NULL,        NULL, NULL, NULL, 'IMPORTANT');

INSERT INTO interests (id, sender_id, receiver_id, status, responded_at) VALUES
    (1, 3, 5, 'ACCEPTED', CURRENT_TIMESTAMP(6)),
    (2, 7, 3, 'PENDING',  NULL),
    (3, 4, 2, 'PENDING',  NULL),
    (4, 6, 7, 'REJECTED', CURRENT_TIMESTAMP(6));

INSERT INTO messages (interest_id, sender_id, content) VALUES
    (1, 3, 'Hi Ananya! Your profile looks like a great fit. Are you still looking near Vijay Nagar?'),
    (1, 5, 'Hi Priya, yes! I would love to know more about your daily routine.');

INSERT INTO shortlists (user_id, saved_user_id) VALUES
    (2, 4),
    (3, 5);

INSERT INTO reports (reporter_id, reported_id, reason, details) VALUES
    (7, 6, 'Inappropriate behaviour', 'Sent unwanted messages after the interest was declined.');
