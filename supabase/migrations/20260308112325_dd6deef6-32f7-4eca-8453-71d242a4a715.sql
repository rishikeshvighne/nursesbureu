
-- =============================================
-- NURSES BUREAU PORTAL: COMPLETE DATABASE SCHEMA
-- =============================================

-- 1. App Role Enum & User Roles Table
CREATE TYPE public.app_role AS ENUM ('admin', 'b2c_family', 'b2b_manager', 'nurse');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS for user_roles
CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- 2. Profiles Table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 3. Agencies Table
CREATE TABLE public.agencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  manager_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  legal_business_name TEXT NOT NULL,
  contact_person TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  service_area JSONB DEFAULT '[]'::jsonb,
  commission_rate NUMERIC(5,2) DEFAULT 15.00,
  registration_doc_url TEXT DEFAULT '',
  service_license_url TEXT DEFAULT '',
  documents_uploaded INT DEFAULT 0,
  total_documents INT DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_agencies_status ON public.agencies(status);
CREATE INDEX idx_agencies_manager ON public.agencies(manager_user_id);

CREATE POLICY "Admins can view all agencies" ON public.agencies FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Managers can view own agency" ON public.agencies FOR SELECT USING (auth.uid() = manager_user_id);
CREATE POLICY "Managers can update own agency" ON public.agencies FOR UPDATE USING (auth.uid() = manager_user_id);
CREATE POLICY "Managers can insert own agency" ON public.agencies FOR INSERT WITH CHECK (auth.uid() = manager_user_id);
CREATE POLICY "Admins can update any agency" ON public.agencies FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- 4. Caregivers Table
CREATE TABLE public.caregivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  employee_id TEXT DEFAULT '',
  designation TEXT NOT NULL DEFAULT 'Registered Nurse' CHECK (designation IN ('Registered Nurse', 'Licensed Practical Nurse', 'Housemaid/Companion', 'Physiotherapist')),
  specialization_tags JSONB DEFAULT '[]'::jsonb,
  years_of_experience INT DEFAULT 0,
  languages JSONB DEFAULT '[]'::jsonb,
  background_check_status TEXT NOT NULL DEFAULT 'pending' CHECK (background_check_status IN ('pending', 'verified', 'failed')),
  profile_photo_url TEXT DEFAULT '',
  availability JSONB DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.caregivers ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_caregivers_agency ON public.caregivers(agency_id);
CREATE INDEX idx_caregivers_status ON public.caregivers(status);

CREATE POLICY "Admins can view all caregivers" ON public.caregivers FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Agency managers can view own caregivers" ON public.caregivers
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.agencies WHERE id = agency_id AND manager_user_id = auth.uid())
  );
CREATE POLICY "Nurses can view own record" ON public.caregivers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "B2C can view active caregivers" ON public.caregivers
  FOR SELECT USING (public.has_role(auth.uid(), 'b2c_family') AND status = 'active');
CREATE POLICY "Agency managers can manage own caregivers" ON public.caregivers
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.agencies WHERE id = agency_id AND manager_user_id = auth.uid())
  );

-- 5. Care Requests Table
CREATE TABLE public.care_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'matched', 'accepted', 'in_progress', 'completed', 'cancelled')),
  service_category TEXT NOT NULL CHECK (service_category IN ('24hr_nursing', 'housemaid_companion', 'palliative_care', 'physiotherapy', 'post_operative', 'geriatric_care')),
  care_duration TEXT NOT NULL CHECK (care_duration IN ('8_hours', '12_hours', '24_hours')),
  start_date DATE NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'one_time' CHECK (frequency IN ('one_time', 'recurring_daily', 'recurring_specific', 'long_term')),
  time_preference TEXT DEFAULT '',
  patient_age INT,
  patient_gender TEXT DEFAULT '',
  care_location JSONB DEFAULT '{}'::jsonb,
  contact_name TEXT NOT NULL DEFAULT '',
  contact_phone TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT '',
  required_skills JSONB DEFAULT '[]'::jsonb,
  language_preference JSONB DEFAULT '[]'::jsonb,
  qualitative_needs TEXT DEFAULT '',
  gemini_tags JSONB DEFAULT '{}'::jsonb,
  estimated_cost_min NUMERIC(10,2) DEFAULT 0,
  estimated_cost_max NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.care_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_care_requests_family ON public.care_requests(family_user_id);
CREATE INDEX idx_care_requests_status ON public.care_requests(status);
CREATE INDEX idx_care_requests_category ON public.care_requests(service_category);

CREATE POLICY "Families can view own requests" ON public.care_requests FOR SELECT USING (auth.uid() = family_user_id);
CREATE POLICY "Families can create requests" ON public.care_requests FOR INSERT WITH CHECK (auth.uid() = family_user_id);
CREATE POLICY "Families can update own requests" ON public.care_requests FOR UPDATE USING (auth.uid() = family_user_id);
CREATE POLICY "Admins can view all requests" ON public.care_requests FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update any request" ON public.care_requests FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Agencies can view matched requests" ON public.care_requests
  FOR SELECT USING (
    public.has_role(auth.uid(), 'b2b_manager') AND status IN ('pending', 'matched')
  );

-- 6. Bookings Table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  care_request_id UUID NOT NULL REFERENCES public.care_requests(id) ON DELETE CASCADE,
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE,
  caregiver_id UUID REFERENCES public.caregivers(id) ON DELETE SET NULL,
  family_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'disputed')),
  shift_start TIMESTAMPTZ,
  shift_end TIMESTAMPTZ,
  cost_per_shift NUMERIC(10,2) DEFAULT 0,
  total_cost NUMERIC(10,2) DEFAULT 0,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_bookings_care_request ON public.bookings(care_request_id);
CREATE INDEX idx_bookings_agency ON public.bookings(agency_id);
CREATE INDEX idx_bookings_caregiver ON public.bookings(caregiver_id);
CREATE INDEX idx_bookings_family ON public.bookings(family_user_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);

CREATE POLICY "Families can view own bookings" ON public.bookings FOR SELECT USING (auth.uid() = family_user_id);
CREATE POLICY "Agencies can view own bookings" ON public.bookings
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.agencies WHERE id = agency_id AND manager_user_id = auth.uid())
  );
CREATE POLICY "Agencies can update own bookings" ON public.bookings
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.agencies WHERE id = agency_id AND manager_user_id = auth.uid())
  );
CREATE POLICY "Agencies can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.agencies WHERE id = agency_id AND manager_user_id = auth.uid())
  );
CREATE POLICY "Admins can view all bookings" ON public.bookings FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update any booking" ON public.bookings FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Nurses can view assigned bookings" ON public.bookings
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.caregivers WHERE id = caregiver_id AND user_id = auth.uid())
  );

-- 7. Payments Table
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  family_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  platform_commission NUMERIC(10,2) DEFAULT 0,
  agency_payout NUMERIC(10,2) DEFAULT 0,
  payment_method TEXT DEFAULT '',
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
  transaction_id TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_payments_booking ON public.payments(booking_id);
CREATE INDEX idx_payments_family ON public.payments(family_user_id);
CREATE INDEX idx_payments_agency ON public.payments(agency_id);
CREATE INDEX idx_payments_status ON public.payments(payment_status);

CREATE POLICY "Families can view own payments" ON public.payments FOR SELECT USING (auth.uid() = family_user_id);
CREATE POLICY "Agencies can view own payments" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.agencies WHERE id = agency_id AND manager_user_id = auth.uid())
  );
CREATE POLICY "Admins can view all payments" ON public.payments FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- 8. Support Tickets Table
CREATE TABLE public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  agency_id UUID REFERENCES public.agencies(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'general' CHECK (category IN ('billing', 'service_quality', 'scheduling', 'technical', 'general')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('urgent', 'high', 'medium', 'low')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_tickets_user ON public.support_tickets(user_id);
CREATE INDEX idx_tickets_priority ON public.support_tickets(priority);
CREATE INDEX idx_tickets_status ON public.support_tickets(status);

CREATE POLICY "Users can view own tickets" ON public.support_tickets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create tickets" ON public.support_tickets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tickets" ON public.support_tickets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all tickets" ON public.support_tickets FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update any ticket" ON public.support_tickets FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- 9. Support Ticket Messages
CREATE TABLE public.support_ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  sender_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.support_ticket_messages ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_ticket_messages_ticket ON public.support_ticket_messages(ticket_id);

CREATE POLICY "Ticket participants can view messages" ON public.support_ticket_messages
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.support_tickets WHERE id = ticket_id AND (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin')))
  );
CREATE POLICY "Ticket participants can send messages" ON public.support_ticket_messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_user_id AND
    EXISTS (SELECT 1 FROM public.support_tickets WHERE id = ticket_id AND (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin')))
  );

-- 10. Caregiver Credentials
CREATE TABLE public.caregiver_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  caregiver_id UUID NOT NULL REFERENCES public.caregivers(id) ON DELETE CASCADE,
  credential_type TEXT NOT NULL CHECK (credential_type IN ('nursing_license', 'cpr_certification', 'background_check', 'education', 'specialization', 'id_proof')),
  document_name TEXT NOT NULL DEFAULT '',
  document_url TEXT DEFAULT '',
  issue_date DATE,
  expiry_date DATE,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'expired', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.caregiver_credentials ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_credentials_caregiver ON public.caregiver_credentials(caregiver_id);

CREATE POLICY "Caregivers can view own credentials" ON public.caregiver_credentials
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.caregivers WHERE id = caregiver_id AND user_id = auth.uid())
  );
CREATE POLICY "Caregivers can manage own credentials" ON public.caregiver_credentials
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.caregivers WHERE id = caregiver_id AND user_id = auth.uid())
  );
CREATE POLICY "Agency managers can view agency credentials" ON public.caregiver_credentials
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.caregivers c
      JOIN public.agencies a ON c.agency_id = a.id
      WHERE c.id = caregiver_id AND a.manager_user_id = auth.uid()
    )
  );
CREATE POLICY "Admins can view all credentials" ON public.caregiver_credentials
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- 11. Ratings & Reviews
CREATE TABLE public.ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE UNIQUE,
  reviewer_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  caregiver_id UUID REFERENCES public.caregivers(id) ON DELETE SET NULL,
  agency_id UUID REFERENCES public.agencies(id) ON DELETE SET NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_ratings_caregiver ON public.ratings(caregiver_id);
CREATE INDEX idx_ratings_agency ON public.ratings(agency_id);

CREATE POLICY "Anyone authenticated can view ratings" ON public.ratings FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Families can create ratings for own bookings" ON public.ratings
  FOR INSERT WITH CHECK (
    auth.uid() = reviewer_user_id AND
    EXISTS (SELECT 1 FROM public.bookings WHERE id = booking_id AND family_user_id = auth.uid())
  );

-- 12. Nurse Check-Ins
CREATE TABLE public.nurse_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  caregiver_id UUID NOT NULL REFERENCES public.caregivers(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  check_in_time TIMESTAMPTZ NOT NULL DEFAULT now(),
  check_out_time TIMESTAMPTZ,
  location_lat NUMERIC(10,7),
  location_lng NUMERIC(10,7),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.nurse_checkins ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_checkins_caregiver ON public.nurse_checkins(caregiver_id);
CREATE INDEX idx_checkins_booking ON public.nurse_checkins(booking_id);

CREATE POLICY "Nurses can manage own checkins" ON public.nurse_checkins
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.caregivers WHERE id = caregiver_id AND user_id = auth.uid())
  );
CREATE POLICY "Admins can view all checkins" ON public.nurse_checkins
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Families can view booking checkins" ON public.nurse_checkins
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.bookings WHERE id = booking_id AND family_user_id = auth.uid())
  );

-- 13. Agency Configuration (Rate Cards)
CREATE TABLE public.agency_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE UNIQUE,
  rate_card JSONB DEFAULT '{}'::jsonb,
  operating_hours JSONB DEFAULT '{}'::jsonb,
  auto_accept_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.agency_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agency managers can manage own config" ON public.agency_config
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.agencies WHERE id = agency_id AND manager_user_id = auth.uid())
  );
CREATE POLICY "Admins can view all configs" ON public.agency_config
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- 14. AI Prompt Configuration (Admin)
CREATE TABLE public.ai_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_name TEXT NOT NULL UNIQUE,
  system_prompt TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN DEFAULT true,
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_prompts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage prompts" ON public.ai_prompts
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- 15. Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Apply updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_agencies_updated_at BEFORE UPDATE ON public.agencies FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_caregivers_updated_at BEFORE UPDATE ON public.caregivers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_care_requests_updated_at BEFORE UPDATE ON public.care_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_tickets_updated_at BEFORE UPDATE ON public.support_tickets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_credentials_updated_at BEFORE UPDATE ON public.caregiver_credentials FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_agency_config_updated_at BEFORE UPDATE ON public.agency_config FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_ai_prompts_updated_at BEFORE UPDATE ON public.ai_prompts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 16. Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 17. Storage buckets for documents
INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

CREATE POLICY "Users can upload own documents" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can view own documents" ON storage.objects
  FOR SELECT USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Admins can view all documents" ON storage.objects
  FOR SELECT USING (bucket_id = 'documents' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can view avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload own avatar" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can update own avatar" ON storage.objects
  FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
