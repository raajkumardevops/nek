-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 12.4.1: Order Lifecycle Management (History Table + Atomic RPCs)
-- ============================================================================

-- 1. Order Status & Lifecycle History Table
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  previous_value TEXT,
  new_value TEXT,
  note TEXT,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id
  ON public.order_status_history(order_id, created_at DESC);

-- Ensure event_type CHECK constraint is migration-safe even if table already existed
DO $$
DECLARE
  v_con_name TEXT;
BEGIN
  FOR v_con_name IN
    SELECT c.conname
    FROM pg_catalog.pg_constraint c
    JOIN pg_catalog.pg_class t ON t.oid = c.conrelid
    JOIN pg_catalog.pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'order_status_history'
      AND c.contype = 'c'
      AND pg_catalog.pg_get_constraintdef(c.oid) LIKE '%event_type%'
  LOOP
    EXECUTE pg_catalog.format(
      'ALTER TABLE public.order_status_history DROP CONSTRAINT IF EXISTS %I',
      v_con_name
    );
  END LOOP;

  ALTER TABLE public.order_status_history
    ADD CONSTRAINT order_status_history_event_type_check
    CHECK (event_type IN ('order_status', 'payment_status', 'payment_method', 'note'));
END;
$$;

ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.order_status_history FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.order_status_history TO authenticated;

DROP POLICY IF EXISTS "Admins can view order status history" ON public.order_status_history;
CREATE POLICY "Admins can view order status history"
  ON public.order_status_history
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert order status history" ON public.order_status_history;
CREATE POLICY "Admins can insert order status history"
  ON public.order_status_history
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- 2. Atomic RPC: update_order_status_with_history
CREATE OR REPLACE FUNCTION public.update_order_status_with_history(
  p_order_id UUID,
  p_order_status TEXT,
  p_note TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_updated public.orders%ROWTYPE;
  v_clean_note TEXT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin privileges required.';
  END IF;

  IF p_order_status IS NULL OR p_order_status NOT IN (
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  ) THEN
    RAISE EXCEPTION 'Invalid order status: %', COALESCE(p_order_status, 'NULL');
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  IF v_order.order_status IS NOT DISTINCT FROM p_order_status THEN
    RETURN v_order;
  END IF;

  v_clean_note := NULLIF(pg_catalog.btrim(COALESCE(p_note, '')), '');

  UPDATE public.orders
  SET order_status = p_order_status
  WHERE id = p_order_id
  RETURNING * INTO v_updated;

  INSERT INTO public.order_status_history (
    order_id,
    event_type,
    previous_value,
    new_value,
    note,
    changed_by
  )
  VALUES (
    p_order_id,
    'order_status',
    v_order.order_status,
    p_order_status,
    v_clean_note,
    auth.uid()
  );

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.update_order_status_with_history(UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_order_status_with_history(UUID, TEXT, TEXT) TO authenticated;

-- 3. Atomic RPC: update_payment_status_with_history
CREATE OR REPLACE FUNCTION public.update_payment_status_with_history(
  p_order_id UUID,
  p_payment_status TEXT,
  p_payment_method TEXT DEFAULT NULL,
  p_note TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_updated public.orders%ROWTYPE;
  v_clean_note TEXT;
  v_next_method TEXT;
  v_status_changed BOOLEAN;
  v_method_changed BOOLEAN;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin privileges required.';
  END IF;

  IF p_payment_status IS NULL OR p_payment_status NOT IN (
    'pending',
    'paid',
    'failed',
    'refunded',
    'partially_refunded'
  ) THEN
    RAISE EXCEPTION 'Invalid payment status: %', COALESCE(p_payment_status, 'NULL');
  END IF;

  IF p_payment_method IS NOT NULL AND p_payment_method NOT IN ('online', 'cod') THEN
    RAISE EXCEPTION 'Invalid payment method: %', p_payment_method;
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  v_next_method := COALESCE(p_payment_method, v_order.payment_method);
  v_status_changed := v_order.payment_status IS DISTINCT FROM p_payment_status;
  v_method_changed := v_order.payment_method IS DISTINCT FROM v_next_method;

  IF NOT v_status_changed AND NOT v_method_changed THEN
    RETURN v_order;
  END IF;

  v_clean_note := NULLIF(pg_catalog.btrim(COALESCE(p_note, '')), '');

  UPDATE public.orders
  SET
    payment_status = p_payment_status,
    payment_method = v_next_method
  WHERE id = p_order_id
  RETURNING * INTO v_updated;

  IF v_status_changed THEN
    INSERT INTO public.order_status_history (
      order_id,
      event_type,
      previous_value,
      new_value,
      note,
      changed_by
    )
    VALUES (
      p_order_id,
      'payment_status',
      v_order.payment_status,
      p_payment_status,
      v_clean_note,
      auth.uid()
    );
  END IF;

  IF v_method_changed THEN
    INSERT INTO public.order_status_history (
      order_id,
      event_type,
      previous_value,
      new_value,
      note,
      changed_by
    )
    VALUES (
      p_order_id,
      'payment_method',
      v_order.payment_method,
      v_next_method,
      v_clean_note,
      auth.uid()
    );
  END IF;

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.update_payment_status_with_history(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_payment_status_with_history(UUID, TEXT, TEXT, TEXT) TO authenticated;

-- 4. Atomic RPC: update_order_notes_with_history
CREATE OR REPLACE FUNCTION public.update_order_notes_with_history(
  p_order_id UUID,
  p_notes TEXT
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_updated public.orders%ROWTYPE;
  v_clean_notes TEXT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin privileges required.';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  v_clean_notes := NULLIF(pg_catalog.btrim(COALESCE(p_notes, '')), '');

  IF v_order.notes IS NOT DISTINCT FROM v_clean_notes THEN
    RETURN v_order;
  END IF;

  UPDATE public.orders
  SET notes = v_clean_notes
  WHERE id = p_order_id
  RETURNING * INTO v_updated;

  INSERT INTO public.order_status_history (
    order_id,
    event_type,
    previous_value,
    new_value,
    note,
    changed_by
  )
  VALUES (
    p_order_id,
    'note',
    v_order.notes,
    v_clean_notes,
    v_clean_notes,
    auth.uid()
  );

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.update_order_notes_with_history(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_order_notes_with_history(UUID, TEXT) TO authenticated;
