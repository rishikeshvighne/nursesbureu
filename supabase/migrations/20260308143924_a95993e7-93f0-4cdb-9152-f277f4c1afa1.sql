
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  selected_role app_role;
BEGIN
  selected_role := COALESCE(
    (NEW.raw_user_meta_data->>'role')::app_role,
    'b2c_family'
  );
  IF selected_role = 'admin' THEN
    selected_role := 'b2c_family';
  END IF;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, selected_role);
  RETURN NEW;
END;
$function$;
