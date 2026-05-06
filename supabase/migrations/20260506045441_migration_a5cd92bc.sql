-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  max_participants INTEGER,
  banner_url TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'ongoing', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create participants table
CREATE TABLE IF NOT EXISTS participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  registration_date TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'registered' CHECK (status IN ('registered', 'checked_in', 'cancelled'))
);

-- Create tickets table
CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  qr_code TEXT NOT NULL UNIQUE,
  ticket_number TEXT NOT NULL UNIQUE,
  issued_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create check_ins table
CREATE TABLE IF NOT EXISTS check_ins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  checked_in_at TIMESTAMPTZ DEFAULT NOW(),
  checked_in_by UUID REFERENCES profiles(id)
);

-- Create agenda_items table
CREATE TABLE IF NOT EXISTS agenda_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  location TEXT,
  speaker TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  organizer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create feedback table
CREATE TABLE IF NOT EXISTS feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  participant_id UUID REFERENCES participants(id) ON DELETE SET NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies for events (T1 - organizer owns events)
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_events" ON events FOR SELECT USING (true);
CREATE POLICY "insert_own_events" ON events FOR INSERT WITH CHECK (auth.uid() = organizer_id);
CREATE POLICY "update_own_events" ON events FOR UPDATE USING (auth.uid() = organizer_id);
CREATE POLICY "delete_own_events" ON events FOR DELETE USING (auth.uid() = organizer_id);

-- RLS Policies for participants (public read, organizer write)
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_participants" ON participants FOR SELECT USING (true);
CREATE POLICY "insert_participants" ON participants FOR INSERT WITH CHECK (true);
CREATE POLICY "update_participants" ON participants FOR UPDATE USING (
  EXISTS (SELECT 1 FROM events WHERE events.id = participants.event_id AND events.organizer_id = auth.uid())
);
CREATE POLICY "delete_participants" ON participants FOR DELETE USING (
  EXISTS (SELECT 1 FROM events WHERE events.id = participants.event_id AND events.organizer_id = auth.uid())
);

-- RLS Policies for tickets
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_tickets" ON tickets FOR SELECT USING (true);
CREATE POLICY "insert_tickets" ON tickets FOR INSERT WITH CHECK (true);

-- RLS Policies for check_ins
ALTER TABLE check_ins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_check_ins" ON check_ins FOR SELECT USING (true);
CREATE POLICY "insert_check_ins" ON check_ins FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM events WHERE events.id = check_ins.event_id AND events.organizer_id = auth.uid())
);

-- RLS Policies for agenda_items
ALTER TABLE agenda_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_agenda" ON agenda_items FOR SELECT USING (true);
CREATE POLICY "insert_agenda" ON agenda_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM events WHERE events.id = agenda_items.event_id AND events.organizer_id = auth.uid())
);
CREATE POLICY "update_agenda" ON agenda_items FOR UPDATE USING (
  EXISTS (SELECT 1 FROM events WHERE events.id = agenda_items.event_id AND events.organizer_id = auth.uid())
);
CREATE POLICY "delete_agenda" ON agenda_items FOR DELETE USING (
  EXISTS (SELECT 1 FROM events WHERE events.id = agenda_items.event_id AND events.organizer_id = auth.uid())
);

-- RLS Policies for announcements
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_announcements" ON announcements FOR SELECT USING (true);
CREATE POLICY "insert_announcements" ON announcements FOR INSERT WITH CHECK (auth.uid() = organizer_id);

-- RLS Policies for feedback
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_feedback" ON feedback FOR SELECT USING (true);
CREATE POLICY "insert_feedback" ON feedback FOR INSERT WITH CHECK (true);