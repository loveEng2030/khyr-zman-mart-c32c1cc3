DROP POLICY IF EXISTS "Anyone can view products" ON public.products;
DROP POLICY IF EXISTS "Anyone can view reviews" ON public.product_reviews;
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;
DROP POLICY IF EXISTS "Authenticated users create orders" ON public.orders;

CREATE POLICY "Users view their own reviews"
  ON public.product_reviews FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins view all reviews"
  ON public.product_reviews FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT _user_id = auth.uid() AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = _role
  )
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_catalog_products()
RETURNS TABLE (
  id uuid,
  name text,
  price numeric,
  description text,
  image_url text,
  created_at timestamptz,
  updated_at timestamptz,
  original_price numeric,
  category text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.name, p.price, p.description, p.image_url, p.created_at, p.updated_at, p.original_price, p.category
  FROM public.products AS p
  ORDER BY p.created_at DESC
$$;
REVOKE ALL ON FUNCTION public.get_catalog_products() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_catalog_products() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_public_product_ratings()
RETURNS TABLE (product_id uuid, average_rating numeric, review_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.product_id, avg(r.rating)::numeric, count(*)::bigint
  FROM public.product_reviews AS r
  GROUP BY r.product_id
$$;
REVOKE ALL ON FUNCTION public.get_public_product_ratings() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_product_ratings() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_public_product_reviews(_product_id uuid)
RETURNS TABLE (
  id uuid,
  product_id uuid,
  user_name text,
  rating smallint,
  comment text,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.id, r.product_id, r.user_name, r.rating, r.comment, r.created_at
  FROM public.product_reviews AS r
  WHERE r.product_id = _product_id
  ORDER BY r.created_at DESC
$$;
REVOKE ALL ON FUNCTION public.get_public_product_reviews(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_product_reviews(uuid) TO anon, authenticated;