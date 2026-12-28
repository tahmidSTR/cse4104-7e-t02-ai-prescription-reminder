CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'patient' CHECK (role IN ('patient','caregiver')),
  morning_time TIME NOT NULL DEFAULT '08:00',
  noon_time    TIME NOT NULL DEFAULT '14:00',
  night_time   TIME NOT NULL DEFAULT '21:00',

  day_times JSONB,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE medicines (
  id SERIAL PRIMARY KEY,
  brand_name VARCHAR(150) NOT NULL,
  generic_name VARCHAR(150),
  explanation TEXT,
  price_info TEXT
);

CREATE TABLE prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_path TEXT NOT NULL,
  condition_text TEXT,
  status VARCHAR(12) NOT NULL DEFAULT 'uploaded'
    CHECK (status IN ('uploaded','extracted','confirmed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE prescription_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  medicine_id INT REFERENCES medicines(id) ON DELETE SET NULL,
  name_as_read VARCHAR(150) NOT NULL,

  morning_qty NUMERIC(3,1) NOT NULL DEFAULT 0 CHECK (morning_qty >= 0),
  noon_qty    NUMERIC(3,1) NOT NULL DEFAULT 0 CHECK (noon_qty >= 0),
  night_qty   NUMERIC(3,1) NOT NULL DEFAULT 0 CHECK (night_qty >= 0),
  meal_timing VARCHAR(12) CHECK (meal_timing IN ('before','after')),

  duration_days INT NOT NULL CHECK (duration_days > 0),
  confidence NUMERIC(3,2) CHECK (confidence BETWEEN 0 AND 1),
  is_uncertain BOOLEAN NOT NULL DEFAULT false,
  caution_note TEXT
);

CREATE TABLE dose_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES prescription_items(id) ON DELETE CASCADE,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(8) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','taken','missed','skipped')),
  recorded_at TIMESTAMPTZ
);

CREATE TABLE extraction_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  status VARCHAR(10) NOT NULL DEFAULT 'started',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE caregiver_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  caregiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
  invite_email VARCHAR(255) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE device_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fcm_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);