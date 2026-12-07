CREATE TABLE users (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    email         VARCHAR(190) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(10)  NOT NULL DEFAULT 'USER',
    status        VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE',
    created_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT ck_users_role CHECK (role IN ('USER', 'ADMIN')),
    CONSTRAINT ck_users_status CHECK (status IN ('ACTIVE', 'BLOCKED')),
    INDEX idx_users_status (status)
) ENGINE = InnoDB;

CREATE TABLE refresh_tokens (
    id         BIGINT      NOT NULL AUTO_INCREMENT,
    user_id    BIGINT      NOT NULL,
    token_hash CHAR(64)    NOT NULL,
    expires_at DATETIME(6) NOT NULL,
    revoked    BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_refresh_tokens_hash UNIQUE (token_hash),
    CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_refresh_tokens_user (user_id)
) ENGINE = InnoDB;

CREATE TABLE profiles (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    user_id      BIGINT       NOT NULL,
    name         VARCHAR(100) NOT NULL,
    age          INT          NULL,
    gender       VARCHAR(10)  NULL,
    occupation   VARCHAR(10)  NULL,
    bio          VARCHAR(1000) NULL,
    photo_path   VARCHAR(255) NULL,
    city         VARCHAR(100) NULL,
    locality     VARCHAR(150) NULL,
    latitude     DOUBLE       NULL,
    longitude    DOUBLE       NULL,
    budget_min   INT          NULL,
    budget_max   INT          NULL,
    move_in_date DATE         NULL,
    looking_for  VARCHAR(10)  NULL,
    created_at   DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at   DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_profiles_user UNIQUE (user_id),
    CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_profiles_age CHECK (age IS NULL OR age BETWEEN 18 AND 100),
    CONSTRAINT ck_profiles_gender CHECK (gender IS NULL OR gender IN ('MALE', 'FEMALE', 'OTHER')),
    CONSTRAINT ck_profiles_occupation CHECK (occupation IS NULL OR occupation IN ('STUDENT', 'WORKING')),
    CONSTRAINT ck_profiles_looking_for CHECK (looking_for IS NULL OR looking_for IN ('ROOM', 'FLATMATE', 'BOTH')),
    CONSTRAINT ck_profiles_budget CHECK (budget_min IS NULL OR budget_max IS NULL OR budget_min <= budget_max),
    INDEX idx_profiles_city (city),
    INDEX idx_profiles_budget (budget_min, budget_max),
    INDEX idx_profiles_geo (latitude, longitude)
) ENGINE = InnoDB;

CREATE TABLE preferences (
    id                BIGINT      NOT NULL AUTO_INCREMENT,
    profile_id        BIGINT      NOT NULL,
    smoking           BOOLEAN     NOT NULL DEFAULT FALSE,
    drinking          BOOLEAN     NOT NULL DEFAULT FALSE,
    food              VARCHAR(10) NOT NULL,
    sleep_schedule    VARCHAR(12) NOT NULL,
    cleanliness       INT         NOT NULL,
    guests_allowed    BOOLEAN     NOT NULL DEFAULT FALSE,
    pets              BOOLEAN     NOT NULL DEFAULT FALSE,
    noise_tolerance   INT         NOT NULL,
    gender_preference VARCHAR(10) NOT NULL DEFAULT 'ANY',
    work_from_home    BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at        DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at        DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_preferences_profile UNIQUE (profile_id),
    CONSTRAINT fk_preferences_profile FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE,
    CONSTRAINT ck_preferences_food CHECK (food IN ('VEG', 'NON_VEG', 'EGG')),
    CONSTRAINT ck_preferences_sleep CHECK (sleep_schedule IN ('EARLY_BIRD', 'NIGHT_OWL')),
    CONSTRAINT ck_preferences_cleanliness CHECK (cleanliness BETWEEN 1 AND 5),
    CONSTRAINT ck_preferences_noise CHECK (noise_tolerance BETWEEN 1 AND 5),
    CONSTRAINT ck_preferences_gender_pref CHECK (gender_preference IN ('MALE', 'FEMALE', 'ANY'))
) ENGINE = InnoDB;

CREATE TABLE requirements (
    id         BIGINT      NOT NULL AUTO_INCREMENT,
    profile_id BIGINT      NOT NULL,
    category   VARCHAR(15) NOT NULL,
    value      VARCHAR(30) NULL,
    age_min    INT         NULL,
    age_max    INT         NULL,
    radius_km  DOUBLE      NULL,
    importance VARCHAR(15) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_requirements_profile_category UNIQUE (profile_id, category),
    CONSTRAINT fk_requirements_profile FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE,
    CONSTRAINT ck_requirements_category CHECK (category IN
        ('AGE', 'GENDER', 'SMOKING', 'DRINKING', 'FOOD', 'SLEEP', 'CLEANLINESS',
         'GUESTS', 'PETS', 'NOISE', 'WFH', 'BUDGET', 'LOCATION')),
    CONSTRAINT ck_requirements_importance CHECK (importance IN ('MUST_HAVE', 'IMPORTANT', 'NICE_TO_HAVE'))
) ENGINE = InnoDB;

CREATE TABLE interests (
    id           BIGINT      NOT NULL AUTO_INCREMENT,
    sender_id    BIGINT      NOT NULL,
    receiver_id  BIGINT      NOT NULL,
    status       VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    responded_at DATETIME(6) NULL,
    created_at   DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at   DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_interests_pair UNIQUE (sender_id, receiver_id),
    CONSTRAINT fk_interests_sender FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_interests_receiver FOREIGN KEY (receiver_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_interests_status CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
    INDEX idx_interests_receiver_status (receiver_id, status)
) ENGINE = InnoDB;

CREATE TABLE shortlists (
    id            BIGINT      NOT NULL AUTO_INCREMENT,
    user_id       BIGINT      NOT NULL,
    saved_user_id BIGINT      NOT NULL,
    created_at    DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_shortlists_pair UNIQUE (user_id, saved_user_id),
    CONSTRAINT fk_shortlists_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_shortlists_saved FOREIGN KEY (saved_user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;

CREATE TABLE blocks (
    id         BIGINT      NOT NULL AUTO_INCREMENT,
    blocker_id BIGINT      NOT NULL,
    blocked_id BIGINT      NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_blocks_pair UNIQUE (blocker_id, blocked_id),
    CONSTRAINT fk_blocks_blocker FOREIGN KEY (blocker_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_blocks_blocked FOREIGN KEY (blocked_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_blocks_blocked (blocked_id)
) ENGINE = InnoDB;

CREATE TABLE reports (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    reporter_id BIGINT       NOT NULL,
    reported_id BIGINT       NOT NULL,
    reason      VARCHAR(100) NOT NULL,
    details     VARCHAR(1000) NULL,
    status      VARCHAR(10)  NOT NULL DEFAULT 'OPEN',
    created_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_reports_reported FOREIGN KEY (reported_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_reports_status CHECK (status IN ('OPEN', 'RESOLVED', 'DISMISSED')),
    INDEX idx_reports_status (status),
    INDEX idx_reports_reported (reported_id)
) ENGINE = InnoDB;

CREATE TABLE messages (
    id          BIGINT        NOT NULL AUTO_INCREMENT,
    interest_id BIGINT        NOT NULL,
    sender_id   BIGINT        NOT NULL,
    content     VARCHAR(2000) NOT NULL,
    flagged     BOOLEAN       NOT NULL DEFAULT FALSE,
    read_at     DATETIME(6)   NULL,
    created_at  DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_messages_interest FOREIGN KEY (interest_id) REFERENCES interests (id) ON DELETE CASCADE,
    CONSTRAINT fk_messages_sender FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_messages_interest_created (interest_id, created_at)
) ENGINE = InnoDB;
