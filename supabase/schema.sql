-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable PostGIS for location data
CREATE EXTENSION IF NOT EXISTS postgis;

-- Table: profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'responder')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: disaster_types
CREATE TABLE IF NOT EXISTS disaster_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) NOT NULL,
    name_id VARCHAR(50) NOT NULL,
    icon VARCHAR(50),
    color VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: reports
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    disaster_type_id UUID NOT NULL REFERENCES disaster_types(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    location_point GEOGRAPHY(POINT, 4326),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('rendah', 'sedang', 'tinggi', 'kritis')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'in_progress', 'resolved', 'rejected')),
    image_url VARCHAR(500),
    contact_name VARCHAR(100),
    contact_phone VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: report_updates
CREATE TABLE IF NOT EXISTS report_updates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'verified', 'in_progress', 'resolved', 'rejected')),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: comments
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_disaster_type ON reports(disaster_type_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_location ON reports USING GIST(location_point);
CREATE INDEX IF NOT EXISTS idx_comments_report_id ON comments(report_id);
CREATE INDEX IF NOT EXISTS idx_report_updates_report_id ON report_updates(report_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reports_updated_at
    BEFORE UPDATE ON reports
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE disaster_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone"
    ON profiles FOR SELECT
    USING (true);

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- Policies for disaster_types
CREATE POLICY "Disaster types are viewable by everyone"
    ON disaster_types FOR SELECT
    USING (true);

-- Policies for reports
CREATE POLICY "Reports are viewable by everyone"
    ON reports FOR SELECT
    USING (true);

CREATE POLICY "Users can create their own reports"
    ON reports FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reports"
    ON reports FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own reports"
    ON reports FOR DELETE
    USING (auth.uid() = user_id);

-- Policies for comments
CREATE POLICY "Comments are viewable by everyone"
    ON comments FOR SELECT
    USING (true);

CREATE POLICY "Users can create their own comments"
    ON comments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
    ON comments FOR DELETE
    USING (auth.uid() = user_id);

-- Policies for report_updates
CREATE POLICY "Report updates are viewable by everyone"
    ON report_updates FOR SELECT
    USING (true);

CREATE POLICY "Users can create their own report updates"
    ON report_updates FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Insert default disaster types
INSERT INTO disaster_types (name, name_id, icon, color) VALUES
('Flood', 'Banjir', '🌊', '#3b82f6'),
('Landslide', 'Longsor', '⛰️', '#a16207'),
('Fire', 'Kebakaran', '🔥', '#dc2626'),
('Earthquake', 'Gempa Bumi', '🌍', '#7c2d12'),
('Tsunami', 'Tsunami', '🌊', '#1e40af'),
('Volcano', 'Gunung Meletus', '🌋', '#991b1b'),
('Storm', 'Badai', '⛈️', '#4b5563'),
('Drought', 'Kekeringan', '☀️', '#f59e0b'),
('Other', 'Lainnya', '⚠️', '#6b7280')
ON CONFLICT DO NOTHING;

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, username, full_name)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Storage bucket and policies for report photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'report-images',
    'report-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "Report images are readable"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'report-images');

CREATE POLICY "Users can upload their own report images"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'report-images'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can replace their own report images"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'report-images' AND (storage.foldername(name))[1] = auth.uid()::text)
    WITH CHECK (bucket_id = 'report-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete their own report images"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'report-images' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Staff function: changes status and writes history in one transaction
CREATE OR REPLACE FUNCTION public.process_report(
    p_report_id UUID,
    p_status TEXT,
    p_comment TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID := auth.uid();
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Sesi tidak valid. Masuk kembali.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = v_user_id
          AND role IN ('admin', 'responder')
    ) THEN
        RAISE EXCEPTION 'Hanya admin atau responder yang dapat memproses laporan.';
    END IF;

    IF p_status NOT IN ('pending', 'verified', 'in_progress', 'resolved', 'rejected') THEN
        RAISE EXCEPTION 'Status laporan tidak dikenal.';
    END IF;

    UPDATE public.reports
    SET status = p_status
    WHERE id = p_report_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Laporan tidak ditemukan.';
    END IF;

    INSERT INTO public.report_updates (report_id, user_id, status, comment)
    VALUES (p_report_id, v_user_id, p_status, NULLIF(BTRIM(p_comment), ''));
END;
$$;

REVOKE ALL ON FUNCTION public.process_report(UUID, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_report(UUID, TEXT, TEXT) TO authenticated, service_role;

-- Role changes are not writable from the browser
REVOKE UPDATE ON TABLE public.profiles FROM authenticated, anon;
GRANT UPDATE (username, full_name, phone) ON TABLE public.profiles TO authenticated;
